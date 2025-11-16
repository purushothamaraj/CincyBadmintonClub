import { ScheduleView } from '../ScheduleView'

export default function ScheduleViewExample() {
  return (
    <ScheduleView
      onRegister={(id) => console.log('Register for event:', id)}
      onJoinWaitlist={(id) => console.log('Join waitlist for event:', id)}
    />
  )
}
