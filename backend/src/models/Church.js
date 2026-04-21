import mongoose from 'mongoose';

const churchSchema = new mongoose.Schema({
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
  }]
}, {
  timestamps: true
});

// Index for geospatial queries (future enhancement)
churchSchema.index({ 'location.lat': 1, 'location.lng': 1 });

// Index for text search
churchSchema.index({ 'name.bg': 'text', 'name.en': 'text', 'address.bg': 'text', 'address.en': 'text' });

const Church = mongoose.model('Church', churchSchema);

export default Church;