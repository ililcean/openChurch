import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  name: {
    bg: {
      type: String,
      required: [true, 'Bulgarian name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    en: {
      type: String,
      required: false,
      trim: true
    }
  },
  placeName: {
    bg: {
      type: String,
      required: [true, 'Bulgarian place name is required'],
      trim: true,
      minlength: [2, 'Place name must be at least 2 characters'],
      maxlength: [100, 'Place name cannot exceed 100 characters']
    },
    en: {
      type: String,
      required: false,
      trim: true
    }
  },
  location: {
    lat: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    lng: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    }
  },
  address: {
    bg: {
      type: String,
      required: [true, 'Bulgarian address is required'],
      trim: true,
      minlength: [5, 'Address must be at least 5 characters'],
      maxlength: [200, 'Address cannot exceed 200 characters']
    },
    en: {
      type: String,
      required: false,
      trim: true
    }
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
  startDateTime: {
    type: Date,
    required: [true, 'Start date and time is required']
  },
  endDateTime: {
    type: Date,
    required: [true, 'End date and time is required'],
    validate: {
      validator: function(value) {
        return value > this.startDateTime;
      },
      message: 'End date/time must be after start date/time'
    }
  },
  denomination: {
    type: String,
    required: [true, 'Denomination is required'],
    trim: true,
    default: 'Bulgarian Orthodox'
  },
  imageUrl: {
    type: String,
    required: false,
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for geospatial queries
eventSchema.index({ 'location.lat': 1, 'location.lng': 1 });

// Index for querying active events (not expired)
eventSchema.index({ endDateTime: 1 });

// Index for denomination filtering
eventSchema.index({ denomination: 1 });

// Index for text search
eventSchema.index({ 'name.bg': 'text', 'name.en': 'text', 'placeName.bg': 'text', 'placeName.en': 'text' });

// Compound index for active events by denomination
eventSchema.index({ endDateTime: 1, denomination: 1 });

const Event = mongoose.model('Event', eventSchema);

export default Event;
