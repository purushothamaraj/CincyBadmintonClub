import { EventCard, EventCardProps } from "./EventCard";
import { addDays, startOfWeek, nextMonday, nextWednesday, nextSunday } from "date-fns";

interface ScheduleViewProps {
  onRegister?: (id: string) => void;
  onJoinWaitlist?: (id: string) => void;
}

export function ScheduleView({ onRegister, onJoinWaitlist }: ScheduleViewProps) {
  const today = new Date();
  const nextMon = nextMonday(today);
  const nextWed = nextWednesday(today);
  const nextSun = nextSunday(today);

  const events: EventCardProps[] = [
    {
      id: "mon-1",
      day: "Monday",
      date: nextMon,
      time: "8:00 PM - 11:00 PM",
      registered: 18,
      capacity: 24,
      waitlist: 2,
      userStatus: undefined,
    },
    {
      id: "wed-1",
      day: "Wednesday",
      date: nextWed,
      time: "8:00 PM - 11:00 PM",
      registered: 22,
      capacity: 24,
      waitlist: 0,
      userStatus: undefined,
    },
    {
      id: "sun-1",
      day: "Sunday",
      date: nextSun,
      time: "9:00 AM - 1:00 PM",
      registered: 24,
      capacity: 24,
      waitlist: 5,
      userStatus: undefined,
    },
    {
      id: "mon-2",
      day: "Monday",
      date: addDays(nextMon, 7),
      time: "8:00 PM - 11:00 PM",
      registered: 12,
      capacity: 24,
      waitlist: 0,
      userStatus: undefined,
    },
    {
      id: "wed-2",
      day: "Wednesday",
      date: addDays(nextWed, 7),
      time: "8:00 PM - 11:00 PM",
      registered: 15,
      capacity: 24,
      waitlist: 0,
      userStatus: undefined,
    },
    {
      id: "sun-2",
      day: "Sunday",
      date: addDays(nextSun, 7),
      time: "9:00 AM - 1:00 PM",
      registered: 20,
      capacity: 24,
      waitlist: 1,
      userStatus: undefined,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Upcoming Sessions</h2>
        <p className="text-muted-foreground">
          Register for your preferred badminton sessions. Sessions repeat weekly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <EventCard
            key={event.id}
            {...event}
            onRegister={onRegister}
            onJoinWaitlist={onJoinWaitlist}
          />
        ))}
      </div>
    </div>
  );
}
