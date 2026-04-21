import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { requireSuperAdmin, requireDenominationSuperAdmin } from '../middleware/roles.js';
import { ROLES, DENOMINATION_LIST, canManageDenomination } from '../config/constants.js';

const router = express.Router();

// Get all users (Super Admin only)
router.get('/', authenticate, requireSuperAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get users by denomination (Denomination Super Admin or Super Admin)
router.get('/denomination/:denomination', authenticate, requireDenominationSuperAdmin, async (req, res) => {
  try {
    const { denomination } = req.params;

    // Check permission
    if (!canManageDenomination(req.user, denomination)) {
      return res.status(403).json({ error: 'You can only view users from your denomination' });
    }

    const users = await User.find({ denomination }).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create admin user (by Super Admin or Denomination Super Admin)
router.post('/create-admin', [
  authenticate,
  requireDenominationSuperAdmin,
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('denomination').isIn(DENOMINATION_LIST).withMessage('Valid denomination required'),
  body('role').isIn([ROLES.ADMIN, ROLES.DENOMINATION_SUPER_ADMIN]).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, email, password, denomination, role } = req.body;

    // Permission checks
    if (req.user.role === ROLES.DENOMINATION_SUPER_ADMIN) {
      // Denomination Super Admin can only create admins for their own denomination
      if (denomination !== req.user.denomination) {
        return res.status(403).json({ error: 'You can only create admins for your own denomination' });
      }
      
      // Denomination Super Admin can only create ADMIN role, not other Denomination Super Admins
      if (role !== ROLES.ADMIN) {
        return res.status(403).json({ error: 'You can only create regular admins' });
      }
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create admin user
    const user = new User({
      username,
      email,
      password,
      denomination,
      role,
      isAdmin: true // Mark as admin for backward compatibility
    });

    await user.save();

    res.status(201).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        denomination: user.denomination,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user role (Super Admin only)
router.put('/:id/role', [
  authenticate,
  requireSuperAdmin,
  body('role').isIn(Object.values(ROLES)).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, isAdmin: role !== ROLES.USER },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete user (Super Admin only)
router.delete('/:id', authenticate, requireSuperAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;