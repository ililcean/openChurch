import { useState, useMemo, useCallback, memo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { useTranslation } from 'react-i18next';
import { liturgiesAPI, attendanceAPI, churchesAPI, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getDenominationLabel, getDenominationIcon } from '../constants/denominations';
import AddPlaceModal from './AddPlaceModal';
import AddEventModal from './AddEventModal';
import ImageUploadModal from './ImageUploadModal';
import PopupEventManager from './admin/PopupEventManager';
import LocationEditor from './admin/LocationEditor';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Calendar, Clock, Church, Star, Users, Navigation, Image, Settings, Move } from 'lucide-react';

// Helper function to get denomination icon SVG
const getDenominationIconSVG = (iconName) => {
  const iconSVGs = {
    'orthodox-cross': `
      <g transform="translate(5, 2) scale(0.023)" fill="white">
        <path d="M112,600v130L504,890V760zM250,0V999h116V0zM112,76v116H506V76zM0,412H616V296H0z"/>
      </g>
    `,
    'catholic-cross': `
      <g transform="translate(3, 1) scale(0.0019)" fill="white">
        <path d="M4635 19 c-111 25 -182 54 -267 110 -209 137 -342 355 -364 601 l-7 70 -34 0 c-52 0 -181 28 -256 56 -192 73 -378 259 -450 451 -45 120 -51 154 -51 293 0 79 5 154 12 180 45 159 116 283 222 388 124 123 291 202 471 225 l89 11 0 798 0 798 -799 0 -798 0 -7 -70 c-34 -343 -269 -617 -611 -710 -66 -17 -224 -23 -303 -11 -286 45 -534 245 -631 511 -24 65 -51 195 -51 243 l0 34 -70 7 c-132 12 -254 54 -362 125 -368 241 -476 722 -245 1093 74 120 197 232 324 296 61 31 205 71 283 78 l67 7 7 67 c7 78 47 222 78 283 36 72 93 150 154 211 268 269 688 311 1003 102 203 -135 333 -352 357 -596 l7 -70 798 0 799 0 0 2399 0 2398 -72 7 c-432 40 -752 414 -724 846 6 103 14 139 53 243 71 192 258 378 450 451 75 28 204 56 256 56 l34 0 7 70 c17 188 98 361 232 494 312 312 816 312 1128 0 74 -74 146 -183 180 -271 28 -76 56 -204 56 -258 0 -33 2 -35 35 -35 111 0 288 -58 398 -129 310 -204 443 -587 322 -933 -103 -296 -371 -505 -682 -534 l-73 -7 0 -2398 0 -2399 798 0 798 0 11 92 c42 350 295 622 645 692 396 80 799 -167 912 -558 15 -49 29 -119 32 -156 l7 -67 67 -7 c78 -7 222 -47 283 -78 321 -162 500 -524 431 -866 -71 -356 -357 -615 -714 -648 l-70 -7 0 -34 c0 -19 -7 -69 -16 -111 -62 -313 -284 -546 -599 -632 -66 -17 -224 -23 -303 -11 -359 56 -632 339 -675 698 l-11 93 -798 0 -798 0 0 -798 0 -798 89 -11 c340 -43 597 -270 692 -613 18 -62 18 -292 0 -355 -59 -218 -173 -381 -348 -496 -110 -71 -287 -129 -398 -129 -33 0 -35 -2 -35 -35 0 -111 -58 -288 -129 -398 -183 -279 -518 -418 -836 -348z"/>
      </g>
    `,
    'protestant-cross': `
      <g transform="translate(1, 0) scale(0.047)" fill="white">
        <path d="M290.517,0h-30h-52.581h-30v30v69.021H77.139h-30v30v52.583v30h30h100.797v226.849v30h30h52.581h30v-30V211.604h100.798h30v-30v-52.583v-30h-30H290.517V30V0L290.517,0z"/>
      </g>
    `
  };
  return iconSVGs[iconName] || iconSVGs['orthodox-cross'];
};

// Pre-create and cache icons by denomination
const iconCache = {};

