import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatEventDate, normalizeDate } from '../../utils/dateUtils';
import EventCard from './EventCard';
import EventDetailModal from './EventDetailModal';

const EventList = ({ events }) => {
  const { t, i18n } = useTranslation();
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Filter out past events
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events.filter(event => {
    const eventDate = new Date(event.start);
    eventDate.setHours(0, 0, 0, 0);
    return eventDate >= today;
  });

  // Group events by date
  const groupEventsByDate = () => {
    const grouped = {};

    upcomingEvents.forEach(event => {
      const dateKey = normalizeDate(event.start).toISOString().split('T')[0];
      if (!grouped[dateKey]) {
        grouped[dateKey] = {
          date: new Date(dateKey),
          events: []
        };
      }
      grouped[dateKey].events.push(event);
    });

    // Sort by date
    return Object.values(grouped).sort((a, b) => a.date - b.date);
  };

  const groupedEvents = groupEventsByDate();

  if (upcomingEvents.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="bg-white rounded-xl shadow-lg p-12 max-w-md mx-auto">
          <h3 className="text-2xl font-bold text-gray-800 mb-3">
            {t('calendar.noEvents', 'No events found')}
          </h3>
          <p className="text-gray-600">
            {t('calendar.noEventsDesc', 'Select a church to view their calendar')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groupedEvents.map(({ date, events: dayEvents }) => (
        <div key={date.toISOString()}>
          {/* Date Header */}
          <div className="sticky top-0 bg-gray-100 px-4 py-2 rounded-lg mb-3 z-10">
            <h3 className="font-bold text-gray-800">
              {formatEventDate(date, i18n.language)}
            </h3>
            <p className="text-sm text-gray-600">
              {dayEvents.length} {dayEvents.length === 1 ? t('calendar.event', 'event') : t('calendar.events', 'events')}
            </p>
          </div>

          {/* Events for this date */}
          <div className="space-y-3">
            {dayEvents.map((event, idx) => (
              <EventCard
                key={event.id || idx}
                event={event}
                onClick={() => setSelectedEvent(event)}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
};

export default EventList;
