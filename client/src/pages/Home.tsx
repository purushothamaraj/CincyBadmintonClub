import { Hero } from "@/components/Hero";
import { EventCard, EventCardProps } from "@/components/EventCard";
import { UserDashboard } from "@/components/UserDashboard";
import { PaymentInstructions } from "@/components/PaymentInstructions";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";

interface EventWithCounts {
  id: string;
  day: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  registered: number;
  waitlist: number;
}

interface RegistrationWithDetails {
  id: string;
  status: string;
  event: {
    day: string;
    date: string;
    startTime: string;
    endTime: string;
  };
  payment?: {
    status: string;
  };
}

export default function Home() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showPayment, setShowPayment] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventWithCounts | null>(null);
  const [selectedRegistrationId, setSelectedRegistrationId] = useState<string>("");
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"schedule" | "dashboard">("schedule");

  // Fetch events
  const { data: events = [], isLoading: eventsLoading } = useQuery<EventWithCounts[]>({
    queryKey: ["/api/events"],
    enabled: true,
  });

  // Fetch user registrations
  const { data: registrations = [] } = useQuery<RegistrationWithDetails[]>({
    queryKey: ["/api/registrations/me"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Register for event mutation
  const registerMutation = useMutation({
    mutationFn: async (eventId: string) => {
      const response = await apiRequest("POST", "/api/registrations", { eventId });
      return await response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/registrations/me"] });

      if (data.status === "registered" && data.payment) {
        setSelectedRegistrationId(data.registration.id);
        setSelectedPaymentId(data.payment.id);
        setShowPayment(true);
      } else if (data.status === "waitlist") {
        toast({
          title: "Added to Waitlist",
          description: "The event is full. You've been added to the waitlist.",
        });
        setActiveTab("dashboard");
      }
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Please Sign In",
          description: "You need to sign in to register for events.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1000);
        return;
      }
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to register for event",
        variant: "destructive",
      });
    },
  });

  // Submit payment mutation
  const submitPaymentMutation = useMutation({
    mutationFn: async (transactionId: string) => {
      const response = await apiRequest("POST", `/api/payments/${selectedPaymentId}/submit`, { transactionId });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Submitted",
        description: "Your payment has been submitted for verification. You'll be notified once it's confirmed.",
      });
      setShowPayment(false);
      setActiveTab("dashboard");
      queryClient.invalidateQueries({ queryKey: ["/api/registrations/me"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit payment",
        variant: "destructive",
      });
    },
  });

  const handleEventRegister = (eventId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "Please Sign In",
        description: "You need to sign in to register for events.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }

    const event = events.find((e) => e.id === eventId);
    if (event) {
      setSelectedEvent(event);
      registerMutation.mutate(eventId);
    }
  };

  const handleJoinWaitlist = (eventId: string) => {
    handleEventRegister(eventId);
  };

  const handleConfirmPayment = (transactionId: string) => {
    submitPaymentMutation.mutate(transactionId);
  };

  // Get user registration status for each event
  const getUserEventStatus = (eventId: string): "registered" | "waitlist" | undefined => {
    // Find registration for this specific event by matching the event.date with the eventId
    // Since we're fetching events with IDs, we need to match properly
    const eventData = events.find((e) => e.id === eventId);
    if (!eventData) return undefined;
    
    // Find registration that matches this event's date and day
    const reg = registrations.find((r) => {
      if (!r.event) return false;
      const regDate = new Date(r.event.date);
      const eventDate = new Date(eventData.date);
      return (
        r.event.day === eventData.day &&
        regDate.getTime() === eventDate.getTime()
      );
    });
    
    if (!reg) return undefined;
    return reg.status as "registered" | "waitlist";
  };

  // Convert events to EventCardProps
  const eventCards: EventCardProps[] = events.map((event) => ({
    id: event.id,
    day: event.day,
    date: new Date(event.date),
    time: `${event.startTime} - ${event.endTime}`,
    registered: event.registered,
    capacity: event.capacity,
    waitlist: event.waitlist,
    userStatus: getUserEventStatus(event.id),
    onRegister: handleEventRegister,
    onJoinWaitlist: handleJoinWaitlist,
  }));

  // Convert registrations for UserDashboard
  const userRegistrations = registrations.map((reg) => ({
    id: reg.id,
    eventName: `${reg.event?.day || "Event"} Session`,
    date: reg.event?.date ? format(new Date(reg.event.date), "MMM dd, yyyy") : "",
    time: reg.event ? `${reg.event.startTime} - ${reg.event.endTime}` : "",
    status: reg.status as "registered" | "waitlist" | "pending_payment",
    paymentStatus: reg.payment?.status as "pending" | "verified" | undefined,
  }));

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Hero onGetStarted={() => setActiveTab("schedule")} />

        {isAuthenticated && (
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
              <TabsTrigger value="schedule" data-testid="tab-schedule">
                Schedule
              </TabsTrigger>
              <TabsTrigger value="dashboard" data-testid="tab-dashboard">
                My Registrations
              </TabsTrigger>
            </TabsList>
            <TabsContent value="schedule" className="mt-8">
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Upcoming Sessions</h2>
                  <p className="text-muted-foreground">
                    Register for your preferred badminton sessions. Sessions repeat weekly.
                  </p>
                </div>

                {eventsLoading ? (
                  <p className="text-center text-muted-foreground">Loading events...</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {eventCards.map((event) => (
                      <EventCard key={event.id} {...event} />
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="dashboard" className="mt-8">
              <UserDashboard registrations={userRegistrations} />
            </TabsContent>
          </Tabs>
        )}

        {!isAuthenticated && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Upcoming Sessions</h2>
              <p className="text-muted-foreground">
                Sign in to register for badminton sessions. Sessions repeat weekly.
              </p>
            </div>

            {eventsLoading ? (
              <p className="text-center text-muted-foreground">Loading events...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {eventCards.map((event) => (
                  <EventCard key={event.id} {...event} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="sm:max-w-4xl">
          {selectedEvent && (
            <PaymentInstructions
              zelleId="cincybadminton@example.com"
              amount={5}
              eventName={`${selectedEvent.day} - ${format(new Date(selectedEvent.date), "MMM dd, yyyy")} - ${selectedEvent.startTime} - ${selectedEvent.endTime}`}
              onConfirmPayment={handleConfirmPayment}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
