import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { liturgiesAPI, churchesAPI } from '../../services/api';
import { showToast } from '../Toast';
import EventForm from './EventForm';
import PresetSelector from './PresetSelector';

const LiturgyManager = () => {
  const { t } = useTranslation();

  const [churches, setChurches] = useState([]);
  const [selectedChurch, setSelectedChurch] = useState('');
  const [liturgies, setLiturgies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showPresetSelector, setShowPresetSelector] = useState(false);
  const [editingLiturgy, setEditingLiturgy] = useState(null);

  useEffect(() => {
    loadChurches();
  }, []);

  useEffect(() => {
    if (selectedChurch) {
      loadLiturgies();
    } else {
      setLiturgies([]);
    }
  }, [selectedChurch]);

  const loadChurches = async () => {
    try {
      const response = await churchesAPI.getAll({ limit: 10000 });
      setChurches(response.data.churches || []);
    } catch (error) {
      console.error('Failed to load churches:', error);
      showToast(t('liturgy.loadChurchesError', 'Failed to load churches'), 'error');
    }
  };

  const loadLiturgies = async () => {
    try {
      setLoading(true);
      const response = await liturgiesAPI.getByChurch(selectedChurch);
      setLiturgies(response.data.liturgies || []);
    } catch (error) {
      console.error('Failed to load liturgies:', error);
      showToast(t('liturgy.loadError', 'Failed to load liturgies'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLiturgy = async (eventData) => {
    try {
      await liturgiesAPI.create({
        churchId: selectedChurch,
        ...eventData
      });
      showToast(t('liturgy.created', 'Liturgy created successfully'), 'success');
      setShowEventForm(false);
      setEditingLiturgy(null);
      loadLiturgies();
    } catch (error) {
      console.error('Failed to create liturgy:', error);
      showToast(error.response?.data?.error || t('liturgy.createError', 'Failed to create liturgy'), 'error');
    }
  };

  const handleUpdateLiturgy = async (eventData) => {
    try {
      await liturgiesAPI.update(editingLiturgy._id, eventData);
      showToast(t('liturgy.updated', 'Liturgy updated successfully'), 'success');
      setShowEventForm(false);
      setEditingLiturgy(null);
      loadLiturgies();
    } catch (error) {
      console.error('Failed to update liturgy:', error);
      showToast(error.response?.data?.error || t('liturgy.updateError', 'Failed to update liturgy'), 'error');
    }
  };

  const handleDeleteLiturgy = async (id) => {
    if (!window.confirm(t('liturgy.confirmDelete', 'Are you sure you want to delete this liturgy?'))) {
      return;
    }

    try {
      await liturgiesAPI.delete(id);
      showToast(t('liturgy.deleted', 'Liturgy deleted successfully'), 'success');
      loadLiturgies();
    } catch (error) {
      console.error('Failed to delete liturgy:', error);
      showToast(error.response?.data?.error || t('liturgy.deleteError', 'Failed to delete liturgy'), 'error');
    }
  };

  const handleEditClick = (liturgy) => {
    setEditingLiturgy(liturgy);
    setShowEventForm(true);
  };

  const getEventTypeLabel = (liturgy) => {
    if (liturgy.type === 'weekly') {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return `${t('event.weekly', 'Weekly')} - ${days[liturgy.dayOfWeek]} ${liturgy.time}`;
    }
    if (liturgy.type === 'special') {
      return `${t('event.special', 'Special')} - ${new Date(liturgy.specialDate).toLocaleDateString()}`;
    }
    if (liturgy.type === 'recurring') {
      return `${t('event.recurring', 'Recurring')} - ${liturgy.recurringPattern} ${liturgy.time}`;
    }
    return liturgy.type;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">
          {t('liturgy.title', 'Liturgy Management')}
        </h2>
      </div>

      {/* Church Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('liturgy.selectChurch', 'Select Church')}
        </label>
        <select
          value={selectedChurch}
          onChange={(e) => setSelectedChurch(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
        >
          <option value="">{t('liturgy.chooseChurch', 'Choose a church...')}</option>
          {churches.map(church => (
            <option key={church._id} value={church._id}>
              {church.name.bg} - {church.address?.city}
            </option>
          ))}
        </select>
      </div>

      {/* Action Buttons */}
      {selectedChurch && (
        <div className="flex space-x-3">
          <button
            onClick={() => setShowPresetSelector(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {t('preset.apply', 'Apply Preset')}
          </button>
          <button
            onClick={() => {
              setEditingLiturgy(null);
              setShowEventForm(true);
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            {t('liturgy.addCustom', 'Add Custom Liturgy')}
          </button>
        </div>
      )}

      {/* Liturgies List */}
      {selectedChurch && (
        <div>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-burgundy"></div>
            </div>
          ) : liturgies.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              {t('liturgy.noLiturgies', 'No liturgies found. Add one or apply a preset.')}
            </p>
          ) : (
            <div className="space-y-3">
              {liturgies.map(liturgy => (
                <div
                  key={liturgy._id}
                  className="border border-burgundy rounded-lg p-4 bg-white"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-800">
                        {liturgy.liturgyType?.bg}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {getEventTypeLabel(liturgy)}
                      </p>
                      {liturgy.description?.bg && (
                        <p className="text-sm text-gray-700 mt-2">
                          {liturgy.description.bg}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditClick(liturgy)}
                        className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 border border-blue-600 rounded-md hover:bg-blue-50"
                      >
                        {t('common.edit', 'Edit')}
                      </button>
                      <button
                        onClick={() => handleDeleteLiturgy(liturgy._id)}
                        className="px-3 py-1 text-sm text-red-600 hover:text-red-800 border border-red-600 rounded-md hover:bg-red-50"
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
      )}

      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">
              {editingLiturgy
                ? t('liturgy.edit', 'Edit Liturgy')
                : t('liturgy.add', 'Add Liturgy')}
            </h3>
            <EventForm
              initialData={editingLiturgy ? {
                type: editingLiturgy.type,
                dayOfWeek: editingLiturgy.dayOfWeek,
                time: editingLiturgy.time,
                specialDate: editingLiturgy.specialDate,
                recurringPattern: editingLiturgy.recurringPattern,
                eventName: editingLiturgy.liturgyType,
                description: editingLiturgy.description
              } : null}
              placeType="church"
              onSubmit={editingLiturgy ? handleUpdateLiturgy : handleCreateLiturgy}
              onCancel={() => {
                setShowEventForm(false);
                setEditingLiturgy(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Preset Selector Modal */}
      {showPresetSelector && (
        <PresetSelector
          placeType="church"
          preselectedPlaceId={selectedChurch}
          onClose={() => setShowPresetSelector(false)}
          onApplied={loadLiturgies}
        />
      )}
    </div>
  );
};

export default LiturgyManager;
