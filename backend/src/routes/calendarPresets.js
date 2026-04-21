import express from 'express';
import { body, validationResult } from 'express-validator';
import CalendarPreset from '../models/CalendarPreset.js';
import Liturgy from '../models/Liturgy.js';
import Church from '../models/Church.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// @route   GET /api/calendar-presets
// @desc    Get all global calendar presets
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const presets = await CalendarPreset.find({ isGlobal: true })
      .populate('createdBy', 'name email')
      .sort({ placeType: 1, denomination: 1, createdAt: -1 });

    res.json({ presets });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/calendar-presets/type/:placeType
// @desc    Get calendar presets filtered by place type
// @access  Public
router.get('/type/:placeType', async (req, res, next) => {
  try {
    const { placeType } = req.params;

    if (placeType !== 'church') {
      return res.status(400).json({ error: 'Place type must be church' });
    }

    const presets = await CalendarPreset.find({
      placeType,
      isGlobal: true
    })
      .populate('createdBy', 'name email')
      .sort({ denomination: 1, createdAt: -1 });

    res.json({ presets });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/calendar-presets
// @desc    Create new calendar preset
// @access  Admin only
router.post('/', [
  authenticate,
  requireAdmin,
  body('name.bg').trim().notEmpty().withMessage('Bulgarian name is required'),
  body('name.en').trim().notEmpty().withMessage('English name is required'),
  body('placeType').isIn(['church']).withMessage('Place type must be church'),
  body('denomination').trim().notEmpty().withMessage('Denomination is required'),
  body('events').isArray({ min: 1 }).withMessage('At least one event is required'),
  body('events.*.type').isIn(['weekly', 'special', 'recurring']).withMessage('Event type must be weekly, special, or recurring'),
  body('events.*.eventName.bg').trim().notEmpty().withMessage('Bulgarian event name is required'),
  body('events.*.eventName.en').trim().notEmpty().withMessage('English event name is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const preset = await CalendarPreset.create({
      ...req.body,
      createdBy: req.user._id
    });

    const populatedPreset = await CalendarPreset.findById(preset._id)
      .populate('createdBy', 'name email');

    res.status(201).json(populatedPreset);
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/calendar-presets/:id
// @desc    Update calendar preset
// @access  Admin only
router.put('/:id', [
  authenticate,
  requireAdmin,
  body('name.bg').optional().trim().notEmpty(),
  body('name.en').optional().trim().notEmpty(),
  body('placeType').optional().isIn(['church']),
  body('events').optional().isArray({ min: 1 })
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const preset = await CalendarPreset.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!preset) {
      return res.status(404).json({ error: 'Calendar preset not found' });
    }

    res.json(preset);
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/calendar-presets/:id
// @desc    Delete calendar preset
// @access  Admin only
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const preset = await CalendarPreset.findByIdAndDelete(req.params.id);

    if (!preset) {
      return res.status(404).json({ error: 'Calendar preset not found' });
    }

    res.json({ message: 'Calendar preset deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/calendar-presets/:id/apply
// @desc    Apply calendar preset to a specific church
// @access  Admin only
router.post('/:id/apply', [
  authenticate,
  requireAdmin,
  body('placeId').notEmpty().withMessage('Place ID is required'),
  body('placeType').isIn(['church']).withMessage('Place type must be church')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { placeId, placeType } = req.body;

    // Get the preset
    const preset = await CalendarPreset.findById(req.params.id);
    if (!preset) {
      return res.status(404).json({ error: 'Calendar preset not found' });
    }

    // Verify preset type matches place type
    if (preset.placeType !== placeType) {
      return res.status(400).json({
        error: `Cannot apply ${preset.placeType} preset to ${placeType}`
      });
    }

    // Verify church exists
    const church = await Church.findById(placeId);
    if (!church) {
      return res.status(404).json({ error: 'Church not found' });
    }

    // Create liturgies based on preset
    const createdEvents = [];

    for (const event of preset.events) {
      const eventData = {
        churchId: placeId,
        type: event.type,
        liturgyType: event.eventName,
        description: event.description
      };

      // Add type-specific fields
      if (event.type === 'weekly') {
        eventData.dayOfWeek = event.dayOfWeek;
        eventData.time = event.time;
      } else if (event.type === 'recurring') {
        eventData.recurringPattern = event.recurringPattern;
        eventData.time = event.time;
      } else if (event.type === 'special') {
        eventData.specialDate = event.specialDate;
        if (event.time) {
          eventData.time = event.time;
        }
      }

      const created = await Liturgy.create(eventData);
      createdEvents.push(created);
    }

    res.status(201).json({
      message: 'Successfully applied preset to church',
      eventsCreated: createdEvents.length,
      events: createdEvents
    });
  } catch (error) {
    next(error);
  }
});

export default router;
