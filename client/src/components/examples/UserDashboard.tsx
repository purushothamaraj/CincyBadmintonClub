import { UserDashboard } from '../UserDashboard'

export default function UserDashboardExample() {
  const mockRegistrations = [
    {
      id: '1',
      eventName: 'Monday Session',
      date: 'Dec 25, 2024',
      time: '8:00 PM - 11:00 PM',
      status: 'registered' as const,
      paymentStatus: 'verified' as const,
    },
    {
      id: '2',
      eventName: 'Wednesday Session',
      date: 'Dec 27, 2024',
      time: '8:00 PM - 11:00 PM',
      status: 'waitlist' as const,
      paymentStatus: 'pending' as const,
    },
  ];

  return <UserDashboard registrations={mockRegistrations} />
}
