import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { calendarPresetsAPI, churchesAPI } from '../../services/api';
import { showToast } from '../Toast';

const PresetSelector = ({ placeType, preselectedPlaceId = null, onClose, onApplied }) => {
  const { t } = useTranslation();

  const [presets, setPresets] = useState([]);
  const [places, setPlaces] = useState([]);
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(preselectedPlaceId || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    loadData();
  }, [placeType]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load presets for this place type
      const presetsResponse = await calendarPresetsAPI.getByType(placeType);
      setPresets(presetsResponse.data.presets || []);

      // Load churches
      const placesResponse = await churchesAPI.getAll({ limit: 10000 });
      setPlaces(placesResponse.data.churches || []);
    } catch (error) {
      console.error('Failed to load data:', error);
      showToast(t('preset.loadError', 'Failed to load presets'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!selectedPreset) {
      showToast(t('preset.selectPreset', 'Please select a preset'), 'error');
      return;
    }

    if (!selectedPlace) {
      showToast(t('preset.selectPlace', 'Please select a church'), 'error');
      return;
    }

    try {
      setApplying(true);
      await calendarPresetsAPI.applyToPlace(selectedPreset._id, selectedPlace, placeType);
      showToast(t('preset.applied', 'Preset applied successfully'), 'success');
      if (onApplied) {
        onApplied();
      }
      onClose();
    } catch (error) {
      console.error('Failed to apply preset:', error);
      showToast(error.response?.data?.error || t('preset.applyError', 'Failed to apply preset'), 'error');
    } finally {
      setApplying(false);
    }
  };

  const filteredPresets = presets.filter(preset =>
    preset.name.bg.toLowerCase().includes(searchTerm.toLowerCase()) ||
    preset.name.en.toLowerCase().includes(searchTerm.toLowerCase()) ||
    preset.denomination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-burgundy mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {t('preset.selectPreset', 'Select Preset Template')}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            &times;
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('preset.search', 'Search presets...')}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
          />
        </div>

        {/* Presets Grid */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {filteredPresets.length === 0 ? (
            <p className="col-span-2 text-gray-500 text-center py-8">
              {t('preset.noResults', 'No presets found')}
            </p>
          ) : (
            filteredPresets.map(preset => (
              <div
                key={preset._id}
                onClick={() => setSelectedPreset(preset)}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  selectedPreset?._id === preset._id
                    ? 'border-burgundy bg-burgundy bg-opacity-5'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <h3 className="font-bold text-gray-800 mb-1">
                  {preset.name.bg}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {preset.denomination}
                </p>
                {preset.description?.bg && (
                  <p className="text-sm text-gray-700 mb-3">
                    {preset.description.bg}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  {preset.events.length} {t('preset.events', 'events')}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Preview Selected Preset */}
        {selectedPreset && (
          <div className="border-t pt-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">
              {t('preset.preview', 'Events Preview')}
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {selectedPreset.events.map((event, idx) => (
                <div key={idx} className="bg-gray-50 rounded p-3">
                  <p className="font-medium text-gray-800">{event.eventName?.bg}</p>
                  <p className="text-sm text-gray-600">
                    {event.type === 'weekly' && `Every ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][event.dayOfWeek]} at ${event.time}`}
                    {event.type === 'special' && `Special event on ${event.specialDate}`}
                    {event.type === 'recurring' && `${event.recurringPattern} at ${event.time}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Place Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('preset.applyTo', 'Apply to Church')}
          </label>
          <select
            value={selectedPlace}
            onChange={(e) => setSelectedPlace(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
          >
            <option value="">{t('preset.selectPlace', 'Select a church...')}</option>
            {places.map(place => (
              <option key={place._id} value={place._id}>
                {place.name.bg} ({place.address?.city})
              </option>
            ))}
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            {t('common.cancel', 'Cancel')}
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!selectedPreset || !selectedPlace || applying}
            className="px-4 py-2 bg-burgundy text-white rounded-md hover:bg-burgundy-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {applying ? t('preset.applying', 'Applying...') : t('preset.apply', 'Apply Preset')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresetSelector;
