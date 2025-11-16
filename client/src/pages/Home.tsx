import { Hero } from "@/components/Hero";
import { ScheduleView } from "@/components/ScheduleView";
import { UserDashboard } from "@/components/UserDashboard";
import { LoginForm } from "@/components/LoginForm";
import { RegisterForm } from "@/components/RegisterForm";
import { PaymentInstructions } from "@/components/PaymentInstructions";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [showPayment, setShowPayment] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"schedule" | "dashboard">("schedule");

  const handleLogin = (email: string, password: string) => {
    console.log("Login:", email, password);
    setIsLoggedIn(true);
    setShowAuth(false);
  };

  const handleRegister = (name: string, email: string, password: string) => {
    console.log("Register:", name, email, password);
    setIsLoggedIn(true);
    setShowAuth(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab("schedule");
  };

  const handleEventRegister = (id: string) => {
    if (!isLoggedIn) {
      setShowAuth(true);
      setAuthMode("login");
      return;
    }
    setSelectedEvent(id);
    setShowPayment(true);
  };

  const handleJoinWaitlist = (id: string) => {
    if (!isLoggedIn) {
      setShowAuth(true);
      setAuthMode("login");
      return;
    }
    console.log("Join waitlist for event:", id);
  };

  const handleConfirmPayment = (transactionId: string) => {
    console.log("Payment confirmed for event:", selectedEvent, "Transaction:", transactionId);
    setShowPayment(false);
    setActiveTab("dashboard");
  };

  const mockRegistrations = isLoggedIn
    ? [
        {
          id: "1",
          eventName: "Monday Session",
          date: "Dec 25, 2024",
          time: "8:00 PM - 11:00 PM",
          status: "registered" as const,
          paymentStatus: "verified" as const,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Hero onGetStarted={() => setActiveTab("schedule")} />

        {isLoggedIn && (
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
              <ScheduleView
                onRegister={handleEventRegister}
                onJoinWaitlist={handleJoinWaitlist}
              />
            </TabsContent>
            <TabsContent value="dashboard" className="mt-8">
              <UserDashboard registrations={mockRegistrations} />
            </TabsContent>
          </Tabs>
        )}

        {!isLoggedIn && (
          <ScheduleView
            onRegister={handleEventRegister}
            onJoinWaitlist={handleJoinWaitlist}
          />
        )}
      </div>

      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent className="sm:max-w-md">
          {authMode === "login" ? (
            <LoginForm
              onLogin={handleLogin}
              onSwitchToRegister={() => setAuthMode("register")}
              onForgotPassword={() => console.log("Forgot password")}
            />
          ) : (
            <RegisterForm
              onRegister={handleRegister}
              onSwitchToLogin={() => setAuthMode("login")}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="sm:max-w-4xl">
          <PaymentInstructions
            zelleId="cincybadminton@example.com"
            amount={5}
            eventName={`Event ${selectedEvent}`}
            onConfirmPayment={handleConfirmPayment}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
