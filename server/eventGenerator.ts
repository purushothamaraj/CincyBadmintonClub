import { storage } from "./storage";
import { addDays, nextMonday, nextWednesday, nextSunday, setHours, setMinutes } from "date-fns";

interface RecurringEvent {
  day: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  capacity: number;
}

const RECURRING_EVENTS: RecurringEvent[] = [
  {
    day: "Monday",
    startHour: 20, // 8 PM
    startMinute: 0,
    endHour: 23, // 11 PM
    endMinute: 0,
    capacity: 24,
  },
  {
    day: "Wednesday",
    startHour: 20, // 8 PM
    startMinute: 0,
    endHour: 23, // 11 PM
    endMinute: 0,
    capacity: 24,
  },
  {
    day: "Sunday",
    startHour: 9, // 9 AM
    startMinute: 0,
    endHour: 13, // 1 PM
    endMinute: 0,
    capacity: 24,
  },
];

function getNextOccurrence(day: string, referenceDate: Date): Date {
  const dayMap: { [key: string]: (date: Date) => Date } = {
    Monday: nextMonday,
    Wednesday: nextWednesday,
    Sunday: nextSunday,
  };

  const nextOccurrenceFn = dayMap[day];
  if (!nextOccurrenceFn) {
    throw new Error(`Invalid day: ${day}`);
  }

  return nextOccurrenceFn(referenceDate);
}

export async function generateUpcomingEvents(weeksAhead: number = 4) {
  const today = new Date();
  const existingEvents = await storage.getEventsByDateRange(
    today,
    addDays(today, weeksAhead * 7)
  );

  const eventsToCreate = [];

  for (const recurringEvent of RECURRING_EVENTS) {
    let currentDate = getNextOccurrence(recurringEvent.day, today);
    const endDate = addDays(today, weeksAhead * 7);

    while (currentDate <= endDate) {
      // Check if this event already exists
      const eventDateTime = setMinutes(
        setHours(currentDate, recurringEvent.startHour),
        recurringEvent.startMinute
      );

      const exists = existingEvents.some(
        (event) =>
          event.day === recurringEvent.day &&
          event.date.getTime() === eventDateTime.getTime()
      );

      if (!exists) {
        eventsToCreate.push({
          day: recurringEvent.day,
          date: eventDateTime,
          startTime: `${recurringEvent.startHour}:${String(recurringEvent.startMinute).padStart(2, "0")}`,
          endTime: `${recurringEvent.endHour}:${String(recurringEvent.endMinute).padStart(2, "0")}`,
          capacity: recurringEvent.capacity,
        });
      }

      // Move to next week
      currentDate = addDays(currentDate, 7);
    }
  }

  // Create all new events
  for (const event of eventsToCreate) {
    await storage.createEvent(event);
  }

  console.log(`Generated ${eventsToCreate.length} new events`);
  return eventsToCreate;
}