const getChurchIcon = (denomination) => {
  if (!iconCache[denomination]) {
    const iconName = getDenominationIcon(denomination);
    const iconSVG = getDenominationIconSVG(iconName);

    iconCache[denomination] = L.divIcon({
      html: `
        <div style="
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #8b4231 0%, #5f2d27 100%);
          border: 3px solid white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg style="transform: rotate(45deg); width: 20px; height: 20px; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));" viewBox="0 0 24 24">
            ${iconSVG}
          </svg>
        </div>
      `,
      className: 'custom-church-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -40]
    });
  }
  return iconCache[denomination];
};

// Event icon (singleton)
let eventIconInstance = null;
const getEventIcon = () => {
  if (!eventIconInstance) {
    eventIconInstance = L.divIcon({
      html: `
        <div style="
          width: 30px;
          height: 30px;
          background: linear-gradient(135deg, #c9a089 0%, #a67c5b 100%);
          border: 2px solid white;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 3px 5px rgba(0, 0, 0, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg style="transform: rotate(45deg); width: 14px; height: 14px;" viewBox="0 0 24 24" fill="white">
            <polygon points="12,2 15,9 22,9 17,14 19,22 12,17 5,22 7,14 2,9 9,9" />
          </svg>
        </div>
      `,
      className: 'custom-event-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -30]
    });
  }
  return eventIconInstance;
};

// Image Gallery component
const ImageGallery = ({ images, imageUrl, alt, small = false }) => {
  const allImages = useMemo(() => {
    const result = [];
    if (images && images.length > 0) {
      images.forEach(img => {
        const url = getImageUrl(img);
        if (url) result.push(url);
      });
    }
    if (imageUrl) result.push(imageUrl);
    return result;
  }, [images, imageUrl]);

  if (allImages.length === 0) return null;

  const height = small ? 'h-40' : 'h-48';
  const margin = small ? '-mx-4 -mt-4 mb-3' : '-mx-5 -mt-5 mb-4';

  if (allImages.length === 1) {
    return (
      <div className={margin}>
        <img src={allImages[0]} alt={alt} className={`w-full ${height} object-cover`}
          onError={(e) => e.target.parentElement.style.display = 'none'} />
      </div>
    );
  }

  return (
    <div className={margin}>
      <img src={allImages[0]} alt={alt} className={`w-full ${height} object-cover`}
        onError={(e) => e.target.style.display = 'none'} />
      <div className="flex gap-1 mt-1 overflow-x-auto pb-1">
        {allImages.map((img, index) => (
          <img
            key={index}
            src={img}
            alt={`${alt} ${index + 1}`}
            className={`w-12 h-12 object-cover rounded cursor-pointer border-2 ${index === 0 ? 'border-burgundy-500' : 'border-transparent hover:border-gray-300'}`}
            onClick={(e) => {
              const mainImg = e.target.parentElement.previousSibling;
              if (mainImg && mainImg.tagName === 'IMG') mainImg.src = img;
              e.target.parentElement.querySelectorAll('img').forEach(thumb => {
                thumb.classList.remove('border-burgundy-500');
                thumb.classList.add('border-transparent');
              });
              e.target.classList.remove('border-transparent');
              e.target.classList.add('border-burgundy-500');
            }}
            onError={(e) => e.target.style.display = 'none'}
          />
        ))}
      </div>
    </div>
  );
};

// Map click handler
const MapClickHandler = ({ onMapClick, isAdmin }) => {
  useMapEvents({
    click: (e) => {
      if (isAdmin()) onMapClick(e.latlng);
    },
  });
  return null;
};

