import mongoose from 'mongoose';

const liturgySchema = new mongoose.Schema({
  churchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Church',
    required: [true, 'Church ID is required']
  },
  type: {
    type: String,
    enum: ['weekly', 'special', 'recurring'],
    required: [true, 'Liturgy type is required']
  },
  // For weekly recurring liturgies
  dayOfWeek: {
    type: Number,
    min: [0, 'Day of week must be between 0 (Sunday) and 6 (Saturday)'],
    max: [6, 'Day of week must be between 0 (Sunday) and 6 (Saturday)'],
    validate: {
      validator: function(value) {
        // dayOfWeek is required only for weekly type
        if (this.type === 'weekly') {
          return value !== null && value !== undefined;
        }
        return true;
      },
      message: 'Day of week is required for weekly liturgies'
    }
  },
  // Time for weekly and recurring liturgies (HH:MM format)
  time: {
    type: String,
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format (e.g., 09:00, 18:00)'],
    validate: {
      validator: function(value) {
        // time is required for weekly and recurring types
        if (this.type === 'weekly' || this.type === 'recurring') {
          return value !== null && value !== undefined && value.trim() !== '';
        }
        return true;
      },
      message: 'Time is required for weekly and recurring liturgies'
    }
  },
  // For special date liturgies
  specialDate: {
    type: Date,
    validate: {
      validator: function(value) {
        // specialDate is required only for special type
        if (this.type === 'special') {
          return value !== null && value !== undefined;
        }
        return true;
      },
      message: 'Special date is required for special liturgies'
    }
  },
  // For monthly recurring liturgies
  recurringPattern: {
    type: String,
    enum: ['first-sunday', 'first-monday', 'first-tuesday', 'first-wednesday', 
           'first-thursday', 'first-friday', 'first-saturday',
           'last-sunday', 'last-monday', 'last-tuesday', 'last-wednesday',
           'last-thursday', 'last-friday', 'last-saturday'],
    validate: {
      validator: function(value) {
        // recurringPattern is required only for recurring type
        if (this.type === 'recurring') {
          return value !== null && value !== undefined && value.trim() !== '';
        }
        return true;
      },
      message: 'Recurring pattern is required for recurring liturgies'
    }
  },
  liturgyType: {
    bg: {
      type: String,
      required: [true, 'Bulgarian liturgy type is required'],
      trim: true
    },
    en: {
      type: String,
      required: [true, 'English liturgy type is required'],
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
}, {
  timestamps: true
});

// Index for efficient querying
liturgySchema.index({ churchId: 1, type: 1 });
liturgySchema.index({ churchId: 1, dayOfWeek: 1 });
liturgySchema.index({ specialDate: 1 });

const Liturgy = mongoose.model('Liturgy', liturgySchema);

export default Liturgy;