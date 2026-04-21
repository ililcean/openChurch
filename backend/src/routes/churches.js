import express from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Church from '../models/Church.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import { applyDenominationFilter } from '../middleware/denominationFilter.js';
import { getDenominationsByReligion, RELIGION_CATEGORIES } from '../config/constants.js';
import translate from '../utils/translate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for image uploads
const uploadsDir = path.join(__dirname, '../../uploads/churches');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `church-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 10 // Max 10 files at once
  }
});

/*
 * =============================================================================
 * IMPORTANT: AUTO-TRANSLATION FEATURE
 * =============================================================================
 *
 * This route implements automatic translation from Bulgarian to English using
 * an external translation API (Google Translate or similar).
 *
 * WHEN IT WORKS:
 * - POST /api/churches: Automatically translates name.bg, address.bg, and
 *   description.bg to English if the English versions are not provided
 * - PUT /api/churches/:id: Same auto-translation on updates
 *
 * HOW IT WORKS:
 * - The translate utility (../utils/translate.js) is called for each field
 * - Translation happens BEFORE saving to database
 * - If translation fails, the record is still saved with Bulgarian-only data
 *
 * CURRENT STATUS: ✅ IMPLEMENTED AND WORKING
 *
 * IMPORTANT NOTES:
 * - Translation API key must be configured in environment variables
 * - Translation errors are logged but don't block record creation
 * - Frontend assumes English translations exist - handles gracefully if missing
 *
 * TODO:
 * - Verify translation is working in production environment
 * - Consider caching translations to reduce API calls
 * - Add option to manually override auto-translated content
 * =============================================================================
 */

const router = express.Router();

// @route   GET /api/churches
// @desc    Get all churches
// @access  Public
router.get('/', optionalAuthenticate, applyDenominationFilter, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    // Build query based on denomination filter
    let query = {};

    // Apply denomination filter for authenticated non-admin users
    if (req.filterByDenomination && req.userReligion === RELIGION_CATEGORIES.CHRISTIAN) {
      // Christian users see all Christian denominations
      const allowedDenominations = getDenominationsByReligion(RELIGION_CATEGORIES.CHRISTIAN);
      query.denomination = { $in: allowedDenominations };
    } else if (req.filterByDenomination) {
      // User's religion doesn't match churches - return empty array
      return res.json({
        churches: [],
        pagination: { total: 0, page, limit, pages: 0 }
      });
    }

    const churches = await Church.find(query)
      .sort({ 'name.en': 1 })
      .limit(limit)
      .skip(skip);

    const total = await Church.countDocuments(query);

    res.json({
      churches,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/churches/:id
// @desc    Get single church
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const church = await Church.findById(req.params.id);

    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    res.json(church);
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/churches
// @desc    Create new church
// @access  Admin only
router.post('/', [
  authenticate,
  requireAdmin,
  body('name.bg').trim().isLength({ min: 2, max: 100 }).withMessage('Bulgarian name must be 2-100 characters'),
  body('location.lat').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('location.lng').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('address.bg').trim().isLength({ min: 5, max: 200 }).withMessage('Bulgarian address must be 5-200 characters'),
  body('denomination').trim().notEmpty().withMessage('Denomination is required'),
  body('imageUrl').optional({ checkFalsy: true }).isURL().withMessage('Image URL must be valid')
], async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }));
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: formattedErrors 
      });
    }

    // Auto-translate Bulgarian to English if English is empty
    const churchData = { ...req.body };
    console.log('Received church data:', JSON.stringify({
      'name.bg': churchData.name?.bg,
      'name.en': churchData.name?.en,
      'name.en is falsy': !churchData.name?.en,
      'address.bg': churchData.address?.bg,
      'address.en': churchData.address?.en,
      'address.en is falsy': !churchData.address?.en
    }));

    try {
      if (churchData.name?.bg && !churchData.name?.en) {
        console.log('Translating name:', churchData.name.bg);
        churchData.name.en = await translate(churchData.name.bg, 'en');
        console.log('Translated name:', churchData.name.en);
      } else {
        console.log('Skipping name translation - bg:', churchData.name?.bg, 'en:', churchData.name?.en);
      }
      if (churchData.address?.bg && !churchData.address?.en) {
        console.log('Translating address:', churchData.address.bg);
        churchData.address.en = await translate(churchData.address.bg, 'en');
        console.log('Translated address:', churchData.address.en);
      } else {
        console.log('Skipping address translation - bg:', churchData.address?.bg, 'en:', churchData.address?.en);
      }
      if (churchData.description?.bg && !churchData.description?.en) {
        console.log('Translating description');
        churchData.description.en = await translate(churchData.description.bg, 'en');
        console.log('Translated description:', churchData.description.en);
      }
    } catch (translateError) {
      console.error('Translation error:', translateError);
      // Continue even if translation fails - save with Bulgarian only
    }

    const church = await Church.create(churchData);
    res.status(201).json(church);
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/churches/:id
// @desc    Update church
// @access  Admin only
router.put('/:id', [
  authenticate,
  requireAdmin,
  body('name.bg').optional().trim().isLength({ min: 2, max: 100 }),
  body('location.lat').optional().isFloat({ min: -90, max: 90 }),
  body('location.lng').optional().isFloat({ min: -180, max: 180 }),
  body('address.bg').optional().trim().isLength({ min: 5, max: 200 }),
  body('imageUrl').optional({ checkFalsy: true }).isURL()
], async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }));
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: formattedErrors 
      });
    }

    // Auto-translate Bulgarian to English if English is empty
    const updateData = { ...req.body };
    try {
      if (updateData.name?.bg && !updateData.name?.en) {
        console.log('Translating name:', updateData.name.bg);
        updateData.name.en = await translate(updateData.name.bg, 'en');
        console.log('Translated name:', updateData.name.en);
      }
      if (updateData.address?.bg && !updateData.address?.en) {
        console.log('Translating address:', updateData.address.bg);
        updateData.address.en = await translate(updateData.address.bg, 'en');
        console.log('Translated address:', updateData.address.en);
      }
      if (updateData.description?.bg && !updateData.description?.en) {
        updateData.description.en = await translate(updateData.description.bg, 'en');
      }
    } catch (translateError) {
      console.error('Translation error:', translateError);
      // Continue even if translation fails
    }

    const church = await Church.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    res.json(church);
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/churches/:id
// @desc    Delete church
// @access  Admin only
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const church = await Church.findByIdAndDelete(req.params.id);

    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    res.json({ message: 'Church deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/churches/:id/images
// @desc    Upload images for a church
// @access  Admin only
router.post('/:id/images', authenticate, requireAdmin, upload.array('images', 10), async (req, res, next) => {
  try {
    const church = await Church.findById(req.params.id);

    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded' });
    }

    // Build image URLs for the uploaded files
    const imageUrls = req.files.map(file => `/uploads/churches/${file.filename}`);

    // Add to existing images array or create new one
    if (!church.images) {
      church.images = [];
    }
    church.images.push(...imageUrls);

    await church.save();

    res.json({
      message: `${req.files.length} image(s) uploaded successfully`,
      images: church.images
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/churches/upload-images
// @desc    Upload images and get URLs (for creating new churches)
// @access  Admin only
router.post('/upload-images', authenticate, requireAdmin, upload.array('images', 10), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded' });
    }

    // Build image URLs for the uploaded files
    const imageUrls = req.files.map(file => `/uploads/churches/${file.filename}`);

    res.json({
      message: `${req.files.length} image(s) uploaded successfully`,
      images: imageUrls
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/churches/:id/images/:imageIndex
// @desc    Delete a specific image from a church
// @access  Admin only
router.delete('/:id/images/:imageIndex', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const church = await Church.findById(req.params.id);
    const imageIndex = parseInt(req.params.imageIndex);

    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    if (!church.images || imageIndex < 0 || imageIndex >= church.images.length) {
      return res.status(400).json({ error: 'Invalid image index' });
    }

    // Get the image path to delete from filesystem
    const imagePath = church.images[imageIndex];
    const fullPath = path.join(__dirname, '../../', imagePath);

    // Remove from array
    church.images.splice(imageIndex, 1);
    await church.save();

    // Try to delete file from filesystem (don't fail if file doesn't exist)
    try {
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (fsError) {
      console.error('Could not delete image file:', fsError.message);
    }

    res.json({
      message: 'Image deleted successfully',
      images: church.images
    });
  } catch (error) {
    next(error);
  }
});

export default router;