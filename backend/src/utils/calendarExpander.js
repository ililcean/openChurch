/**
 * Calendar Event Expansion Utility
 *
 * Expands recurring event patterns into specific date instances
 * for a given date range (typically 3 months ahead).
 */

/**
 * Get all dates for a weekly recurring event
 * @param {Number} dayOfWeek - 0 (Sunday) to 6 (Saturday)
 * @param {String} time - HH:MM format
 * @param {Date} startDate - Range start
 * @param {Date} endDate - Range end
 * @returns {Array<Date>} Array of dates
 */
function expandWeeklyEvent(dayOfWeek, time, startDate, endDate) {
  const dates = [];
  const current = new Date(startDate);

  // Move to first occurrence of dayOfWeek
  while (current.getDay() !== dayOfWeek && current <= endDate) {
    current.setDate(current.getDate() + 1);
  }

  // Generate all occurrences
  while (current <= endDate) {
    const [hours, minutes] = time.split(':').map(Number);
    const eventDate = new Date(current);
    eventDate.setHours(hours, minutes, 0, 0);
    dates.push(new Date(eventDate));

    current.setDate(current.getDate() + 7);
  }

  return dates;
}

/**
 * Get all dates for a monthly recurring pattern (first-sunday, last-friday, etc.)
 * @param {String} pattern - e.g., "first-sunday", "last-friday"
 * @param {String} time - HH:MM format
 * @param {Date} startDate - Range start
 * @param {Date} endDate - Range end
 * @returns {Array<Date>} Array of dates
 */
function expandRecurringEvent(pattern, time, startDate, endDate) {
  const dates = [];
  const [position, dayName] = pattern.split('-');

  const dayMap = {
    'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3,
    'thursday': 4, 'friday': 5, 'saturday': 6
  };
  const targetDay = dayMap[dayName];

  const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

  while (current <= endDate) {
    let eventDate;

    if (position === 'first') {
      // Find first occurrence of targetDay in month
      eventDate = new Date(current);
      while (eventDate.getDay() !== targetDay) {
        eventDate.setDate(eventDate.getDate() + 1);
      }
    } else if (position === 'last') {
      // Find last occurrence of targetDay in month
      const lastDay = new Date(current.getFullYear(), current.getMonth() + 1, 0);
      eventDate = new Date(lastDay);
      while (eventDate.getDay() !== targetDay) {
        eventDate.setDate(eventDate.getDate() - 1);
      }
    }

    // Check if date is in range
    if (eventDate >= startDate && eventDate <= endDate) {
      const [hours, minutes] = time.split(':').map(Number);
      eventDate.setHours(hours, minutes, 0, 0);
      dates.push(new Date(eventDate));
    }

    // Move to next month
    current.setMonth(current.getMonth() + 1);
  }

  return dates;
}

/**
 * Expand an array of event templates into specific instances
 * @param {Array} events - Array of event templates with type, dayOfWeek/recurringPattern, time
 * @param {Date} startDate - Expansion start date
 * @param {Date} endDate - Expansion end date
 * @returns {Array} Array of expanded event instances with instanceDate
 */
export function expandEvents(events, startDate, endDate) {
  const expandedEvents = [];

  for (const event of events) {
    if (event.type === 'weekly') {
      // Weekly recurring events
      if (event.dayOfWeek !== undefined && event.time) {
        const dates = expandWeeklyEvent(event.dayOfWeek, event.time, startDate, endDate);
        for (const date of dates) {
          expandedEvents.push({
            ...event,
            instanceDate: date,
            displayTime: event.time
          });
        }
      }
    } else if (event.type === 'recurring') {
      // Monthly recurring patterns
      if (event.recurringPattern && event.time) {
        const dates = expandRecurringEvent(event.recurringPattern, event.time, startDate, endDate);
        for (const date of dates) {
          expandedEvents.push({
            ...event,
            instanceDate: date,
            displayTime: event.time
          });
        }
      }
    } else if (event.type === 'special') {
      // Special one-time events
      if (event.specialDate) {
        const specialDate = new Date(event.specialDate);
        if (specialDate >= startDate && specialDate <= endDate) {
          expandedEvents.push({
            ...event,
            instanceDate: specialDate,
            displayTime: event.time || specialDate.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            })
          });
        }
      }
    }
  }

  // Sort by instanceDate
  expandedEvents.sort((a, b) => a.instanceDate - b.instanceDate);

  return expandedEvents;
}

/**
 * Get date range for 3 months ahead
 * @param {Date} from - Starting date (defaults to now)
 * @returns {Object} { startDate, endDate }
 */
export function getThreeMonthRange(from = new Date()) {
  const startDate = new Date(from);
  startDate.setHours(0, 0, 0, 0);

  const endDate = new Date(from);
  endDate.setMonth(endDate.getMonth() + 3);
  endDate.setHours(23, 59, 59, 999);

  return { startDate, endDate };
}
