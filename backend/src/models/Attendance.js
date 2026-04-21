import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  // Liturgy attendance
  liturgyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Liturgy'
  },
  // Event attendance (standalone Christian events)
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  },
  // Church reference
  churchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Church'
  },
  attendanceDate: {
    type: Date,
    required: [true, 'Attendance date is required'],
    validate: {
      validator: function(value) {
        // Attendance date should be in the future or today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return value >= today;
      },
      message: 'Attendance date cannot be in the past'
    }
  },
  status: {
    type: String,
    enum: ['attending', 'attended', 'cancelled'],
    default: 'attending'
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate attendance registrations for liturgies
attendanceSchema.index({ userId: 1, liturgyId: 1, attendanceDate: 1 }, { unique: true, sparse: true });

// Compound index to prevent duplicate attendance registrations for events
attendanceSchema.index({ userId: 1, eventId: 1, attendanceDate: 1 }, { unique: true, sparse: true });

// Index for efficient querying
attendanceSchema.index({ userId: 1, status: 1 });
attendanceSchema.index({ liturgyId: 1 });
attendanceSchema.index({ eventId: 1 });
attendanceSchema.index({ churchId: 1 });
attendanceSchema.index({ attendanceDate: 1 });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
