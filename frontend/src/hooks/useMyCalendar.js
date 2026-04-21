import { useState, useEffect, useCallback } from 'react';
import { attendanceAPI } from '../services/api';

/**
 * Custom hook for managing user's personal calendar (events they've registered for)
 * @returns {Object} { events, loading, error, refresh }
 */
export const useMyCalendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Load user's attended events
   */
  const loadMyEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user's attendance records
      const response = await attendanceAPI.getMy();
      const attendanceRecords = response.data.attendance || [];

      console.log('My attendance records:', attendanceRecords);

      if (attendanceRecords.length === 0) {
        setEvents([]);
        setLoading(false);
        return;
      }

      // Filter for future events only (date > today)
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const futureAttendance = attendanceRecords.filter(record => {
        const eventDate = new Date(record.attendanceDate);
        return eventDate >= today;
      });

      console.log('Future attendance records:', futureAttendance);

      if (futureAttendance.length === 0) {
        setEvents([]);
        setLoading(false);
        return;
      }

      // Transform attendance records directly into events
      const transformedEvents = futureAttendance.map(record => {
        let placeData, eventData, eventType, placeType;

        // Handle liturgy events (church)
        if (record.liturgyId) {
          eventType = 'liturgy';
          placeType = 'church';
          eventData = record.liturgyId;
          placeData = record.churchId;
        }
        // Handle standalone Christian events
        else if (record.eventId) {
          eventType = 'event';
          placeType = 'event';
          eventData = record.eventId;
          // Events don't have a separate place, use event data directly
          placeData = {
            _id: record.eventId._id,
            name: record.eventId.placeName,
            address: record.eventId.address,
            location: record.eventId.location
          };
        }

        if (!eventData || !placeData) {
          console.error('Missing event or place data:', record);
          return null;
        }

        // Build title based on event type
        let title;
        if (eventType === 'liturgy') {
          title = eventData.liturgyType?.bg || 'Liturgy';
        } else {
          title = eventData.name?.bg || 'Event';
        }

        // Build start/end times
        let startTime = new Date(record.attendanceDate);
        let endTime = new Date(record.attendanceDate);
        let time = null;

        if (eventType === 'liturgy') {
          time = eventData.time;
        } else if (eventType === 'event') {
          // For events, use the actual startDateTime and endDateTime
          startTime = new Date(eventData.startDateTime);
          endTime = new Date(eventData.endDateTime);
        }

        return {
          id: `${eventData._id}-${record.attendanceDate}`,
          eventId: eventData._id,
          attendanceId: record._id,
          title: title,
          start: startTime,
          end: endTime,
          time: time,
          description: eventData.description,
          type: eventData.type,
          eventType: eventType,
          placeId: placeData._id,
          placeType: placeType,
          placeName: placeData.name,
          placeAddress: placeData.address,
          placeLocation: placeData.location,
          // Flag that user is already attending (since this is from their attendance records)
          isAttending: true,
          // For events, include additional info
          ...(eventType === 'event' && {
            startDateTime: eventData.startDateTime,
            endDateTime: eventData.endDateTime,
            denomination: eventData.denomination
          }),
          eventData: {
            ...eventData,
            place: placeData,
            location: eventData.location || placeData.location
          }
        };
      }).filter(Boolean);

      // Sort by date
      transformedEvents.sort((a, b) => a.start - b.start);

      console.log('My calendar events:', transformedEvents);
      setEvents(transformedEvents);
    } catch (err) {
      console.error('Failed to load my calendar:', err);
      setError(err.response?.data?.error || 'Failed to load your events');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Refresh events
   */
  const refresh = useCallback(() => {
    loadMyEvents();
  }, [loadMyEvents]);

  // Load events on mount
  useEffect(() => {
    loadMyEvents();
  }, [loadMyEvents]);

  return {
    events,
    loading,
    error,
    refresh
  };
};
