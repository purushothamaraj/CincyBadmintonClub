import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";

interface PaymentInstructionsProps {
  zelleId: string;
  amount: number;
  eventName: string;
  onConfirmPayment?: (transactionId: string) => void;
}

export function PaymentInstructions({ 
  zelleId, 
  amount, 
  eventName,
  onConfirmPayment 
}: PaymentInstructionsProps) {
  const [copied, setCopied] = useState(false);
  const [transactionId, setTransactionId] = useState("");

  const copyToClipboard = () => {
    navigator.clipboard.writeText(zelleId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmPayment?.(transactionId);
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card data-testid="card-payment-instructions">
        <CardHeader>
          <CardTitle>Payment Instructions</CardTitle>
          <CardDescription>Complete payment via Zelle to secure your spot</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Event</p>
            <p className="text-muted-foreground">{eventName}</p>
          </div>
          
          <div className="space-y-2">
            <p className="text-sm font-medium">Amount</p>
            <p className="text-2xl font-bold">${amount}</p>
          </div>
          
          <div className="space-y-2">
            <p className="text-sm font-medium">Zelle ID</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-muted px-3 py-2 rounded-md text-sm" data-testid="text-zelle-id">
                {zelleId}
              </code>
              <Button 
                size="icon" 
                variant="outline"
                onClick={copyToClipboard}
                data-testid="button-copy-zelle"
              >
                {copied ? (
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="bg-muted p-4 rounded-md space-y-2">
            <p className="text-sm font-medium">Steps to Pay:</p>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Open your bank's Zelle feature</li>
              <li>Send ${amount} to the Zelle ID above</li>
              <li>Note your transaction ID</li>
              <li>Submit confirmation in the next section</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-payment-confirmation">
        <CardHeader>
          <CardTitle>Confirm Payment</CardTitle>
          <CardDescription>Submit your Zelle transaction ID for verification</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction ID</Label>
              <Input
                id="transactionId"
                placeholder="Enter your Zelle transaction ID"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                required
                data-testid="input-transaction-id"
              />
            </div>
            
            <Button type="submit" className="w-full" data-testid="button-confirm-payment">
              Submit for Verification
            </Button>

            <p className="text-xs text-muted-foreground">
              Your registration will be confirmed once the payment is verified by our admin team.
            </p>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
