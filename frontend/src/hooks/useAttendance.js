import { useState, useCallback } from 'react';
import { useAttendanceManager } from '../context/AttendanceManager';
import { showToast } from '../components/Toast';

export const useAttendance = (eventType, eventId, instanceDate, user = null) => {
  const { register: registerAttendance, cancel: cancelAttendance, getAttendance } = useAttendanceManager();
  const [loading, setLoading] = useState(false);

  // Get current attendance data from centralized state
  const attendance = getAttendance(eventType, eventId, instanceDate);

  const register = useCallback(async () => {
    if (!user) {
      showToast('Please log in to register attendance', 'error');
      return false;
    }

    try {
      setLoading(true);
      await registerAttendance(eventType, eventId, instanceDate);
      showToast('Attendance registered successfully', 'success');
      return true;
    } catch (err) {
      console.error('Failed to register attendance:', err);
      const message = err.message || err.response?.data?.error || 'Failed to register attendance';
      showToast(message, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  }, [eventType, eventId, instanceDate, user, registerAttendance]);

  const cancel = useCallback(async () => {
    try {
      setLoading(true);
      await cancelAttendance(eventType, eventId, instanceDate);
      showToast('Attendance cancelled', 'success');
      return true;
    } catch (err) {
      console.error('Failed to cancel attendance:', err);
      const message = err.response?.data?.error || 'Failed to cancel attendance';
      showToast(message, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  }, [eventType, eventId, instanceDate, cancelAttendance]);

  return {
    count: attendance.count,
    isAttending: attendance.isAttending,
    register,
    cancel,
    loading,
    refresh: () => {} // No longer needed, data updates automatically
  };
};
