import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Calendar, List } from 'lucide-react';
import { useMyCalendar } from '../hooks/useMyCalendar';
import { useCalendar } from '../hooks/useCalendar';
import { useAuth } from '../context/AuthContext';
import { AttendanceProvider, useAttendanceManager } from '../context/AttendanceManager';
import EventCalendar from '../components/calendar/EventCalendar';
import EventList from '../components/calendar/EventList';

const CalendarPageContent = () => {
  const { t, i18n } = useTranslation();
  const { loadBatchAttendance } = useAttendanceManager();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState('list'); // 'grid' or 'list'

  // Get place parameters from URL
  const placeId = searchParams.get('placeId');
  const placeType = searchParams.get('placeType');

  // Use appropriate hook based on whether we have place parameters
  const placeCalendar = useCalendar(placeId, placeType);
  const myCalendar = useMyCalendar();

  // Choose which calendar to display
  const { events, loading, error, refresh } = placeId && placeType ? placeCalendar : myCalendar;

  // Load attendance for all events when events change
  useEffect(() => {
    if (events && events.length > 0) {
      loadBatchAttendance(events);
    }
  }, [events, loadBatchAttendance]);

  // Determine title and description based on mode
  const isMyEvents = !placeId && !placeType;
  const title = isMyEvents
    ? t('calendar.myEvents', 'My Events')
    : t('calendar.placeEvents', 'Events Calendar');
  const description = isMyEvents
    ? t('calendar.myEventsDesc', 'Events you have registered for')
    : t('calendar.placeEventsDesc', 'All scheduled events for this location');

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-burgundy-50 to-gold-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {title}
                </h1>
                <p className="text-gray-600">
                  {description}
                </p>
              </div>

              {/* View Toggle */}
              <div className="flex items-center space-x-3">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`px-4 py-2 rounded-md flex items-center space-x-2 transition ${
                      viewMode === 'list'
                        ? 'bg-white text-gray-900 shadow'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <List className="w-4 h-4" />
                    <span>{t('calendar.listView', 'List')}</span>
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-4 py-2 rounded-md flex items-center space-x-2 transition ${
                      viewMode === 'grid'
                        ? 'bg-white text-gray-900 shadow'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{t('calendar.gridView', 'Grid')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Content */}
        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-burgundy-600"></div>
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={refresh}
              className="mt-4 px-6 py-2 bg-burgundy-600 text-white rounded-md hover:bg-burgundy-700"
            >
              {t('common.retry', 'Retry')}
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              {t('calendar.noEvents', 'No events found')}
            </h3>
            <p className="text-gray-600 mb-6">
              {isMyEvents
                ? t('calendar.noMyEvents', 'You haven\'t registered for any upcoming events yet.')
                : t('calendar.noPlaceEvents', 'No events scheduled for this location.')
              }
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <EventCalendar events={events} />
        ) : (
          <EventList events={events} />
        )}
      </div>
    </div>
  );
};

const CalendarPage = () => {
  return (
    <AttendanceProvider>
      <CalendarPageContent />
    </AttendanceProvider>
  );
};

export default CalendarPage;