// Temporary marker for admin
const TemporaryMarker = ({ position, onAddChurch, onAddEvent, onCancel, t }) => {
  const tempIcon = useMemo(() => L.divIcon({
    html: `
      <div style="
        width: 30px;
        height: 30px;
        background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: pulse 1.5s ease-in-out infinite;
      ">
        <svg style="width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </div>
      <style>
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      </style>
    `,
    className: 'temp-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  }), []);

  return (
    <Marker position={position} icon={tempIcon}>
      <Popup closeButton={false} autoClose={false} closeOnClick={false}>
        <div className="p-3 text-center">
          <p className="text-sm text-gray-700 mb-3 font-medium">{t('admin.addPlaceHere')}</p>
          <div className="flex flex-col space-y-2">
            <button onClick={(e) => { e.stopPropagation(); onAddChurch(); }}
              className="w-full px-4 py-2 bg-burgundy-600 text-white rounded-lg hover:bg-burgundy-700 transition font-medium text-sm flex items-center justify-center space-x-2">
              <Church className="w-4 h-4" /><span>{t('admin.church')}</span>
            </button>
            <button onClick={(e) => { e.stopPropagation(); onAddEvent(); }}
              className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium text-sm flex items-center justify-center space-x-2">
              <Star className="w-4 h-4" /><span>{t('event.christianEvent')}</span>
            </button>
            <button onClick={(e) => { e.stopPropagation(); onCancel(); }}
              className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium text-sm">
              {t('admin.cancel')}
            </button>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

// Memoized Church Marker to prevent unnecessary re-renders
const ChurchMarker = memo(({ church, onLoadLiturgies, churchLiturgies, isAdmin, onManageSchedule, onManageImages, onEditLocation, onNavigate, t, i18n }) => {
  const icon = useMemo(() => getChurchIcon(church.denomination), [church.denomination]);

  const formatLiturgyTime = useCallback((liturgy) => {
    const lang = i18n.language;
    if (liturgy.type === 'weekly') {
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const day = t(`days.${dayNames[liturgy.dayOfWeek]}`);
      return `${day} ${liturgy.time || '00:00'}`;
    } else if (liturgy.type === 'special') {
      const date = new Date(liturgy.specialDate);
      return date.toLocaleDateString(lang === 'bg' ? 'bg-BG' : 'en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      }) + ` ${liturgy.time || '00:00'}`;
    } else if (liturgy.type === 'recurring') {
      return `${liturgy.recurringPattern.replace('-', ' ')} ${liturgy.time || '00:00'}`;
    }
    return liturgy.time || '';
  }, [t, i18n.language]);

  const openDirections = useCallback(() => {
    const { lat, lng } = church.location;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }, [church.location]);

  return (
    <Marker
      position={[church.location.lat, church.location.lng]}
      icon={icon}
      eventHandlers={{ click: () => onLoadLiturgies(church._id) }}
    >
      <Popup maxWidth={380} maxHeight={600} className="custom-popup">
        <div className="max-h-[70vh] overflow-y-auto">
          <div className="p-5">
            <ImageGallery images={church.images} imageUrl={church.imageUrl} alt={church.name[i18n.language] || church.name.bg} />

            <h3 className="font-bold text-2xl mb-4 text-gray-900 flex items-start font-serif tracking-tight"
              style={{ fontFamily: 'Crimson Pro, Georgia, serif' }}>
              <Church className="w-7 h-7 text-burgundy-600 mr-3 flex-shrink-0 mt-1" />
              <span className="leading-tight">{church.name[i18n.language] || church.name.bg}</span>
            </h3>

            <div className="flex items-start mb-4 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <MapPin className="w-4 h-4 text-burgundy-500 mr-2 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="text-gray-800 font-semibold">{t('church.address')}:</strong>
                <p className="mt-1 text-gray-700">{church.address[i18n.language] || church.address.bg}</p>
              </div>
            </div>

            <div className="mb-4">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-burgundy-100 to-burgundy-200 text-burgundy-900 font-semibold text-sm shadow-sm">
                {getDenominationLabel(church.denomination, i18n.language)}
              </span>
            </div>

            {church.description?.[i18n.language] && (
              <div className="mb-4 p-4 bg-burgundy-50/50 rounded-lg border-l-4 border-burgundy-400">
                <p className="text-sm text-gray-700 italic leading-relaxed">{church.description[i18n.language]}</p>
              </div>
            )}

            <div className="mt-5 pt-4 border-t-2 border-gray-100">
              <div className="flex items-center mb-3">
                <div className="p-2 bg-burgundy-100 rounded-lg mr-3">
                  <Calendar className="w-5 h-5 text-burgundy-700" />
                </div>
                <strong className="text-base font-bold text-gray-900">{t('church.liturgies')}:</strong>
              </div>
              {churchLiturgies[church._id] ? (
                churchLiturgies[church._id].length > 0 ? (
                  <ul className="space-y-2.5">
                    {churchLiturgies[church._id].map((liturgy) => (
                      <li key={liturgy._id}
                        className="text-sm bg-gradient-to-br from-burgundy-50 to-burgundy-100/70 p-4 rounded-xl border-2 border-burgundy-200 shadow-sm">
                        <div className="font-bold text-burgundy-900 mb-1.5">
                          {liturgy.liturgyType?.[i18n.language] || liturgy.liturgyType?.bg || 'Liturgy'}
                        </div>
                        <div className="text-gray-700 flex items-center font-medium">
                          <Clock className="w-4 h-4 text-burgundy-500 mr-2" />
                          {formatLiturgyTime(liturgy)}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 italic bg-gray-50 rounded-lg p-3">No liturgies scheduled</p>
                )
              ) : (
                <div className="flex items-center text-sm text-gray-500 bg-gray-50 rounded-lg p-3">
                  <svg className="animate-spin h-4 w-4 mr-2 text-burgundy-600" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading...
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t-2 border-gray-100 space-y-2">
              <button onClick={openDirections}
                className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center justify-center space-x-2">
                <Navigation className="w-4 h-4" /><span>{t('event.getDirections')}</span>
              </button>

              <button onClick={() => onNavigate(`/calendar?placeType=church&placeId=${church._id}`)}
                className="w-full px-4 py-2 bg-burgundy-600 text-white rounded-lg hover:bg-burgundy-700 transition flex items-center justify-center space-x-2">
                <Calendar className="w-4 h-4" /><span>{t('calendar.viewCalendar', 'View Full Calendar')}</span>
              </button>

              {isAdmin() && (
                <>
                  <div className="flex gap-2">
                    <button onClick={() => onEditLocation(church)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center space-x-2">
                      <Move className="w-4 h-4" /><span>{t('admin.moveLocation', 'Move')}</span>
                    </button>
                    <button onClick={() => onNavigate(`/admin?church=${church._id}`)}
                      className="flex-1 px-4 py-2 bg-stone-600 text-white rounded-lg hover:bg-stone-700 transition flex items-center justify-center space-x-2">
                      <Settings className="w-4 h-4" /><span>{t('admin.settings', 'Settings')}</span>
                    </button>
                  </div>
                  <button onClick={() => onManageSchedule(church._id, 'church', church.name.bg)}
                    className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition flex items-center justify-center space-x-2">
                    <Calendar className="w-4 h-4" /><span>{t('event.manage', 'Manage Schedule')}</span>
                  </button>
                  <button onClick={() => onManageImages(church, 'church')}
                    className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center justify-center space-x-2">
                    <Image className="w-4 h-4" /><span>{t('admin.manageImages', 'Manage Images')}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
});

ChurchMarker.displayName = 'ChurchMarker';

// Memoized Event Marker
const EventMarker = memo(({ event, isAdmin, user, onNavigate, onManageImages, onLoadAttendance, eventAttendance, attendingEvents, onRegister, onCancel, t, i18n }) => {
  const icon = useMemo(() => getEventIcon(), []);
  const dateStr = event.startDateTime?.split('T')[0] || '';
  const key = `${event._id}-${dateStr}`;
  const attendance = eventAttendance[key];
  const isAttending = !!attendingEvents[key];

  const formatEventDateTime = useCallback((dateTimeStr) => {
    const date = new Date(dateTimeStr);
    return date.toLocaleString(i18n.language === 'bg' ? 'bg-BG' : 'en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }, [i18n.language]);

  const openDirections = useCallback(() => {
    const { lat, lng } = event.location;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank', 'noopener,noreferrer');
  }, [event.location]);

  return (
    <Marker
      position={[event.location.lat, event.location.lng]}
      icon={icon}
      eventHandlers={{ click: () => onLoadAttendance(event._id, event.startDateTime) }}
    >
      <Popup maxWidth={350} maxHeight={500} className="custom-popup">
        <div className="max-h-[60vh] overflow-y-auto">
          <div className="p-4">
            <ImageGallery images={event.images} imageUrl={event.imageUrl} alt={event.name[i18n.language] || event.name.bg} small />

            <h3 className="font-bold text-xl mb-3 text-gray-900 flex items-start" style={{ fontFamily: 'Crimson Pro, Georgia, serif' }}>
              <Star className="w-6 h-6 text-amber-700 mr-2 flex-shrink-0 mt-0.5" />
              <span className="leading-tight">{event.name[i18n.language] || event.name.bg}</span>
            </h3>

            <div className="flex items-start mb-3 text-sm text-gray-600 bg-amber-50 rounded-lg p-2.5">
              <MapPin className="w-4 h-4 text-amber-600 mr-2 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="text-gray-800 font-semibold">{event.placeName?.[i18n.language] || event.placeName?.bg}</strong>
                <p className="text-xs text-gray-600 mt-0.5">{event.address?.[i18n.language] || event.address?.bg}</p>
              </div>
            </div>

            <div className="mb-3 space-y-1.5">
              <div className="flex items-center text-sm">
                <Clock className="w-4 h-4 text-amber-600 mr-2" />
                <span className="font-medium text-gray-800">{t('event.startTime')}:</span>
                <span className="ml-2 text-gray-600">{formatEventDateTime(event.startDateTime)}</span>
              </div>
              <div className="flex items-center text-sm">
                <Clock className="w-4 h-4 text-amber-600 mr-2" />
                <span className="font-medium text-gray-800">{t('event.endTime')}:</span>
                <span className="ml-2 text-gray-600">{formatEventDateTime(event.endDateTime)}</span>
              </div>
            </div>

            <div className="mb-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 text-amber-900 font-semibold text-xs shadow-sm">
                {getDenominationLabel(event.denomination, i18n.language)}
              </span>
            </div>

            {event.description?.[i18n.language] && (
              <div className="mb-3 p-3 bg-amber-50/50 rounded-lg border-l-3 border-amber-400">
                <p className="text-sm text-gray-700 italic leading-relaxed">{event.description[i18n.language]}</p>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="w-4 h-4 text-amber-600 mr-1.5" />
                  <span>{t('attendance.count')}: </span>
                  <span className="font-bold text-amber-700 ml-1">{attendance?.count ?? '...'}</span>
                  <span className="ml-1">{t('attendance.people')}</span>
                </div>
              </div>

              {isAttending ? (
                <button onClick={() => onCancel(event._id, event.startDateTime)}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center space-x-2">
                  <Calendar className="w-4 h-4" /><span>{t('attendance.attending')} - {t('attendance.cancel')}</span>
                </button>
              ) : (
                <button onClick={() => user ? onRegister(event._id, event.startDateTime) : onNavigate('/login')}
                  className="w-full px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition flex items-center justify-center space-x-2">
                  <Calendar className="w-4 h-4" /><span>{t('attendance.attend')}</span>
                </button>
              )}

              <button onClick={openDirections}
                className="w-full px-4 py-2 mt-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center justify-center space-x-2">
                <Navigation className="w-4 h-4" /><span>{t('event.getDirections')}</span>
              </button>

              {isAdmin() && (
                <button onClick={() => onManageImages(event, 'event')}
                  className="w-full px-4 py-2 mt-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center justify-center space-x-2">
                  <Image className="w-4 h-4" /><span>{t('admin.manageImages', 'Manage Images')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
});

EventMarker.displayName = 'EventMarker';

const ChurchMap = ({ churches = [], events = [], onPlacesUpdate }) => {
  const { t, i18n } = useTranslation();
  const { isAdmin, user } = useAuth();
  const navigate = useNavigate();
  const [churchLiturgies, setChurchLiturgies] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [newPlaceCoords, setNewPlaceCoords] = useState(null);
  const [tempMarkerCoords, setTempMarkerCoords] = useState(null);
  const [showEventManager, setShowEventManager] = useState(false);
  const [managingPlace, setManagingPlace] = useState(null);
  const [eventAttendance, setEventAttendance] = useState({});
  const [attendingEvents, setAttendingEvents] = useState({});
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [imageUploadItem, setImageUploadItem] = useState(null);
  const [imageUploadType, setImageUploadType] = useState('church');
  const [showLocationEditor, setShowLocationEditor] = useState(false);
  const [locationEditItem, setLocationEditItem] = useState(null);
  const mapRef = useRef(null);

  const centerPosition = [42.7339, 25.4858];

  const loadChurchLiturgies = useCallback(async (churchId) => {
    if (churchLiturgies[churchId]) return;
    try {
      const response = await liturgiesAPI.getByChurch(churchId);
      setChurchLiturgies(prev => ({ ...prev, [churchId]: response.data.liturgies }));
    } catch (error) {
      console.error('Error loading liturgies:', error);
    }
  }, [churchLiturgies]);

  const handleMapClick = useCallback((latlng) => {
    setTempMarkerCoords(latlng);
  }, []);

  const handleAddClick = useCallback((type) => {
    setNewPlaceCoords(tempMarkerCoords);
    if (type === 'church') setShowAddModal(true);
    else setShowAddEventModal(true);
    setTempMarkerCoords(null);
  }, [tempMarkerCoords]);

  const handleModalClose = useCallback(() => {
    setShowAddModal(false);
    setShowAddEventModal(false);
    setNewPlaceCoords(null);
  }, []);

  const handleManageSchedule = useCallback((id, type, name) => {
    setManagingPlace({ id, type, name });
    setShowEventManager(true);
  }, []);

  const handleManageImages = useCallback((item, type) => {
    setImageUploadItem(item);
    setImageUploadType(type);
    setShowImageUpload(true);
  }, []);

  const handleEditLocation = useCallback((church) => {
    // Close any open popups first, then open editor
    if (mapRef.current) {
      mapRef.current.closePopup();
    }
    // Use setTimeout to ensure popup is closed before opening modal
    setTimeout(() => {
      setLocationEditItem(church);
      setShowLocationEditor(true);
    }, 100);
  }, []);

  const handleSaveLocation = useCallback(async (churchId, newLocation) => {
    await churchesAPI.update(churchId, { location: newLocation });
    onPlacesUpdate?.();
  }, [onPlacesUpdate]);

  const loadEventAttendance = useCallback(async (eventId, eventDate, forceReload = false) => {
    const dateStr = eventDate.split('T')[0];
    const key = `${eventId}-${dateStr}`;
    if (!forceReload && eventAttendance[key]) return;

    try {
      const response = await attendanceAPI.getCount('event', eventId, dateStr);
      setEventAttendance(prev => ({ ...prev, [key]: response.data }));
      if (response.data.isAttending) {
        setAttendingEvents(prev => ({ ...prev, [key]: response.data.attendanceId }));
      } else {
        setAttendingEvents(prev => { const s = { ...prev }; delete s[key]; return s; });
      }
    } catch (error) {
      console.error('Error loading event attendance:', error);
    }
  }, [eventAttendance]);

  const handleRegisterForEvent = useCallback(async (eventId, eventDate) => {
    const dateStr = eventDate.split('T')[0];
    const key = `${eventId}-${dateStr}`;
    try {
      const response = await attendanceAPI.register('event', eventId, dateStr);
      setAttendingEvents(prev => ({ ...prev, [key]: response.data._id }));
      setEventAttendance(prev => ({
        ...prev, [key]: { ...prev[key], count: (prev[key]?.count || 0) + 1, isAttending: true, attendanceId: response.data._id }
      }));
    } catch (error) {
      console.error('Error registering for event:', error);
      await loadEventAttendance(eventId, eventDate, true);
    }
  }, [loadEventAttendance]);

  const handleCancelEventAttendance = useCallback(async (eventId, eventDate) => {
    const dateStr = eventDate.split('T')[0];
    const key = `${eventId}-${dateStr}`;
    const attendanceId = attendingEvents[key];
    if (!attendanceId) return;

    try {
      await attendanceAPI.cancel(attendanceId);
      setAttendingEvents(prev => { const s = { ...prev }; delete s[key]; return s; });
      setEventAttendance(prev => ({
        ...prev, [key]: { ...prev[key], count: Math.max(0, (prev[key]?.count || 1) - 1), isAttending: false, attendanceId: null }
      }));
    } catch (error) {
      console.error('Error cancelling attendance:', error);
      await loadEventAttendance(eventId, eventDate, true);
    }
  }, [attendingEvents, loadEventAttendance]);

  // Custom cluster icon
  const createClusterCustomIcon = useCallback((cluster) => {
    const count = cluster.getChildCount();
    let size = 'small';
    if (count >= 100) size = 'large';
    else if (count >= 10) size = 'medium';

    const sizes = { small: 36, medium: 44, large: 52 };
    const px = sizes[size];

    return L.divIcon({
      html: `<div style="
        width: ${px}px;
        height: ${px}px;
        background: linear-gradient(135deg, #8b4231 0%, #5f2d27 100%);
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: ${size === 'large' ? 16 : size === 'medium' ? 14 : 12}px;
      ">${count}</div>`,
      className: 'custom-cluster-icon',
      iconSize: L.point(px, px, true)
    });
  }, []);

  return (
    <>
      {showLocationEditor && locationEditItem && (
        <LocationEditor
          item={locationEditItem}
          itemType="church"
          onClose={() => {
            setShowLocationEditor(false);
            setLocationEditItem(null);
          }}
          onSave={handleSaveLocation}
        />
      )}

      <div className="w-full h-full">
        {showAddModal && newPlaceCoords && (
          <AddPlaceModal lat={newPlaceCoords.lat} lng={newPlaceCoords.lng} onClose={handleModalClose} onSuccess={onPlacesUpdate} />
        )}
        {showAddEventModal && newPlaceCoords && (
          <AddEventModal lat={newPlaceCoords.lat} lng={newPlaceCoords.lng} onClose={handleModalClose} onSuccess={onPlacesUpdate} />
        )}

      <MapContainer ref={mapRef} center={centerPosition} zoom={7} style={{ height: '100%', width: '100%' }} className="z-0">
        <MapClickHandler onMapClick={handleMapClick} isAdmin={isAdmin} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {tempMarkerCoords && (
          <TemporaryMarker
            position={tempMarkerCoords}
            onAddChurch={() => handleAddClick('church')}
            onAddEvent={() => handleAddClick('event')}
            onCancel={() => setTempMarkerCoords(null)}
            t={t}
          />
        )}

        {/* Church markers with clustering */}
        <MarkerClusterGroup
          chunkedLoading
          iconCreateFunction={createClusterCustomIcon}
          maxClusterRadius={60}
          spiderfyOnMaxZoom={true}
          spiderfyDistanceMultiplier={1.5}
          showCoverageOnHover={false}
          disableClusteringAtZoom={18}
          zoomToBoundsOnClick={true}
          animate={false}
          singleMarkerMode={false}
        >
          {churches.map((church) => (
            <ChurchMarker
              key={church._id}
              church={church}
              onLoadLiturgies={loadChurchLiturgies}
              churchLiturgies={churchLiturgies}
              isAdmin={isAdmin}
              onManageSchedule={handleManageSchedule}
              onManageImages={handleManageImages}
              onEditLocation={handleEditLocation}
              onNavigate={navigate}
              t={t}
              i18n={i18n}
            />
          ))}
        </MarkerClusterGroup>

        {/* Event markers (separate, no clustering since they're fewer) */}
        {events.map((event) => (
          <EventMarker
            key={event._id}
            event={event}
            isAdmin={isAdmin}
            user={user}
            onNavigate={navigate}
            onManageImages={handleManageImages}
            onLoadAttendance={loadEventAttendance}
            eventAttendance={eventAttendance}
            attendingEvents={attendingEvents}
            onRegister={handleRegisterForEvent}
            onCancel={handleCancelEventAttendance}
            t={t}
            i18n={i18n}
          />
        ))}
      </MapContainer>

      {showEventManager && managingPlace && (
        <PopupEventManager
          placeId={managingPlace.id}
          placeType={managingPlace.type}
          placeName={managingPlace.name}
          onClose={() => { setShowEventManager(false); setManagingPlace(null); }}
          onEventsUpdated={() => {
            if (managingPlace.type === 'church') {
              setChurchLiturgies(prev => ({ ...prev, [managingPlace.id]: null }));
              loadChurchLiturgies(managingPlace.id);
            }
          }}
        />
      )}

      {showImageUpload && imageUploadItem && (
        <ImageUploadModal
          item={imageUploadItem}
          itemType={imageUploadType}
          onClose={() => { setShowImageUpload(false); setImageUploadItem(null); }}
          onSuccess={() => { setShowImageUpload(false); setImageUploadItem(null); onPlacesUpdate?.(); }}
        />
      )}
      </div>
    </>
  );
};

export default ChurchMap;
