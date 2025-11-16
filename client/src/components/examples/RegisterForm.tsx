import { RegisterForm } from '../RegisterForm'

export default function RegisterFormExample() {
  return (
    <RegisterForm
      onRegister={(name, email, password) => console.log('Register:', name, email, password)}
      onSwitchToLogin={() => console.log('Switch to login')}
    />
  )
}
