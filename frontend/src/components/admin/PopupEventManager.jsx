import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { liturgiesAPI } from '../../services/api';
import { showToast } from '../Toast';
import EventForm from './EventForm';
import PresetSelector from './PresetSelector';
import { Plus, Settings, X, Edit2, Trash2 } from 'lucide-react';

const PopupEventManager = ({ placeId, placeType, placeName, onClose, onEventsUpdated }) => {
  const { t } = useTranslation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showPresetSelector, setShowPresetSelector] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  useEffect(() => {
    loadEvents();
  }, [placeId]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await liturgiesAPI.getByChurch(placeId);
      setEvents(response.data.liturgies);
    } catch (error) {
      console.error('Failed to load events:', error);
      showToast(t('event.loadError', 'Failed to load events'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (eventData) => {
    try {
      await liturgiesAPI.create({
        churchId: placeId,
        type: eventData.type,
        dayOfWeek: eventData.dayOfWeek,
        time: eventData.time,
        specialDate: eventData.specialDate,
        recurringPattern: eventData.recurringPattern,
        liturgyType: eventData.eventName,
        description: eventData.description
      });

      showToast(t('event.created', 'Event created successfully'), 'success');
      setShowEventForm(false);
      setEditingEvent(null);
      loadEvents();
      if (onEventsUpdated) onEventsUpdated();
    } catch (error) {
      console.error('Failed to create event:', error);
      showToast(error.response?.data?.error || t('event.createError', 'Failed to create event'), 'error');
    }
  };

  const handleUpdateEvent = async (eventData) => {
    try {
      await liturgiesAPI.update(editingEvent._id, {
        type: eventData.type,
        dayOfWeek: eventData.dayOfWeek,
        time: eventData.time,
        specialDate: eventData.specialDate,
        recurringPattern: eventData.recurringPattern,
        liturgyType: eventData.eventName,
        description: eventData.description
      });

      showToast(t('event.updated', 'Event updated successfully'), 'success');
      setShowEventForm(false);
      setEditingEvent(null);
      loadEvents();
      if (onEventsUpdated) onEventsUpdated();
    } catch (error) {
      console.error('Failed to update event:', error);
      showToast(error.response?.data?.error || t('event.updateError', 'Failed to update event'), 'error');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm(t('event.confirmDelete', 'Are you sure you want to delete this event?'))) {
      return;
    }

    try {
      await liturgiesAPI.delete(id);
      showToast(t('event.deleted', 'Event deleted successfully'), 'success');
      loadEvents();
      if (onEventsUpdated) onEventsUpdated();
    } catch (error) {
      console.error('Failed to delete event:', error);
      showToast(error.response?.data?.error || t('event.deleteError', 'Failed to delete event'), 'error');
    }
  };

  const handleEditClick = (event) => {
    setEditingEvent(event);
    setShowEventForm(true);
  };

  const getEventName = (event) => {
    return event.liturgyType?.bg || 'Liturgy';
  };

  const getEventTypeLabel = (event) => {
    if (event.type === 'weekly') {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return `${days[event.dayOfWeek]} ${event.time}`;
    }
    if (event.type === 'special') {
      return new Date(event.specialDate).toLocaleDateString();
    }
    if (event.type === 'recurring') {
      return `${event.recurringPattern} ${event.time}`;
    }
    return event.type;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[2000] p-2 sm:p-4">
      <div className="bg-white rounded-lg max-w-xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-burgundy-600 text-white p-4 flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold mb-1 truncate">
                {t('event.manage', 'Manage Schedule')}
              </h2>
              <p className="text-sm opacity-90 truncate">{placeName}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition ml-2 flex-shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="p-4 overflow-y-auto flex-1">
          {/* Action Buttons */}
          <div className="flex flex-col gap-2 mb-4">
            <button
              onClick={() => setShowPresetSelector(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg font-bold text-sm"
            >
              <Settings className="w-4 h-4" />
              <span>{t('preset.apply', 'Apply Preset Template')}</span>
            </button>
            <button
              onClick={() => {
                setEditingEvent(null);
                setShowEventForm(true);
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 flex items-center justify-center space-x-2 transition-all shadow-md hover:shadow-lg font-bold text-sm"
            >
              <Plus className="w-5 h-5" />
              <span>{t('event.addNew', 'Add New Event')}</span>
            </button>
          </div>

          {/* Events List */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-burgundy-600"></div>
            </div>
          ) : events.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {t('event.noEvents', 'No events scheduled. Add one or apply a preset.')}
            </p>
          ) : (
            <div className="space-y-3">
              {events.map(event => (
                <div
                  key={event._id}
                  className="border-2 border-burgundy-200 hover:border-burgundy-300 rounded-lg p-4 bg-white hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800">{getEventName(event)}</h3>
                      <p className="text-sm text-gray-600 mt-1">{getEventTypeLabel(event)}</p>
                      {event.description?.bg && (
                        <p className="text-sm text-gray-700 mt-2 italic">{event.description.bg}</p>
                      )}
                    </div>
                    <div className="flex space-x-2 ml-3">
                      <button
                        onClick={() => handleEditClick(event)}
                        className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition font-medium"
                      >
                        {t('common.edit', 'Edit')}
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event._id)}
                        className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition font-medium"
                      >
                        {t('common.delete', 'Delete')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-4 py-3 flex-shrink-0 flex justify-end border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition shadow-sm font-medium text-sm"
          >
            {t('common.close', 'Close')}
          </button>
        </div>
      </div>

      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[2100] p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl">
            <h3 className="text-xl font-bold mb-4">
              {editingEvent ? t('event.edit', 'Edit Event') : t('event.add', 'Add Event')}
            </h3>
            <EventForm
              initialData={editingEvent ? {
                type: editingEvent.type,
                dayOfWeek: editingEvent.dayOfWeek,
                time: editingEvent.time,
                specialDate: editingEvent.specialDate,
                recurringPattern: editingEvent.recurringPattern,
                eventName: editingEvent.liturgyType,
                description: editingEvent.description
              } : null}
              placeType={placeType}
              onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
              onCancel={() => {
                setShowEventForm(false);
                setEditingEvent(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Preset Selector Modal */}
      {showPresetSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[2100]">
          <div className="max-w-4xl w-full mx-4">
            <PresetSelector
              placeType={placeType}
              preselectedPlaceId={placeId}
              onClose={() => setShowPresetSelector(false)}
              onApplied={() => {
                loadEvents();
                if (onEventsUpdated) onEventsUpdated();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PopupEventManager;
