import { Header } from '../Header'

export default function HeaderExample() {
  return (
    <Header
      isLoggedIn={true}
      userName="John Doe"
      onLogin={() => console.log('Login clicked')}
      onLogout={() => console.log('Logout clicked')}
      onProfile={() => console.log('Profile clicked')}
    />
  )
}
