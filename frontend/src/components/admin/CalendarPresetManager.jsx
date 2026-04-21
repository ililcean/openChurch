import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { calendarPresetsAPI } from '../../services/api';
import { showToast } from '../Toast';
import EventForm from './EventForm';
import { Calendar } from 'lucide-react';

const CalendarPresetManager = () => {
  const { t } = useTranslation();

  const [presets, setPresets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPreset, setEditingPreset] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const [newPreset, setNewPreset] = useState({
    name: { bg: '', en: '' },
    placeType: 'church',
    denomination: '',
    description: { bg: '', en: '' },
    events: []
  });

  const [newEvent, setNewEvent] = useState(null);
  const [editingEventIndex, setEditingEventIndex] = useState(null);

  useEffect(() => {
    loadPresets();
  }, [filterType]);

  const loadPresets = async () => {
    try {
      setLoading(true);
      const response = filterType === 'all'
        ? await calendarPresetsAPI.getAll()
        : await calendarPresetsAPI.getByType(filterType);
      setPresets(response.data.presets || []);
    } catch (error) {
      console.error('Failed to load presets:', error);
      showToast(t('preset.loadError', 'Failed to load presets'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePreset = async () => {
    if (!newPreset.name.bg.trim()) {
      showToast(t('preset.nameRequired', 'Preset name is required'), 'error');
      return;
    }

    if (!newPreset.denomination.trim()) {
      showToast(t('preset.denominationRequired', 'Denomination is required'), 'error');
      return;
    }

    if (newPreset.events.length === 0) {
      showToast(t('preset.eventsRequired', 'At least one event is required'), 'error');
      return;
    }

    try {
      await calendarPresetsAPI.create(newPreset);
      showToast(t('preset.created', 'Preset created successfully'), 'success');
      setShowCreateForm(false);
      setNewPreset({
        name: { bg: '', en: '' },
        placeType: 'church',
        denomination: '',
        description: { bg: '', en: '' },
        events: []
      });
      loadPresets();
    } catch (error) {
      console.error('Failed to create preset:', error);
      showToast(error.response?.data?.error || t('preset.createError', 'Failed to create preset'), 'error');
    }
  };

  const handleDeletePreset = async (id) => {
    if (!window.confirm(t('preset.confirmDelete', 'Are you sure you want to delete this preset?'))) {
      return;
    }

    try {
      await calendarPresetsAPI.delete(id);
      showToast(t('preset.deleted', 'Preset deleted successfully'), 'success');
      loadPresets();
    } catch (error) {
      console.error('Failed to delete preset:', error);
      showToast(error.response?.data?.error || t('preset.deleteError', 'Failed to delete preset'), 'error');
    }
  };

  const handleAddEvent = (eventData) => {
    if (editingEventIndex !== null) {
      // Update existing event
      const updatedEvents = [...newPreset.events];
      updatedEvents[editingEventIndex] = eventData;
      setNewPreset(prev => ({ ...prev, events: updatedEvents }));
      setEditingEventIndex(null);
    } else {
      // Add new event
      setNewPreset(prev => ({
        ...prev,
        events: [...prev.events, eventData]
      }));
    }
    setNewEvent(null);
  };

  const handleRemoveEvent = (index) => {
    setNewPreset(prev => ({
      ...prev,
      events: prev.events.filter((_, i) => i !== index)
    }));
  };

  const handleEditEvent = (index) => {
    setEditingEventIndex(index);
    setNewEvent(newPreset.events[index]);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-burgundy"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-burgundy-50 to-bronze-50 p-6 rounded-xl border-2 border-burgundy-200">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {t('preset.title', 'Calendar Presets')}
          </h2>
          <p className="text-gray-600 text-sm">
            Create reusable event schedules for churches
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-6 py-3 bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white rounded-xl hover:from-burgundy-700 hover:to-burgundy-800 transition-all shadow-lg hover:shadow-xl font-bold text-lg flex items-center space-x-2 transform hover:scale-105"
        >
          <span className="text-2xl">+</span>
          <span>{t('preset.create', 'Create New Template')}</span>
        </button>
      </div>

      {/* Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('preset.filterByType', 'Filter by Type')}
        </label>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
        >
          <option value="all">{t('preset.all', 'All')}</option>
          <option value="church">{t('preset.churches', 'Churches')}</option>
        </select>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">
              {t('preset.createNew', 'Create New Preset')}
            </h3>

            {/* Preset Basic Info */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('preset.name', 'Preset Name')}
                </label>
                <input
                  type="text"
                  value={newPreset.name.bg}
                  onChange={(e) => setNewPreset(prev => ({
                    ...prev,
                    name: { ...prev.name, bg: e.target.value }
                  }))}
                  placeholder="Стандартно православно разписание"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('preset.willAutoTranslate', 'Will be automatically translated to English via API')}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('preset.placeType', 'Place Type')}
                </label>
                <select
                  value={newPreset.placeType}
                  onChange={(e) => setNewPreset(prev => ({ ...prev, placeType: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
                >
                  <option value="church">{t('preset.church', 'Church')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('preset.denomination', 'Denomination')}
                </label>
                <input
                  type="text"
                  value={newPreset.denomination}
                  onChange={(e) => setNewPreset(prev => ({ ...prev, denomination: e.target.value }))}
                  placeholder="Eastern Orthodox"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('preset.description', 'Description')} - {t('event.optional', 'optional')}
                </label>
                <textarea
                  value={newPreset.description.bg}
                  onChange={(e) => setNewPreset(prev => ({
                    ...prev,
                    description: { ...prev.description, bg: e.target.value }
                  }))}
                  rows={2}
                  maxLength={1000}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
                  placeholder="Opcional: Добавете описание на шаблона"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('preset.willAutoTranslate', 'Will be automatically translated to English via API')}
                </p>
              </div>
            </div>

            {/* Events List */}
            <div className="mb-6 border-2 border-dashed border-gray-300 rounded-xl p-5 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-gray-900 text-lg flex items-center space-x-2">
                  <span>{t('preset.events', 'Events')}</span>
                  <span className="bg-burgundy-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                    {newPreset.events.length}
                  </span>
                </h4>
                <button
                  type="button"
                  onClick={() => setNewEvent({})}
                  className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg text-base font-bold hover:from-green-700 hover:to-green-800 shadow-md hover:shadow-lg transform hover:scale-105 transition-all flex items-center space-x-2"
                >
                  <span className="text-xl">+</span>
                  <span>{t('preset.addEvent', 'Add Event to Template')}</span>
                </button>
              </div>

              {newPreset.events.length === 0 ? (
                <div className="text-center py-8">
                  <div className="inline-block p-4 bg-yellow-50 rounded-full mb-3">
                    <Calendar className="w-12 h-12 text-yellow-600" />
                  </div>
                  <p className="text-gray-600 font-medium mb-2">
                    {t('preset.noEvents', 'No events added yet')}
                  </p>
                  <p className="text-gray-500 text-sm">
                    Click "Add Event to Template" above to start building your schedule
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {newPreset.events.map((event, index) => (
                    <div key={index} className="border border-gray-300 rounded-md p-3 bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{event.eventName?.bg}</p>
                          <p className="text-sm text-gray-600">
                            {event.type === 'weekly' && `${t('event.weekly', 'Weekly')} - ${dayNames.find(d => d.value === event.dayOfWeek)?.label} ${event.time}`}
                            {event.type === 'special' && `${t('event.special', 'Special')} - ${event.specialDate} ${event.time}`}
                            {event.type === 'recurring' && `${t('event.recurring', 'Recurring')} - ${event.recurringPattern} ${event.time}`}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={() => handleEditEvent(index)}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            {t('common.edit', 'Edit')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveEvent(index)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            {t('common.remove', 'Remove')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Event Form Modal */}
            {newEvent && (
              <div className="border-t pt-4 mb-4">
                <h4 className="font-semibold mb-3">
                  {editingEventIndex !== null ? t('preset.editEvent', 'Edit Event') : t('preset.addEvent', 'Add Event')}
                </h4>
                <EventForm
                  initialData={newEvent}
                  placeType={newPreset.placeType}
                  onSubmit={handleAddEvent}
                  onCancel={() => {
                    setNewEvent(null);
                    setEditingEventIndex(null);
                  }}
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 border-t pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setNewPreset({
                    name: { bg: '', en: '' },
                    placeType: 'church',
                    denomination: '',
                    description: { bg: '', en: '' },
                    events: []
                  });
                  setNewEvent(null);
                  setEditingEventIndex(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={handleCreatePreset}
                disabled={newPreset.events.length === 0}
                className="px-4 py-2 bg-burgundy text-white rounded-md hover:bg-burgundy-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {t('preset.save', 'Save Preset')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Presets List */}
      <div className="grid gap-4">
        {presets.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            {t('preset.noPresets', 'No presets found. Create your first preset template!')}
          </p>
        ) : (
          presets.map(preset => (
            <div
              key={preset._id}
              className={`border rounded-lg p-4 ${
                preset.placeType === 'church' ? 'border-burgundy' : 'border-bronze'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    {preset.name.bg} / {preset.name.en}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {preset.denomination} • {preset.events.length} {t('preset.events', 'events')}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleDeletePreset(preset._id)}
                    className="px-3 py-1 text-sm text-red-600 hover:text-red-800 border border-red-600 rounded-md hover:bg-red-50"
                  >
                    {t('common.delete', 'Delete')}
                  </button>
                </div>
              </div>

              {preset.description?.bg && (
                <p className="text-sm text-gray-700 mb-3">{preset.description.bg}</p>
              )}

              {/* Events Preview */}
              <div className="mt-3 space-y-1">
                <p className="text-xs font-medium text-gray-600 uppercase">
                  {t('preset.eventsIncluded', 'Events Included')}:
                </p>
                {preset.events.map((event, idx) => (
                  <p key={idx} className="text-sm text-gray-700">
                    • {event.eventName?.bg} ({event.type})
                  </p>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Day names for display (defined at module level)
const dayNames = [
  { value: 0, label: 'Sunday / Неделя' },
  { value: 1, label: 'Monday / Понеделник' },
  { value: 2, label: 'Tuesday / Вторник' },
  { value: 3, label: 'Wednesday / Сряда' },
  { value: 4, label: 'Thursday / Четвъртък' },
  { value: 5, label: 'Friday / Петък' },
  { value: 6, label: 'Saturday / Събота' }
];

export default CalendarPresetManager;
