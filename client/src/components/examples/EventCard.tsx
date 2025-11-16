import { EventCard } from '../EventCard'
import { addDays } from 'date-fns'

export default function EventCardExample() {
  return (
    <div className="max-w-md">
      <EventCard
        id="1"
        day="Monday"
        date={addDays(new Date(), 7)}
        time="8:00 PM - 11:00 PM"
        registered={18}
        capacity={24}
        waitlist={2}
        userStatus="available"
        onRegister={(id) => console.log('Register for event:', id)}
        onJoinWaitlist={(id) => console.log('Join waitlist for event:', id)}
      />
    </div>
  )
}
