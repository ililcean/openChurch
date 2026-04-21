import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Star, MapPin, Save, Calendar, Clock, Loader, Upload, Image, Trash2 } from 'lucide-react';
import { eventsAPI } from '../services/api';
import { getDenominationsForPlaceType, getDenominationLabel } from '../constants/denominations';

// Reverse geocode using OpenStreetMap Nominatim (free, no API key required)
const reverseGeocode = async (lat, lng) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=bg`,
      {
        headers: {
          'User-Agent': 'ChurchMap/1.0'
        }
      }
    );
    const data = await response.json();

    if (data && data.address) {
      // Build a readable address from components
      const parts = [];
      const addr = data.address;

      // Street + house number
      if (addr.road) {
        let street = addr.road;
        if (addr.house_number) {
          street += ' ' + addr.house_number;
        }
        parts.push(street);
      }

      // Neighborhood/suburb
      if (addr.suburb || addr.neighbourhood) {
        parts.push(addr.suburb || addr.neighbourhood);
      }

      // City
      if (addr.city || addr.town || addr.village) {
        parts.push(addr.city || addr.town || addr.village);
      }

      return parts.join(', ') || data.display_name;
    }
    return '';
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return '';
  }
};

const AddEventModal = ({ lat, lng, onClose, onSuccess }) => {
  const { t, i18n } = useTranslation();
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    placeName: '',
    address: '',
    description: '',
    denomination: '',
    startDateTime: '',
    endDateTime: '',
    imageUrl: ''
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch address suggestion on mount
  useEffect(() => {
    const fetchAddress = async () => {
      setAddressLoading(true);
      const suggestedAddress = await reverseGeocode(lat, lng);
      if (suggestedAddress) {
        setFormData(prev => ({ ...prev, address: suggestedAddress }));
      }
      setAddressLoading(false);
    };
    fetchAddress();
  }, [lat, lng]);

  // Clean up image previews on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imagePreviews]);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Limit to 10 images
    const maxImages = 10;
    const remainingSlots = maxImages - selectedImages.length;
    const filesToAdd = files.slice(0, remainingSlots);

    if (filesToAdd.length < files.length) {
      setError(t('admin.maxImagesError', `Maximum ${maxImages} images allowed`));
    }

    // Create preview URLs
    const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));

    setSelectedImages(prev => [...prev, ...filesToAdd]);
    setImagePreviews(prev => [...prev, ...newPreviews]);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate end time is after start time
    if (new Date(formData.endDateTime) <= new Date(formData.startDateTime)) {
      setError(t('event.endTimeError', 'End time must be after start time'));
      return;
    }

    setLoading(true);

    try {
      const eventData = {
        name: {
          bg: formData.name,
          en: ''  // Let backend auto-translate
        },
        placeName: {
          bg: formData.placeName,
          en: ''  // Let backend auto-translate
        },
        address: {
          bg: formData.address,
          en: ''  // Let backend auto-translate
        },
        description: {
          bg: formData.description,
          en: ''  // Let backend auto-translate
        },
        location: {
          lat,
          lng
        },
        denomination: formData.denomination,
        startDateTime: formData.startDateTime,
        endDateTime: formData.endDateTime,
        imageUrl: formData.imageUrl
      };

      // Create the event first
      const response = await eventsAPI.create(eventData);
      const eventId = response.data._id;

      // Upload images if any were selected
      if (selectedImages.length > 0 && eventId) {
        setUploadingImages(true);
        try {
          await eventsAPI.uploadImages(eventId, selectedImages);
        } catch (imgError) {
          console.error('Error uploading images:', imgError);
          // Don't fail the whole operation if image upload fails
        }
        setUploadingImages(false);
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error('Error creating event:', err);
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
      setUploadingImages(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Get minimum datetime (now)
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  // Get maximum datetime (10 years from now)
  const getMaxDateTime = () => {
    const max = new Date();
    max.setFullYear(max.getFullYear() + 10);
    max.setMinutes(max.getMinutes() - max.getTimezoneOffset());
    return max.toISOString().slice(0, 16);
  };

  // Validate datetime to ensure year is 4 digits
  const handleDateTimeChange = (field, value) => {
    // Check if year has more than 4 digits
    const yearMatch = value.match(/^(\d+)-/);
    if (yearMatch && yearMatch[1].length > 4) {
      // Truncate year to 4 digits
      value = value.replace(/^(\d{4})\d+-/, '$1-');
    }
    handleChange(field, value);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[2000] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-4 animate-fade-in-scale flex flex-col max-h-[calc(100vh-2rem)]">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white font-serif" style={{ fontFamily: 'Crimson Pro, Georgia, serif' }}>
                {t('event.addChristianEvent')}
              </h2>
              <p className="text-white/80 text-sm">
                {t('admin.location')}: {lat.toFixed(5)}, {lng.toFixed(5)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Event Name */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('event.name')} *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
              placeholder="Име на събитието"
            />
            <p className="text-xs text-gray-500 mt-1">{t('admin.autoTranslate')}</p>
          </div>

          {/* Place Name */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('event.placeName')} *
            </label>
            <input
              type="text"
              required
              value={formData.placeName}
              onChange={(e) => handleChange('placeName', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
              placeholder="Име на мястото (зала, парк, сграда...)"
            />
          </div>

          {/* Address Field */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('church.address')} *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
                placeholder={addressLoading ? t('admin.fetchingAddress', 'Fetching address...') : 'Пълен адрес'}
                disabled={addressLoading}
              />
              {addressLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader className="w-5 h-5 text-amber-500 animate-spin" />
                </div>
              )}
            </div>
          </div>

          {/* Date/Time Fields */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                {t('event.startTime')} *
              </label>
              <input
                type="datetime-local"
                required
                min={getMinDateTime()}
                max={getMaxDateTime()}
                value={formData.startDateTime}
                onChange={(e) => handleDateTimeChange('startDateTime', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                {t('event.endTime')} *
              </label>
              <input
                type="datetime-local"
                required
                min={formData.startDateTime || getMinDateTime()}
                max={getMaxDateTime()}
                value={formData.endDateTime}
                onChange={(e) => handleDateTimeChange('endDateTime', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
              />
            </div>
          </div>

          {/* Denomination */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('church.denomination')} *
            </label>
            <select
              required
              value={formData.denomination}
              onChange={(e) => handleChange('denomination', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none bg-white"
            >
              <option value="">{t('auth.selectDenomination')}</option>
              {getDenominationsForPlaceType('church').map(denom => (
                <option key={denom} value={denom}>
                  {getDenominationLabel(denom, i18n.language)}
                </option>
              ))}
            </select>
          </div>

          {/* Description Field */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('church.description')}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none resize-none"
              rows="3"
              placeholder={`Описание (${t('admin.optional')})`}
            />
          </div>

          {/* Image Upload Section */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Image className="w-4 h-4 inline mr-1" />
              {t('admin.images', 'Images')}
            </label>

            {/* Image Previews */}
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mb-3">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group aspect-square">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover rounded-lg border-2 border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Button */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              onChange={handleImageSelect}
              className="hidden"
              id="event-image-upload"
            />
            <label
              htmlFor="event-image-upload"
              className={`flex items-center justify-center px-4 py-3 rounded-xl border-2 border-dashed border-gray-300 hover:border-amber-500 hover:bg-amber-50 transition-colors cursor-pointer ${selectedImages.length >= 10 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Upload className="w-5 h-5 mr-2 text-gray-500" />
              <span className="text-gray-600">
                {selectedImages.length > 0
                  ? t('admin.addMoreImages', `Add more images (${selectedImages.length}/10)`)
                  : t('admin.uploadImages', 'Click to upload images')}
              </span>
            </label>
            <p className="text-xs text-gray-500 mt-1">
              {t('admin.imageFormats', 'JPEG, PNG, GIF, WebP. Max 5MB each, up to 10 images.')}
            </p>
          </div>

          {/* Image URL (alternative) */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              {t('admin.imageUrl')} ({t('admin.alternative', 'or external URL')})
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => handleChange('imageUrl', e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
              placeholder={`https://example.com/image.jpg (${t('admin.optional')})`}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
            >
              {t('admin.cancel')}
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImages}
              className={`flex-1 px-6 py-3 rounded-xl font-semibold text-white transition-all shadow-lg flex items-center justify-center space-x-2 bg-amber-600 hover:bg-amber-700 ${loading || uploadingImages ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading || uploadingImages ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>{uploadingImages ? t('admin.uploadingImages', 'Uploading images...') : t('admin.saving')}</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>{t('common.save')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEventModal;
