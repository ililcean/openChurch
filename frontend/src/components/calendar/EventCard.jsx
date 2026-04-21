import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, MapPin, Navigation } from 'lucide-react';
import { formatEventTime, formatEventDateShort } from '../../utils/dateUtils';
import AttendanceButton from './AttendanceButton';

const EventCard = ({ event, onClick }) => {
  const { t, i18n } = useTranslation();

  const eventName = event.eventData?.eventName?.[i18n.language] ||
    event.eventData?.liturgyType?.[i18n.language] ||
    event.eventData?.name?.[i18n.language] ||
    event.title;

  const placeName = event.placeName?.[i18n.language] ||
    event.eventData?.place?.name?.[i18n.language] ||
    event.placeName?.bg ||
    '';

  const description = event.eventData?.description?.[i18n.language] || '';

  // Determine event type for attendance
  const eventType = event.eventType || (event.placeType === 'church' ? 'liturgy' : 'event');

  // Get location for navigation - check multiple possible sources
  const placeLocation = event.placeLocation ||
    event.eventData?.place?.location ||
    event.eventData?.location;

  const getDirectionsUrl = () => {
    if (placeLocation) {
      return `https://www.google.com/maps/dir/?api=1&destination=${placeLocation.lat},${placeLocation.lng}`;
    }
    return null;
  };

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

  // Border color based on event type
  const borderColor = event.eventType === 'event' ? 'border-amber-500' : 'border-burgundy-600';
  const accentColor = event.eventType === 'event' ? 'text-amber-600' : 'text-burgundy-600';
  const buttonBgColor = event.eventType === 'event' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-burgundy-600 hover:bg-burgundy-700';

  return (
    <div
      onClick={onClick}
      className={`bg-white border-l-4 ${borderColor} rounded-lg p-4 shadow-sm hover:shadow-md transition cursor-pointer`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 text-lg mb-1">
            {eventName}
          </h3>

          {/* Time Badge */}
          <div className="flex items-center space-x-3 text-sm text-gray-600">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              <span className="font-medium">{getDisplayTime()}</span>
            </div>
            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${event.eventType === 'event' ? 'bg-amber-100 text-amber-700' : 'bg-burgundy-100 text-burgundy-700'}`}>
              {formatEventDateShort(event.start, i18n.language)}
            </span>
          </div>
        </div>
      </div>

      {/* Location */}
      {placeName && (
        <div className="flex items-center text-sm text-gray-600 mb-3">
          <MapPin className={`w-4 h-4 mr-1 ${accentColor}`} />
          <span>{typeof placeName === 'object' ? (placeName[i18n.language] || placeName.bg) : placeName}</span>
        </div>
      )}

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
          {description}
        </p>
      )}

      {/* Actions Row */}
      <div className="flex items-center justify-between gap-3" onClick={(e) => e.stopPropagation()}>
        {/* Attendance */}
        <div className="flex-1">
          <AttendanceButton
            eventType={eventType}
            eventId={event.eventId || event.eventData?._id}
            instanceDate={event.start}
            compact={true}
          />
        </div>

        {/* Navigate Button */}
        {getDirectionsUrl() && (
          <a
            href={getDirectionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center px-3 py-1.5 ${buttonBgColor} text-white rounded-md text-sm transition`}
            title={t('event.getDirections', 'Get Directions')}
          >
            <Navigation className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
};

export default EventCard;
