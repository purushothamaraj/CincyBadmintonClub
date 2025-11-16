import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, DollarSign } from "lucide-react";

interface Registration {
  id: string;
  eventName: string;
  date: string;
  time: string;
  status: "registered" | "waitlist" | "pending_payment";
  paymentStatus?: "pending" | "verified";
}

interface UserDashboardProps {
  registrations: Registration[];
}

export function UserDashboard({ registrations }: UserDashboardProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">My Registrations</h2>
        <p className="text-muted-foreground">Manage your upcoming badminton sessions</p>
      </div>

      <div className="grid gap-4">
        {registrations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No upcoming registrations</p>
            </CardContent>
          </Card>
        ) : (
          registrations.map((reg) => (
            <Card key={reg.id} data-testid={`card-registration-${reg.id}`}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <div>
                  <CardTitle className="text-lg">{reg.eventName}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <Calendar className="h-3 w-3" />
                    {reg.date}
                  </CardDescription>
                </div>
                <Badge 
                  variant={reg.status === "registered" ? "default" : "secondary"}
                  data-testid={`badge-status-${reg.id}`}
                >
                  {reg.status === "registered" ? "Registered" : 
                   reg.status === "waitlist" ? "Waitlist" : "Pending Payment"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{reg.time}</span>
                </div>
                
                {reg.paymentStatus && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Payment: {reg.paymentStatus === "verified" ? "Verified" : "Pending Verification"}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
