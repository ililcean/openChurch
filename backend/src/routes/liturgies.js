import express from 'express';
import { body, validationResult } from 'express-validator';
import Liturgy from '../models/Liturgy.js';
import Church from '../models/Church.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import { expandEvents, getThreeMonthRange } from '../utils/calendarExpander.js';

const router = express.Router();

// @route   GET /api/liturgies
// @desc    Get all liturgies
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { churchId, type } = req.query;
    const filter = {};

    if (churchId) filter.churchId = churchId;
    if (type) filter.type = type;

    const liturgies = await Liturgy.find(filter)
      .populate('churchId', 'name')
      .sort({ createdAt: -1 });

    res.json({ liturgies });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/liturgies/church/:churchId
// @desc    Get all liturgies for a specific church
// @access  Public
router.get('/church/:churchId', async (req, res, next) => {
  try {
    const church = await Church.findById(req.params.churchId);
    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    const liturgies = await Liturgy.find({ churchId: req.params.churchId })
      .sort({ type: 1, dayOfWeek: 1, specialDate: 1 });

    res.json({ liturgies });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/liturgies/calendar/:churchId
// @desc    Get expanded calendar view of liturgies for a church (3 months ahead)
// @access  Public
router.get('/calendar/:churchId', async (req, res, next) => {
  try {
    const church = await Church.findById(req.params.churchId);
    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    // Get date range from query params or use default 3 months
    let startDate, endDate;
    if (req.query.start && req.query.end) {
      startDate = new Date(req.query.start);
      endDate = new Date(req.query.end);
    } else {
      const range = getThreeMonthRange();
      startDate = range.startDate;
      endDate = range.endDate;
    }

    // Get all liturgies for this church
    const liturgies = await Liturgy.find({ churchId: req.params.churchId });

    // Expand recurring events into instances
    const expandedEvents = expandEvents(liturgies, startDate, endDate);

    res.json({
      church: {
        _id: church._id,
        name: church.name
      },
      dateRange: { start: startDate, end: endDate },
      events: expandedEvents
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/liturgies/bulk
// @desc    Create multiple liturgies at once (from preset)
// @access  Admin only
router.post('/bulk', [
  authenticate,
  requireAdmin,
  body('churchId').notEmpty().withMessage('Church ID is required'),
  body('liturgies').isArray({ min: 1 }).withMessage('At least one liturgy is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { churchId, liturgies } = req.body;

    // Verify church exists
    const church = await Church.findById(churchId);
    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    // Create all liturgies
    const createdLiturgies = [];
    for (const liturgyData of liturgies) {
      const liturgy = await Liturgy.create({
        ...liturgyData,
        churchId
      });
      createdLiturgies.push(liturgy);
    }

    res.status(201).json({
      message: `Successfully created ${createdLiturgies.length} liturgies`,
      liturgies: createdLiturgies
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/liturgies
// @desc    Create new liturgy
// @access  Admin only
router.post('/', [
  authenticate,
  requireAdmin,
  body('churchId').notEmpty().withMessage('Church ID is required'),
  body('type').isIn(['weekly', 'special', 'recurring']).withMessage('Type must be weekly, special, or recurring'),
  body('liturgyType.bg').trim().notEmpty().withMessage('Bulgarian liturgy type is required'),
  body('liturgyType.en').trim().notEmpty().withMessage('English liturgy type is required')
], async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    // Check if church exists
    const church = await Church.findById(req.body.churchId);
    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    // Type-specific validation
    const { type, dayOfWeek, time, specialDate, recurringPattern } = req.body;

    if (type === 'weekly') {
      if (dayOfWeek === undefined || dayOfWeek === null) {
        return res.status(400).json({ error: 'dayOfWeek is required for weekly liturgies' });
      }
      if (!time) {
        return res.status(400).json({ error: 'time is required for weekly liturgies' });
      }
    }

    if (type === 'special') {
      if (!specialDate) {
        return res.status(400).json({ error: 'specialDate is required for special liturgies' });
      }
    }

    if (type === 'recurring') {
      if (!recurringPattern) {
        return res.status(400).json({ error: 'recurringPattern is required for recurring liturgies' });
      }
      if (!time) {
        return res.status(400).json({ error: 'time is required for recurring liturgies' });
      }
    }

    const liturgy = await Liturgy.create(req.body);
    res.status(201).json(liturgy);
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/liturgies/:id
// @desc    Update liturgy
// @access  Admin only
router.put('/:id', [
  authenticate,
  requireAdmin,
  body('type').optional().isIn(['weekly', 'special', 'recurring']),
  body('liturgyType.bg').optional().trim().notEmpty(),
  body('liturgyType.en').optional().trim().notEmpty()
], async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const liturgy = await Liturgy.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!liturgy) {
      return res.status(404).json({ error: 'Liturgy not found' });
    }

    res.json(liturgy);
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/liturgies/:id
// @desc    Delete liturgy
// @access  Admin only
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const liturgy = await Liturgy.findByIdAndDelete(req.params.id);

    if (!liturgy) {
      return res.status(404).json({ error: 'Liturgy not found' });
    }

    res.json({ message: 'Liturgy deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;