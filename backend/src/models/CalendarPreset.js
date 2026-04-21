import mongoose from 'mongoose';

const calendarPresetSchema = new mongoose.Schema({
  name: {
    bg: {
      type: String,
      required: [true, 'Bulgarian preset name is required'],
      trim: true
    },
    en: {
      type: String,
      required: [true, 'English preset name is required'],
      trim: true
    }
  },
  placeType: {
    type: String,
    enum: ['church'],
    required: [true, 'Place type is required']
  },
  denomination: {
    type: String,
    trim: true,
    required: [true, 'Denomination is required']
  },
  description: {
    bg: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    en: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    }
  },
  events: [{
    type: {
      type: String,
      enum: ['weekly', 'special', 'recurring'],
      required: [true, 'Event type is required']
    },
    dayOfWeek: {
      type: Number,
      min: [0, 'Day of week must be between 0 (Sunday) and 6 (Saturday)'],
      max: [6, 'Day of week must be between 0 (Sunday) and 6 (Saturday)']
    },
    time: {
      type: String,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
    },
    recurringPattern: {
      type: String,
      enum: ['first-sunday', 'first-monday', 'first-tuesday', 'first-wednesday',
             'first-thursday', 'first-friday', 'first-saturday',
             'last-sunday', 'last-monday', 'last-tuesday', 'last-wednesday',
             'last-thursday', 'last-friday', 'last-saturday']
    },
    eventName: {
      bg: {
        type: String,
        required: [true, 'Bulgarian event name is required'],
        trim: true
      },
      en: {
        type: String,
        required: [true, 'English event name is required'],
        trim: true
      }
    },
    description: {
      bg: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
      },
      en: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
      }
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator is required']
  },
  isGlobal: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
calendarPresetSchema.index({ placeType: 1, isGlobal: 1 });
calendarPresetSchema.index({ denomination: 1 });

const CalendarPreset = mongoose.model('CalendarPreset', calendarPresetSchema);

export default CalendarPreset;
