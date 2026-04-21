import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { attendanceAPI } from '../services/api';
import { useAuth } from './AuthContext';

const AttendanceContext = createContext();

export const useAttendanceManager = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendanceManager must be used within AttendanceProvider');
  }
  return context;
};

export const AttendanceProvider = ({ children }) => {
  const { user } = useAuth();
  // Map: "eventType-eventId-date" -> { count, isAttending, attendanceId }
  const [attendanceMap, setAttendanceMap] = useState({});
  const [loading, setLoading] = useState(false);

  const getKey = (eventType, eventId, instanceDate) => {
    const dateStr = instanceDate instanceof Date
      ? instanceDate.toISOString().split('T')[0]
      : typeof instanceDate === 'string' && instanceDate.includes('T')
        ? instanceDate.split('T')[0]
        : instanceDate;
    return `${eventType}-${eventId}-${dateStr}`;
  };

  /**
   * Load attendance for a specific event
   */
  const loadAttendance = useCallback(async (eventType, eventId, instanceDate) => {
    if (!eventType || !eventId || !instanceDate) {
      console.log('Skipping attendance load - missing params:', { eventType, eventId, instanceDate });
      return;
    }

    try {
      const dateStr = instanceDate instanceof Date
        ? instanceDate.toISOString().split('T')[0]
        : instanceDate.split('T')[0];

      console.log('Loading attendance for:', { eventType, eventId, dateStr });

      const response = await attendanceAPI.getCount(eventType, eventId, dateStr);
      const key = getKey(eventType, eventId, instanceDate);

      console.log('Attendance response:', response.data);

      setAttendanceMap(prev => ({
        ...prev,
        [key]: {
          count: response.data.count || 0,
          isAttending: response.data.isAttending || false,
          attendanceId: response.data.attendanceId || null
        }
      }));

      console.log('Stored attendance under key:', key, response.data);
    } catch (err) {
      console.error('Failed to load attendance:', err);
    }
  }, []);

  /**
   * Load attendance for multiple events at once (BATCH)
   */
  const loadBatchAttendance = useCallback(async (events) => {
    if (!events || events.length === 0) {
      console.log('No events to load attendance for');
      return;
    }

    console.log('Loading batch attendance for', events.length, 'events');

    setLoading(true);
    try {
      // Prepare batch request payload
      const batchEvents = events.map(event => {
        // Determine the correct event type
        const eventType = event.eventType || (event.placeType === 'church' ? 'liturgy' : 'event');

        // Ensure we get a proper date string
        let dateStr;
        if (event.start instanceof Date) {
          dateStr = event.start.toISOString();
        } else if (typeof event.start === 'string') {
          dateStr = event.start;
        } else {
          console.warn('Invalid date format for event:', event);
          return null;
        }

        return {
          eventType,
          eventId: event.eventId,
          instanceDate: dateStr
        };
      }).filter(Boolean); // Remove null entries

      console.log('Batch request payload:', batchEvents);

      if (batchEvents.length === 0) {
        console.log('No valid events to load');
        setLoading(false);
        return;
      }

      // Make single batch request
      const response = await attendanceAPI.getBatch(batchEvents);
      console.log('Batch response:', response.data);

      // Update attendance map with all results
      setAttendanceMap(prev => {
        const newMap = { ...prev };

        Object.entries(response.data.results).forEach(([key, data]) => {
          newMap[key] = {
            count: data.count || 0,
            isAttending: data.isAttending || false,
            attendanceId: data.attendanceId || null
          };
          console.log('Stored batch attendance:', key, newMap[key]);
        });

        return newMap;
      });

      console.log('Batch attendance loading complete');
    } catch (err) {
      console.error('Failed to load batch attendance:', err);
      console.error('Error details:', err.response?.data);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Register attendance
   */
  const register = useCallback(async (eventType, eventId, instanceDate) => {
    if (!user) {
      throw new Error('User must be logged in');
    }

    try {
      const dateStr = instanceDate instanceof Date
        ? instanceDate.toISOString().split('T')[0]
        : instanceDate.split('T')[0];

      console.log('Registering attendance:', { eventType, eventId, dateStr });

      const response = await attendanceAPI.register(eventType, eventId, dateStr);
      const key = getKey(eventType, eventId, instanceDate);

      console.log('Register response:', response.data);

      // Update state immediately
      setAttendanceMap(prev => {
        const current = prev[key] || { count: 0, isAttending: false, attendanceId: null };
        return {
          ...prev,
          [key]: {
            count: current.count + 1,
            isAttending: true,
            attendanceId: response.data._id
          }
        };
      });

      return response.data;
    } catch (err) {
      console.error('Registration error:', err);
      // Provide more specific error messages
      if (err.response?.status === 409) {
        throw new Error('You are already registered for this event');
      }
      throw err;
    }
  }, [user]);

  /**
   * Cancel attendance
   */
  const cancel = useCallback(async (eventType, eventId, instanceDate) => {
    const key = getKey(eventType, eventId, instanceDate);
    const attendance = attendanceMap[key];

    if (!attendance?.attendanceId) {
      throw new Error('No attendance record found');
    }

    try {
      await attendanceAPI.cancel(attendance.attendanceId);

      // Update state immediately
      setAttendanceMap(prev => ({
        ...prev,
        [key]: {
          count: Math.max(0, prev[key].count - 1),
          isAttending: false,
          attendanceId: null
        }
      }));
    } catch (err) {
      throw err;
    }
  }, [attendanceMap]);

  /**
   * Get attendance data for a specific event
   * Returns cached data or defaults if not loaded yet
   */
  const getAttendance = useCallback((eventType, eventId, instanceDate) => {
    const key = getKey(eventType, eventId, instanceDate);
    const data = attendanceMap[key];

    const result = data || { count: 0, isAttending: false, attendanceId: null };
    console.log('getAttendance called:', { eventType, eventId, instanceDate, key, data: result });
    return result;
  }, [attendanceMap]);

  const value = {
    loadAttendance,
    loadBatchAttendance,
    register,
    cancel,
    getAttendance,
    loading
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
};
