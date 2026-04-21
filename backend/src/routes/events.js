import express from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Event from '../models/Event.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import translate from '../utils/translate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for image uploads
const uploadsDir = path.join(__dirname, '../../uploads/events');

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
    cb(null, `event-${uniqueSuffix}${ext}`);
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

const router = express.Router();

// @route   GET /api/events
// @desc    Get all active events (not expired), optionally filtered by denomination
// @access  Public
router.get('/', optionalAuthenticate, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;
    const { denomination, includeExpired } = req.query;

    // Build query - by default only show active events
    const query = {};

    // Only filter out expired events unless specifically requested
    if (includeExpired !== 'true') {
      query.endDateTime = { $gt: new Date() };
    }

    // Filter by denomination if specified
    if (denomination) {
      query.denomination = denomination;
    }

    const events = await Event.find(query)
      .sort({ startDateTime: 1 })
      .limit(limit)
      .skip(skip)
      .populate('createdBy', 'name');

    const total = await Event.countDocuments(query);

    res.json({
      events,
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

// @route   GET /api/events/:id
// @desc    Get single event
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/events
// @desc    Create new event
// @access  Admin only
router.post('/', [
  authenticate,
  requireAdmin,
  body('name.bg').trim().isLength({ min: 2, max: 100 }).withMessage('Bulgarian name must be 2-100 characters'),
  body('placeName.bg').trim().isLength({ min: 2, max: 100 }).withMessage('Bulgarian place name must be 2-100 characters'),
  body('location.lat').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('location.lng').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('address.bg').trim().isLength({ min: 5, max: 200 }).withMessage('Bulgarian address must be 5-200 characters'),
  body('startDateTime').isISO8601().withMessage('Valid start date/time is required'),
  body('endDateTime').isISO8601().withMessage('Valid end date/time is required'),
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

    // Validate end time is after start time
    const startDateTime = new Date(req.body.startDateTime);
    const endDateTime = new Date(req.body.endDateTime);

    if (endDateTime <= startDateTime) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: [{ field: 'endDateTime', message: 'End date/time must be after start date/time' }]
      });
    }

    // Auto-translate Bulgarian to English if English is empty
    const eventData = { ...req.body, createdBy: req.user._id };
    try {
      if (eventData.name.bg && !eventData.name.en) {
        eventData.name.en = await translate(eventData.name.bg, 'en');
      }
      if (eventData.placeName.bg && !eventData.placeName.en) {
        eventData.placeName.en = await translate(eventData.placeName.bg, 'en');
      }
      if (eventData.address.bg && !eventData.address.en) {
        eventData.address.en = await translate(eventData.address.bg, 'en');
      }
      if (eventData.description?.bg && !eventData.description?.en) {
        eventData.description.en = await translate(eventData.description.bg, 'en');
      }
    } catch (translateError) {
      console.error('Translation error:', translateError);
      // Continue even if translation fails - save with Bulgarian only
    }

    const event = await Event.create(eventData);
    const populatedEvent = await Event.findById(event._id).populate('createdBy', 'name');

    res.status(201).json(populatedEvent);
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Admin only
router.put('/:id', [
  authenticate,
  requireAdmin,
  body('name.bg').optional().trim().isLength({ min: 2, max: 100 }),
  body('placeName.bg').optional().trim().isLength({ min: 2, max: 100 }),
  body('location.lat').optional().isFloat({ min: -90, max: 90 }),
  body('location.lng').optional().isFloat({ min: -180, max: 180 }),
  body('address.bg').optional().trim().isLength({ min: 5, max: 200 }),
  body('startDateTime').optional().isISO8601(),
  body('endDateTime').optional().isISO8601(),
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

    // If updating dates, validate end is after start
    if (req.body.startDateTime && req.body.endDateTime) {
      const startDateTime = new Date(req.body.startDateTime);
      const endDateTime = new Date(req.body.endDateTime);

      if (endDateTime <= startDateTime) {
        return res.status(400).json({
          message: 'Validation failed',
          errors: [{ field: 'endDateTime', message: 'End date/time must be after start date/time' }]
        });
      }
    }

    // Auto-translate Bulgarian to English if English is empty
    const updateData = { ...req.body };
    try {
      if (updateData.name?.bg && !updateData.name?.en) {
        updateData.name.en = await translate(updateData.name.bg, 'en');
      }
      if (updateData.placeName?.bg && !updateData.placeName?.en) {
        updateData.placeName.en = await translate(updateData.placeName.bg, 'en');
      }
      if (updateData.address?.bg && !updateData.address?.en) {
        updateData.address.en = await translate(updateData.address.bg, 'en');
      }
      if (updateData.description?.bg && !updateData.description?.en) {
        updateData.description.en = await translate(updateData.description.bg, 'en');
      }
    } catch (translateError) {
      console.error('Translation error:', translateError);
      // Continue even if translation fails
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete event
// @access  Admin only
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/events/:id/images
// @desc    Upload images for an event
// @access  Admin only
router.post('/:id/images', authenticate, requireAdmin, upload.array('images', 10), async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded' });
    }

    // Build image URLs for the uploaded files
    const imageUrls = req.files.map(file => `/uploads/events/${file.filename}`);

    // Add to existing images array or create new one
    if (!event.images) {
      event.images = [];
    }
    event.images.push(...imageUrls);

    await event.save();

    res.json({
      message: `${req.files.length} image(s) uploaded successfully`,
      images: event.images
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/events/:id/images/:imageIndex
// @desc    Delete a specific image from an event
// @access  Admin only
router.delete('/:id/images/:imageIndex', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    const imageIndex = parseInt(req.params.imageIndex);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.images || imageIndex < 0 || imageIndex >= event.images.length) {
      return res.status(400).json({ error: 'Invalid image index' });
    }

    // Get the image path to delete from filesystem
    const imagePath = event.images[imageIndex];
    const fullPath = path.join(__dirname, '../../', imagePath);

    // Remove from array
    event.images.splice(imageIndex, 1);
    await event.save();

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
      images: event.images
    });
  } catch (error) {
    next(error);
  }
});

export default router;
