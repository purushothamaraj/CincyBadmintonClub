import { LoginForm } from '../LoginForm'

export default function LoginFormExample() {
  return (
    <LoginForm
      onLogin={(email, password) => console.log('Login:', email, password)}
      onSwitchToRegister={() => console.log('Switch to register')}
      onForgotPassword={() => console.log('Forgot password')}
    />
  )
}
