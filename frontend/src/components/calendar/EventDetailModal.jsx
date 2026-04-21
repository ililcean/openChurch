import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Clock, MapPin, Calendar as CalendarIcon, Navigation } from 'lucide-react';
import { formatEventDate, formatEventTime } from '../../utils/dateUtils';
import AttendanceButton from './AttendanceButton';

const EventDetailModal = ({ event, onClose }) => {
  const { t, i18n } = useTranslation();

  if (!event) return null;

  const eventName = event.eventData?.eventName?.[i18n.language] ||
    event.eventData?.liturgyType?.[i18n.language] ||
    event.eventData?.name?.[i18n.language] ||
    event.title;

  const placeName = event.placeName?.[i18n.language] ||
    event.eventData?.place?.name?.[i18n.language] ||
    event.placeName?.bg ||
    (typeof event.placeName === 'string' ? event.placeName : '') ||
    '';

  const description = event.eventData?.description?.[i18n.language] || '';

  const placeLocation = event.placeLocation ||
    event.eventData?.place?.location ||
    event.eventData?.location;
  const placeAddress = event.placeAddress?.[i18n.language] ||
    event.eventData?.place?.address?.[i18n.language] ||
    event.placeAddress?.bg ||
    '';

  // Determine event type for attendance
  const eventType = event.eventType || (event.placeType === 'church' ? 'liturgy' : 'event');

  // Get display time - for standalone events use startDateTime, for liturgies use time field
  const getDisplayTime = () => {
    if (event.eventType === 'event' && event.startDateTime) {
      const startDate = new Date(event.startDateTime);
      return startDate.toLocaleTimeString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    return event.time || '';
  };

  const getDirectionsUrl = () => {
    if (placeLocation) {
      return `https://www.google.com/maps/dir/?api=1&destination=${placeLocation.lat},${placeLocation.lng}`;
    }
    return null;
  };

  // Header color based on event type
  const headerColor = event.eventType === 'event' ? 'bg-amber-600' : 'bg-burgundy-600';
  const headerHoverColor = event.eventType === 'event' ? 'hover:bg-amber-700' : 'hover:bg-burgundy-700';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className={`${headerColor} text-white p-6 rounded-t-lg relative`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1"
          >
            <X className="w-6 h-6" />
          </button>

          <h2 className="text-2xl font-bold mb-2 pr-10">
            {eventName}
          </h2>

          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center">
              <CalendarIcon className="w-4 h-4 mr-2" />
              <span>{formatEventDate(event.start, i18n.language)}</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              <span>{getDisplayTime()}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Description */}
          {description && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">
                {t('event.description', 'Description')}
              </h3>
              <p className="text-gray-700">
                {description}
              </p>
            </div>
          )}

          {/* Location */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">
              {t('event.location', 'Location')}
            </h3>
            <div className="flex items-start space-x-2">
              <MapPin className={`w-5 h-5 ${event.eventType === 'event' ? 'text-amber-600' : 'text-burgundy-600'} flex-shrink-0 mt-0.5`} />
              <div>
                <p className="font-medium text-gray-800">
                  {typeof placeName === 'object' ? (placeName[i18n.language] || placeName.bg) : placeName}
                </p>
                {placeAddress && (
                  <p className="text-sm text-gray-600">
                    {typeof placeAddress === 'object' ? (placeAddress[i18n.language] || placeAddress.bg) : placeAddress}
                  </p>
                )}
              </div>
            </div>

            {/* Directions Button */}
            {getDirectionsUrl() && (
              <a
                href={getDirectionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center mt-3 px-4 py-2 ${headerColor} ${headerHoverColor} text-white rounded-md text-sm transition`}
              >
                <Navigation className="w-4 h-4 mr-2" />
                {t('event.getDirections', 'Get Directions')}
              </a>
            )}
          </div>

          {/* Attendance Section */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">
              {t('attendance.title', 'Attendance')}
            </h3>
            <AttendanceButton
              eventType={eventType}
              eventId={event.eventId || event.eventData?._id}
              instanceDate={event.start}
              compact={false}
            />
          </div>

          {/* Event Type Info */}
          {event.type && (
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600">
                <span className="font-medium">{t('event.type', 'Type')}:</span>{' '}
                {event.type === 'weekly' && t('event.weekly', 'Weekly')}
                {event.type === 'special' && t('event.special', 'Special Event')}
                {event.type === 'recurring' && t('event.recurring', 'Monthly Recurring')}
                {event.eventType === 'event' && t('event.christianEvent', 'Christian Event')}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
          >
            {t('common.close', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDetailModal;
