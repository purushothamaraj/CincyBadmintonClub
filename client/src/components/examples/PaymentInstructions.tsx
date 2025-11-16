import { PaymentInstructions } from '../PaymentInstructions'

export default function PaymentInstructionsExample() {
  return (
    <PaymentInstructions
      zelleId="cincybadminton@example.com"
      amount={5}
      eventName="Monday, Dec 25 - 8:00 PM - 11:00 PM"
      onConfirmPayment={(transactionId) => console.log('Payment confirmed:', transactionId)}
    />
  )
}
