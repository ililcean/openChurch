import React, { useState, useMemo } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { bg, enUS } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import EventDetailModal from './EventDetailModal';
import { Users } from 'lucide-react';

const EventCalendar = ({ events }) => {
  const { i18n } = useTranslation();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState('month');

  // Setup localizer with current language
  const locales = {
    'bg': bg,
    'en': enUS
  };

  const locale = i18n.language === 'bg' ? 'bg' : 'en';

  const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales
  });

  // Custom event style
  const eventStyleGetter = (event) => {
    const isChurch = event.placeType === 'church';
    const backgroundColor = isChurch ? '#722F37' : '#CD7F32';
    const borderColor = isChurch ? '#5A252C' : '#A66429';

    return {
      style: {
        backgroundColor,
        borderColor,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderRadius: '4px',
        color: 'white',
        padding: '2px 5px',
        fontSize: '0.85rem',
        fontWeight: '500'
      }
    };
  };

  // Custom event component
  const EventComponent = ({ event }) => {
    return (
      <div className="flex items-center justify-between px-1">
        <span className="truncate">{event.title}</span>
        {event.attendanceCount > 0 && (
          <div className="flex items-center ml-1">
            <Users className="w-3 h-3 mr-0.5" />
            <span className="text-xs">{event.attendanceCount}</span>
          </div>
        )}
      </div>
    );
  };

  // Custom messages for different languages
  const messages = useMemo(() => {
    if (i18n.language === 'bg') {
      return {
        date: 'Дата',
        time: 'Време',
        event: 'Събитие',
        allDay: 'Цял ден',
        week: 'Седмица',
        work_week: 'Работна седмица',
        day: 'Ден',
        month: 'Месец',
        previous: 'Предишен',
        next: 'Следващ',
        yesterday: 'Вчера',
        tomorrow: 'Утре',
        today: 'Днес',
        agenda: 'Програма',
        noEventsInRange: 'Няма събития в този период.',
        showMore: (total) => `+${total} още`
      };
    }
    return {
      showMore: (total) => `+${total} more`
    };
  }, [i18n.language]);

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-4" style={{ height: '700px' }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          culture={locale}
          messages={messages}
          eventPropGetter={eventStyleGetter}
          components={{
            event: EventComponent
          }}
          onSelectEvent={(event) => setSelectedEvent(event)}
          onNavigate={(newDate) => {
            console.log('Calendar navigate to:', newDate);
            setDate(newDate);
          }}
          onView={(newView) => {
            console.log('Calendar view changed to:', newView);
            setView(newView);
          }}
          date={date}
          view={view}
          views={['month', 'week', 'day']}
        />
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      {/* Custom CSS for calendar styling */}
      <style>{`
        .rbc-calendar {
          font-family: inherit;
        }

        .rbc-header {
          padding: 12px 5px;
          font-weight: 600;
          color: #374151;
          border-bottom: 2px solid #E5E7EB;
        }

        .rbc-today {
          background-color: #FEF3C7;
        }

        .rbc-off-range-bg {
          background-color: #F9FAFB;
        }

        .rbc-event {
          padding: 2px 5px;
          border-radius: 4px;
        }

        .rbc-event:hover {
          opacity: 0.85;
          cursor: pointer;
        }

        .rbc-event-label {
          font-size: 0.75rem;
        }

        .rbc-toolbar {
          margin-bottom: 16px;
        }

        .rbc-toolbar button {
          padding: 8px 16px;
          border-radius: 6px;
          font-weight: 500;
          transition: all 0.2s;
          cursor: pointer;
          border: 1px solid #D1D5DB;
          background-color: white;
          color: #374151;
        }

        .rbc-toolbar button:hover {
          background-color: #F3F4F6;
          border-color: #9CA3AF;
        }

        .rbc-toolbar button:active {
          background-color: #E5E7EB;
        }

        .rbc-toolbar button.rbc-active {
          background-color: #722F37;
          color: white;
          border-color: #722F37;
        }

        .rbc-toolbar button.rbc-active:hover {
          background-color: #5A252C;
          border-color: #5A252C;
        }

        .rbc-btn-group button {
          margin: 0 2px;
        }

        .rbc-toolbar button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </>
  );
};

export default EventCalendar;
