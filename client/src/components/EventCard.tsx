import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, Users } from "lucide-react";
import { format } from "date-fns";

export interface EventCardProps {
  id: string;
  day: string;
  date: Date;
  time: string;
  registered: number;
  capacity: number;
  waitlist: number;
  userStatus?: "registered" | "waitlist" | "available";
  onRegister?: (id: string) => void;
  onJoinWaitlist?: (id: string) => void;
}

export function EventCard({
  id,
  day,
  date,
  time,
  registered,
  capacity,
  waitlist,
  userStatus,
  onRegister,
  onJoinWaitlist,
}: EventCardProps) {
  const isFull = registered >= capacity;
  const fillPercentage = (registered / capacity) * 100;

  const getStatusBadge = () => {
    if (userStatus === "registered") {
      return <Badge variant="default" data-testid={`badge-status-${id}`}>Registered</Badge>;
    }
    if (userStatus === "waitlist") {
      return <Badge variant="secondary" data-testid={`badge-status-${id}`}>Waitlist</Badge>;
    }
    return null;
  };

  return (
    <Card data-testid={`card-event-${id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <div>
          <CardTitle className="text-lg">{day}</CardTitle>
          <CardDescription className="flex items-center gap-1 mt-1">
            <Calendar className="h-3 w-3" />
            {format(date, "MMM dd, yyyy")}
          </CardDescription>
        </div>
        {getStatusBadge()}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span>{time}</span>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium" data-testid={`text-capacity-${id}`}>
                {registered}/{capacity} registered
              </span>
            </div>
            {waitlist > 0 && (
              <span className="text-muted-foreground" data-testid={`text-waitlist-${id}`}>
                {waitlist} on waitlist
              </span>
            )}
          </div>
          <Progress value={fillPercentage} data-testid={`progress-capacity-${id}`} />
        </div>
      </CardContent>
      <CardFooter>
        {!userStatus && (
          <>
            {!isFull ? (
              <Button 
                className="w-full" 
                onClick={() => onRegister?.(id)}
                data-testid={`button-register-${id}`}
              >
                Register ($5)
              </Button>
            ) : (
              <Button 
                className="w-full" 
                variant="secondary"
                onClick={() => onJoinWaitlist?.(id)}
                data-testid={`button-waitlist-${id}`}
              >
                Join Waitlist
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  );
}
