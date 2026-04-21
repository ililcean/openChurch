import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const EventForm = ({ onSubmit, onCancel, initialData = null, placeType = 'church' }) => {
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    type: 'weekly',
    dayOfWeek: 0,
    time: '09:00',
    specialDate: '',
    recurringPattern: 'first-sunday',
    eventName: { bg: '', en: '' },
    description: { bg: '', en: '' }
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        type: initialData.type || 'weekly',
        dayOfWeek: initialData.dayOfWeek !== undefined ? initialData.dayOfWeek : 0,
        time: initialData.time || '09:00',
        specialDate: initialData.specialDate || '',
        recurringPattern: initialData.recurringPattern || 'first-sunday',
        eventName: initialData.eventName || { bg: '', en: '' },
        description: initialData.description || { bg: '', en: '' }
      });
    }
  }, [initialData]);

  const dayNames = [
    { value: 0, label: t('days.sunday', 'Sunday / Неделя') },
    { value: 1, label: t('days.monday', 'Monday / Понеделник') },
    { value: 2, label: t('days.tuesday', 'Tuesday / Вторник') },
    { value: 3, label: t('days.wednesday', 'Wednesday / Сряда') },
    { value: 4, label: t('days.thursday', 'Thursday / Четвъртък') },
    { value: 5, label: t('days.friday', 'Friday / Петък') },
    { value: 6, label: t('days.saturday', 'Saturday / Събота') }
  ];

  const recurringPatterns = [
    { value: 'first-sunday', label: t('recurring.firstSunday', 'First Sunday') },
    { value: 'first-monday', label: t('recurring.firstMonday', 'First Monday') },
    { value: 'first-tuesday', label: t('recurring.firstTuesday', 'First Tuesday') },
    { value: 'first-wednesday', label: t('recurring.firstWednesday', 'First Wednesday') },
    { value: 'first-thursday', label: t('recurring.firstThursday', 'First Thursday') },
    { value: 'first-friday', label: t('recurring.firstFriday', 'First Friday') },
    { value: 'first-saturday', label: t('recurring.firstSaturday', 'First Saturday') },
    { value: 'last-sunday', label: t('recurring.lastSunday', 'Last Sunday') },
    { value: 'last-monday', label: t('recurring.lastMonday', 'Last Monday') },
    { value: 'last-tuesday', label: t('recurring.lastTuesday', 'Last Tuesday') },
    { value: 'last-wednesday', label: t('recurring.lastWednesday', 'Last Wednesday') },
    { value: 'last-thursday', label: t('recurring.lastThursday', 'Last Thursday') },
    { value: 'last-friday', label: t('recurring.lastFriday', 'Last Friday') },
    { value: 'last-saturday', label: t('recurring.lastSaturday', 'Last Saturday') }
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.eventName.bg.trim()) {
      newErrors.eventName = t('event.nameRequired', 'Event name is required');
    }

    if (formData.type === 'weekly' && formData.dayOfWeek === undefined) {
      newErrors.dayOfWeek = t('event.dayRequired', 'Day of week is required');
    }

    if (formData.type === 'weekly' && !formData.time) {
      newErrors.time = t('event.timeRequired', 'Time is required');
    }

    if (formData.type === 'special' && !formData.specialDate) {
      newErrors.specialDate = t('event.dateRequired', 'Date is required');
    }

    if (formData.type === 'recurring' && !formData.recurringPattern) {
      newErrors.recurringPattern = t('event.patternRequired', 'Pattern is required');
    }

    if (formData.type === 'recurring' && !formData.time) {
      newErrors.time = t('event.timeRequired', 'Time is required');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Auto-generate English name if not provided
    const submitData = {
      ...formData,
      eventName: {
        bg: formData.eventName.bg,
        en: formData.eventName.en || formData.eventName.bg
      }
    };

    onSubmit(submitData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBilingualChange = (field, lang, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [lang]: value
      }
    }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Event Type Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('event.type', 'Event Type')}
        </label>
        <select
          value={formData.type}
          onChange={(e) => handleChange('type', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
        >
          <option value="weekly">{t('event.weekly', 'Weekly')}</option>
          <option value="special">{t('event.special', 'Special Date')}</option>
          <option value="recurring">{t('event.recurring', 'Monthly Recurring')}</option>
        </select>
      </div>

      {/* Conditional Fields Based on Type */}
      {formData.type === 'weekly' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('event.dayOfWeek', 'Day of Week')}
            </label>
            <select
              value={formData.dayOfWeek}
              onChange={(e) => handleChange('dayOfWeek', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
            >
              {dayNames.map(day => (
                <option key={day.value} value={day.value}>{day.label}</option>
              ))}
            </select>
            {errors.dayOfWeek && (
              <p className="text-red-500 text-sm mt-1">{errors.dayOfWeek}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('event.time', 'Time')}
            </label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => handleChange('time', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
            />
            {errors.time && (
              <p className="text-red-500 text-sm mt-1">{errors.time}</p>
            )}
          </div>
        </>
      )}

      {formData.type === 'special' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('event.date', 'Date')}
            </label>
            <input
              type="date"
              value={formData.specialDate}
              onChange={(e) => handleChange('specialDate', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
            />
            {errors.specialDate && (
              <p className="text-red-500 text-sm mt-1">{errors.specialDate}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('event.time', 'Time')} ({t('event.optional', 'optional')})
            </label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => handleChange('time', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
            />
          </div>
        </>
      )}

      {formData.type === 'recurring' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('event.pattern', 'Recurring Pattern')}
            </label>
            <select
              value={formData.recurringPattern}
              onChange={(e) => handleChange('recurringPattern', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
            >
              {recurringPatterns.map(pattern => (
                <option key={pattern.value} value={pattern.value}>{pattern.label}</option>
              ))}
            </select>
            {errors.recurringPattern && (
              <p className="text-red-500 text-sm mt-1">{errors.recurringPattern}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('event.time', 'Time')}
            </label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) => handleChange('time', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
            />
            {errors.time && (
              <p className="text-red-500 text-sm mt-1">{errors.time}</p>
            )}
          </div>
        </>
      )}

      {/* Event Name (Bulgarian only - auto-translates to English) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('event.name', 'Event Name')}
        </label>
        <input
          type="text"
          value={formData.eventName.bg}
          onChange={(e) => handleBilingualChange('eventName', 'bg', e.target.value)}
          placeholder={placeType === 'church' ? 'Божествена литургия' : 'Джума намаз'}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
        />
        <p className="text-xs text-gray-500 mt-1">
          {t('event.willAutoTranslate', 'Will be automatically translated to English via API')}
        </p>
        {errors.eventName && (
          <p className="text-red-500 text-sm mt-1">{errors.eventName}</p>
        )}
      </div>

      {/* Description (Bulgarian only - optional, auto-translates to English) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {t('event.description', 'Description')} - {t('event.optional', 'optional')}
        </label>
        <textarea
          value={formData.description.bg}
          onChange={(e) => handleBilingualChange('description', 'bg', e.target.value)}
          rows={3}
          maxLength={500}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-burgundy"
          placeholder="Opcional: Добавете описание на събитието"
        />
        <p className="text-xs text-gray-500 mt-1">
          {t('event.willAutoTranslate', 'Will be automatically translated to English via API')}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 border-2 border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-all"
        >
          {t('common.cancel', 'Cancel')}
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 bg-gradient-to-r from-burgundy-600 to-burgundy-700 text-white rounded-lg hover:from-burgundy-700 hover:to-burgundy-800 font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
        >
          {t('common.save', 'Save Event')}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
