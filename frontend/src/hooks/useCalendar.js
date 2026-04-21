import { useState, useEffect, useCallback } from 'react';
import { liturgiesAPI, churchesAPI } from '../services/api';
import { getThreeMonthRange } from '../utils/dateUtils';

/**
 * Custom hook for managing calendar state and event loading
 * @param {String} placeId - Optional church ID to filter events
 * @param {String} placeType - 'church' (required if placeId is set)
 * @returns {Object} { events, loading, error, refresh, setDateRange, dateRange }
 */
export const useCalendar = (placeId = null, placeType = null) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState(getThreeMonthRange());

  /**
   * Load events from API
   */
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let allEvents = [];
      let placeData = null;

      console.log('=== useCalendar Debug Start ===');
      console.log('placeId:', placeId);
      console.log('placeType:', placeType);
      console.log('dateRange:', dateRange);

      if (placeId && placeType === 'church') {
        // Load events for specific church
        try {
          const response = await liturgiesAPI.getCalendar(placeId, dateRange.start, dateRange.end);
          allEvents = response.data.events || [];
          placeData = response.data.church;
          console.log('Loaded from calendar endpoint:', allEvents.length, 'events');
          console.log('Place data:', placeData);
        } catch (calendarError) {
          // Calendar endpoint doesn't exist yet, use basic method
          console.log('Calendar endpoint not available, using basic method');

          // First get the place data
          const placeResponse = await churchesAPI.getById(placeId);
          placeData = placeResponse.data;
          console.log('Place data:', placeData);

          // Then get events
          const response = await liturgiesAPI.getByChurch(placeId);
          console.log('API response:', response.data);
          const rawEvents = response.data.liturgies;
          console.log('Raw events from API:', rawEvents);
          console.log('Number of raw events:', rawEvents?.length || 0);
          allEvents = expandEventsClient(rawEvents, dateRange.start, dateRange.end);
          console.log('Expanded events:', allEvents);
          console.log('Number of expanded events:', allEvents?.length || 0);
        }
      } else {
        console.log('No placeId provided, returning empty events');
        allEvents = [];
      }

      console.log('All events before transformation:', allEvents);

      // Transform events for calendar display
      const transformedEvents = allEvents.map(event => {
        console.log('Raw event:', event);

        // Handle both backend-expanded events (with _doc) and client-expanded events (without _doc)
        const eventDoc = event._doc || event;
        const eventId = eventDoc._id || event._id;

        return {
          id: `${eventId}-${event.instanceDate}`,
          eventId: eventId,
          title: eventDoc.liturgyType?.bg || eventDoc.liturgyType || 'Liturgy',
          start: new Date(event.instanceDate || new Date()),
          end: new Date(event.instanceDate || new Date()),
          time: event.displayTime || eventDoc.time,
          description: eventDoc.description,
          type: eventDoc.type,
          placeId: placeId,
          placeType: placeType,
          placeName: placeData?.name,
          placeAddress: placeData?.address,
          eventData: {
            ...eventDoc,
            place: placeData
          }
        };
      });

      console.log('Transformed events for calendar:', transformedEvents);
      console.log('=== useCalendar Debug End ===');

      setEvents(transformedEvents);
    } catch (err) {
      console.error('Failed to load calendar events:', err);
      setError(err.response?.data?.error || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [placeId, placeType, dateRange]);

  /**
   * Client-side event expansion for when backend doesn't have calendar endpoint
   */
  const expandEventsClient = (events, startDate, endDate) => {
    console.log('expandEventsClient called with:', {
      eventsCount: events?.length || 0,
      startDate,
      endDate
    });

    const expanded = [];

    if (!events || events.length === 0) {
      console.log('No events to expand');
      return expanded;
    }

    events.forEach(event => {
      console.log('Expanding event:', event);

      if (event.type === 'weekly') {
        console.log(`Processing weekly event - dayOfWeek: ${event.dayOfWeek}, time: ${event.time}`);
        const current = new Date(startDate);
        let occurrenceCount = 0;

        while (current <= endDate) {
          if (current.getDay() === event.dayOfWeek) {
            const occurrence = {
              _doc: event,
              instanceDate: new Date(current),
              displayTime: event.time
            };
            expanded.push(occurrence);
            occurrenceCount++;
            console.log('Added weekly occurrence:', occurrence);
          }
          current.setDate(current.getDate() + 1);
        }

        console.log(`Generated ${occurrenceCount} occurrences for weekly event`);
      } else if (event.type === 'special') {
        console.log('Processing special event');
        const specialDate = new Date(event.specialDate);
        if (specialDate >= startDate && specialDate <= endDate) {
          const occurrence = {
            _doc: event,
            instanceDate: specialDate,
            displayTime: event.time
          };
          expanded.push(occurrence);
          console.log('Added special occurrence:', occurrence);
        }
      } else if (event.type === 'recurring') {
        console.log('Processing recurring event');
        if (event.recurringPattern && event.time) {
          const [position, dayName] = event.recurringPattern.split('-');
          const dayMap = {
            'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3,
            'thursday': 4, 'friday': 5, 'saturday': 6
          };
          const targetDay = dayMap[dayName];

          const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
          let occurrenceCount = 0;

          while (current <= endDate) {
            let eventDate;

            if (position === 'first') {
              eventDate = new Date(current);
              while (eventDate.getDay() !== targetDay) {
                eventDate.setDate(eventDate.getDate() + 1);
              }
            } else if (position === 'last') {
              const lastDay = new Date(current.getFullYear(), current.getMonth() + 1, 0);
              eventDate = new Date(lastDay);
              while (eventDate.getDay() !== targetDay) {
                eventDate.setDate(eventDate.getDate() - 1);
              }
            }

            if (eventDate >= startDate && eventDate <= endDate) {
              const [hours, minutes] = event.time.split(':').map(Number);
              eventDate.setHours(hours, minutes, 0, 0);
              const occurrence = {
                _doc: event,
                instanceDate: new Date(eventDate),
                displayTime: event.time
              };
              expanded.push(occurrence);
              occurrenceCount++;
              console.log('Added recurring occurrence:', occurrence);
            }

            current.setMonth(current.getMonth() + 1);
          }

          console.log(`Generated ${occurrenceCount} occurrences for recurring event`);
        }
      } else {
        console.log('Unknown event type:', event.type);
      }
    });

    console.log(`expandEventsClient returning ${expanded.length} events`);
    return expanded;
  };

  /**
   * Refresh events
   */
  const refresh = useCallback(() => {
    loadEvents();
  }, [loadEvents]);

  /**
   * Update date range
   */
  const updateDateRange = useCallback((start, end) => {
    setDateRange({ start, end });
  }, []);

  // Load events when dependencies change
  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return {
    events,
    loading,
    error,
    refresh,
    setDateRange: updateDateRange,
    dateRange
  };
};
