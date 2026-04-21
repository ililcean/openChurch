import express from 'express';
import { body, validationResult } from 'express-validator';
import Attendance from '../models/Attendance.js';
import Liturgy from '../models/Liturgy.js';
import Event from '../models/Event.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// @route   GET /api/attendance/my
// @desc    Get current user's attendance records
// @access  Private
router.get('/my', authenticate, async (req, res, next) => {
  try {
    const { status, upcoming } = req.query;
    const filter = { userId: req.user._id };

    if (status) {
      filter.status = status;
    }

    if (upcoming === 'true') {
      filter.attendanceDate = { $gte: new Date() };
    }

    const attendance = await Attendance.find(filter)
      .populate('churchId', 'name address location')
      .populate('liturgyId', 'type dayOfWeek time specialDate recurringPattern liturgyType')
      .populate('eventId', 'name placeName address location startDateTime endDateTime denomination')
      .sort({ attendanceDate: 1 });

    res.json({ attendance });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/attendance/batch
// @desc    Get attendance counts for multiple events at once
// @access  Public (count only), Authenticated (with isAttending status)
router.post('/batch', optionalAuthenticate, async (req, res, next) => {
  try {
    const { events } = req.body;

    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ error: 'Events array is required' });
    }

    const results = {};

    // Process each event
    for (const event of events) {
      const { eventType, eventId, instanceDate } = event;

      if (eventType !== 'liturgy' && eventType !== 'event') {
        continue; // Skip invalid event types
      }

      const date = new Date(instanceDate);
      if (isNaN(date.getTime())) {
        continue; // Skip invalid dates
      }

      // Normalize date to start of day for comparison
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      // Query for attendance based on event type
      const filter = {
        attendanceDate: { $gte: startOfDay, $lte: endOfDay },
        status: { $in: ['attending', 'attended'] }
      };

      if (eventType === 'liturgy') {
        filter.liturgyId = eventId;
      } else if (eventType === 'event') {
        filter.eventId = eventId;
      }

      const attendanceRecords = await Attendance.find(filter);
      const count = attendanceRecords.length;

      // Check if current user is attending
      let isAttending = false;
      let userAttendanceId = null;
      if (req.user) {
        const userAttendance = attendanceRecords.find(
          a => a.userId.toString() === req.user._id.toString()
        );
        if (userAttendance) {
          isAttending = true;
          userAttendanceId = userAttendance._id;
        }
      }

      // Create unique key for this event
      const dateStr = instanceDate.split('T')[0];
      const key = `${eventType}-${eventId}-${dateStr}`;

      results[key] = {
        count,
        eventType,
        eventId,
        instanceDate: date,
        isAttending,
        attendanceId: userAttendanceId
      };
    }

    res.json({ results });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/attendance/count/:eventType/:eventId/:instanceDate
// @desc    Get attendance count for a specific event instance
// @access  Public (count only), Authenticated (with isAttending status), Admin (with attendee list)
router.get('/count/:eventType/:eventId/:instanceDate', optionalAuthenticate, async (req, res, next) => {
  try {
    const { eventType, eventId, instanceDate } = req.params;

    if (eventType !== 'liturgy' && eventType !== 'event') {
      return res.status(400).json({ error: 'Event type must be liturgy or event' });
    }

    const date = new Date(instanceDate);
    if (isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    // Normalize date to start of day for comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Query for attendance based on event type
    const filter = {
      attendanceDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['attending', 'attended'] }
    };

    if (eventType === 'liturgy') {
      filter.liturgyId = eventId;
    } else if (eventType === 'event') {
      filter.eventId = eventId;
    }

    const attendanceRecords = await Attendance.find(filter);
    const count = attendanceRecords.length;

    // Get list of attending user IDs (for all users)
    const attendeeUserIds = attendanceRecords.map(a => a.userId.toString());

    // Check if current user is attending (for logged-in users)
    let isAttending = false;
    let userAttendanceId = null;
    if (req.user) {
      const userAttendance = attendanceRecords.find(
        a => a.userId.toString() === req.user._id.toString()
      );
      if (userAttendance) {
        isAttending = true;
        userAttendanceId = userAttendance._id;
      }
    }

    // If admin, include full attendee details
    let attendees = null;
    if (req.user && req.user.role === 'admin') {
      const populated = await Attendance.find(filter)
        .populate('userId', 'name email');
      attendees = populated.map(a => ({
        userId: a.userId._id,
        name: a.userId.name,
        email: a.userId.email,
        registeredAt: a.createdAt
      }));
    }

    res.json({
      count,
      eventType,
      eventId,
      instanceDate: date,
      isAttending,
      attendanceId: userAttendanceId,
      attendeeUserIds,
      attendees
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/attendance
// @desc    Register attendance for a liturgy
// @access  Private
router.post('/', [
  authenticate,
  body('eventType').isIn(['liturgy', 'event']).withMessage('Event type must be liturgy or event'),
  body('eventId').notEmpty().withMessage('Event ID is required'),
  body('instanceDate').custom((value) => {
    // Accept both full ISO8601 and date-only formats (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?)?$/;
    if (!dateRegex.test(value)) {
      throw new Error('Valid instance date is required (YYYY-MM-DD or ISO8601)');
    }
    const date = new Date(value);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date format');
    }
    return true;
  })
], async (req, res, next) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    const { eventType, eventId, instanceDate } = req.body;

    let placeId = null;

    // Handle different event types
    if (eventType === 'liturgy') {
      // Check if liturgy exists
      const liturgy = await Liturgy.findById(eventId);
      if (!liturgy) {
        return res.status(404).json({ error: 'Liturgy not found' });
      }
      placeId = liturgy.churchId;
    } else if (eventType === 'event') {
      // Check if event exists
      const event = await Event.findById(eventId);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      // Events don't have a churchId, they have their own location
    }

    // Validate date is not in the past (compare dates only, not time)
    const date = new Date(instanceDate);
    date.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) {
      return res.status(400).json({ error: 'Attendance date cannot be in the past' });
    }

    // Check for duplicate registration
    const filter = {
      userId: req.user._id,
      attendanceDate: date
    };

    if (eventType === 'liturgy') {
      filter.liturgyId = eventId;
    } else if (eventType === 'event') {
      filter.eventId = eventId;
    }

    const existingAttendance = await Attendance.findOne(filter);

    if (existingAttendance) {
      const itemType = eventType === 'liturgy' ? 'liturgy' : 'event';
      return res.status(409).json({ error: `Already registered for this ${itemType} on this date` });
    }

    // Create attendance record
    const attendanceData = {
      userId: req.user._id,
      attendanceDate: date,
      status: 'attending'
    };

    if (eventType === 'liturgy') {
      attendanceData.liturgyId = eventId;
      attendanceData.churchId = placeId;
    } else if (eventType === 'event') {
      attendanceData.eventId = eventId;
    }

    const attendance = await Attendance.create(attendanceData);

    // Populate for response
    let populatedAttendance;
    if (eventType === 'liturgy') {
      populatedAttendance = await Attendance.findById(attendance._id)
        .populate('churchId', 'name address')
        .populate('liturgyId');
    } else {
      populatedAttendance = await Attendance.findById(attendance._id)
        .populate('eventId', 'name placeName address startDateTime endDateTime');
    }

    res.status(201).json(populatedAttendance);
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/attendance/:id
// @desc    Cancel attendance
// @access  Private (own records only)
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    // Check if attendance belongs to user
    if (attendance.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to cancel this attendance' });
    }

    await Attendance.findByIdAndDelete(req.params.id);

    res.json({ message: 'Attendance cancelled successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
