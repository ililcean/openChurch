import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useAttendance } from '../../hooks/useAttendance';
import { Users } from 'lucide-react';
import { isInPast } from '../../utils/dateUtils';

const AttendanceButton = ({ eventType, eventId, instanceDate, compact = false }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { count, isAttending, register, cancel, loading } = useAttendance(
    eventType,
    eventId,
    instanceDate,
    user
  );

  const isPast = isInPast(new Date(instanceDate));

  // Debug logging
  useEffect(() => {
    console.log('AttendanceButton render:', {
      eventType,
      eventId,
      instanceDate,
      count,
      isAttending,
      loading,
      user: user ? user.email : 'not logged in'
    });
  }, [eventType, eventId, instanceDate, count, isAttending, loading, user]);

  const handleClick = async () => {
    if (!user) {
      // Redirect to login
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }

    if (isAttending) {
      await cancel();
    } else {
      await register();
    }
  };

  if (compact) {
    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center text-sm text-gray-600">
          <Users className="w-4 h-4 mr-1" />
          <span>{count}</span>
        </div>
        {!isPast && (
          <button
            onClick={handleClick}
            disabled={loading}
            className={`px-3 py-1 text-sm rounded-md transition ${
              isAttending
                ? 'bg-green-100 text-green-700 border border-green-600 hover:bg-green-200'
                : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
            } ${loading ? 'opacity-50 cursor-wait' : ''}`}
          >
            {loading ? '...' : isAttending ? t('attendance.attending', 'Attending') : t('attendance.attend', 'Attend')}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className="bg-burgundy-100 p-2 rounded-full">
          <Users className="w-5 h-5 text-burgundy-600" />
        </div>
        <div>
          <p className="text-sm text-gray-600">
            {t('attendance.count', 'Attending')}
          </p>
          <p className="text-lg font-bold text-gray-800">
            {count} {t('attendance.people', 'people')}
          </p>
        </div>
      </div>

      {!isPast && (
        <button
          onClick={handleClick}
          disabled={loading}
          className={`px-6 py-2 rounded-md font-semibold transition ${
            isAttending
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-burgundy-600 text-white hover:bg-burgundy-700'
          } ${loading ? 'opacity-50 cursor-wait' : ''} ${!user ? 'ring-2 ring-blue-400' : ''}`}
        >
          {loading
            ? t('common.loading', 'Loading...')
            : isAttending
            ? t('attendance.cancelAttendance', 'Cancel Attendance')
            : t('attendance.registerAttendance', 'Register Attendance')}
        </button>
      )}

      {isPast && (
        <span className="text-sm text-gray-500 italic">
          {t('attendance.eventPast', 'Event has passed')}
        </span>
      )}
    </div>
  );
};

export default AttendanceButton;
