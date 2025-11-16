# Cincy Badminton Club - Design Guidelines

## Design Approach
**Design System**: Material Design 3 principles with Linear-inspired clarity
**Rationale**: This sports club management app requires clean data presentation, efficient form interactions, and intuitive navigation. Material Design provides robust component patterns for dashboards and forms, while Linear's aesthetic brings modern sophistication.

## Typography System

**Font Stack**: 
- Primary: Inter (Google Fonts) - for all UI text, buttons, forms
- Accent: DM Sans (Google Fonts) - for headings and emphasis

**Type Scale**:
- Hero/Page Titles: text-4xl to text-5xl, font-bold
- Section Headers: text-2xl to text-3xl, font-semibold  
- Card Titles: text-lg, font-semibold
- Body Text: text-base, font-normal
- Labels/Meta: text-sm, font-medium
- Captions: text-xs, font-normal

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16
- Tight spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, mb-6
- Section spacing: p-8, py-12, gap-8
- Large spacing: p-16 (desktop containers)

**Grid Structure**:
- Main container: max-w-7xl mx-auto px-4
- Dashboard cards: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Form sections: max-w-2xl
- Admin tables: full-width with horizontal scroll on mobile

## Component Library

### Navigation
- Top navigation bar: Sticky header with club logo left, user menu right
- Height: h-16
- Navigation links: Horizontal on desktop, hamburger menu on mobile
- User avatar with dropdown for profile/logout

### Dashboard Cards
- Elevated cards with subtle shadow
- Rounded corners: rounded-lg
- Padding: p-6
- Cards for: Upcoming Events, Registration Status, Payment History
- Each card includes icon, title, description, and CTA button

### Event Schedule Display
- Calendar-style grid showing Mon/Wed/Sun recurring slots
- Each event cell shows: Time, Available Slots (e.g., "18/24"), Waitlist count
- Visual indicator for full vs available slots
- Register/Join Waitlist button within each cell

### Registration Forms
- Clean form layout with clear labels above inputs
- Input fields: h-12, rounded-md, with focus rings
- Field spacing: space-y-4
- Form sections grouped with subtle dividers
- Error messages: text-sm below fields
- Submit buttons: Full-width on mobile, inline on desktop

### Slot Management Interface
- Status badges: Registered (success), Waitlist (warning), Available (neutral)
- Capacity indicator: Progress bar showing 18/24 filled
- User list: Avatar + Name in vertical list for registered users
- Compact table view for admin panel

### Payment Verification
- Two-column layout: Instructions left, Confirmation form right
- Zelle ID prominently displayed in copyable format
- Upload/confirm payment section with clear states
- Admin verification panel with approve/reject actions

### Admin Panel
- Data table with sortable columns: User, Event, Payment Status, Actions
- Filter controls at top: Date range, Status dropdown
- Bulk action capabilities
- Quick stats cards at top showing: Total Registrations, Pending Payments, Waitlist Total

### Buttons
- Primary: h-10 to h-12, px-6, rounded-md, font-medium
- Secondary: Same size, outlined variant
- Icon buttons: Square, w-10 h-10
- Button states: Clear hover and active states with subtle transforms

### Authentication Pages
- Centered card layout: max-w-md mx-auto
- Login/Register forms with social auth options below
- Forgot password link positioned under password field
- Toggle between Login/Register without page reload

## Images

**Hero Section**: 
- Full-width hero image showing badminton court action or club members playing
- Height: h-96 on desktop, h-64 on mobile
- Overlay gradient for text readability
- Centered content: Club name (text-5xl), Tagline (text-xl), Primary CTA button with blurred background (backdrop-blur-sm)

**Placeholder imagery locations**:
- Empty state illustrations for "No upcoming events" 
- User avatars with fallback initials
- Generic badminton icon for event cards

## Animations

Minimal motion design:
- Button hover: subtle scale (scale-105)
- Card hover: shadow elevation change
- Page transitions: fade-in for content (no slide animations)
- Loading states: Simple spinner, no skeleton screens

## Accessibility

- Minimum touch targets: 44x44px for mobile interactions
- Form inputs with visible focus states (ring-2)
- Color-independent status indicators (icons + text)
- ARIA labels for all interactive elements
- Keyboard navigation support throughout

## Responsive Breakpoints

- Mobile-first approach
- Stack cards vertically on mobile
- Side-by-side layouts at md: breakpoint (768px+)
- Full desktop experience at lg: (1024px+)
- Navigation collapses to hamburger below md:

This design creates a professional, efficient sports club management experience that prioritizes usability and clear information hierarchy.