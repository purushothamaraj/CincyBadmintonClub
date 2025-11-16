import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/Header";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { user, isAuthenticated, isLoading } = useAuth();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const typedUser = user as User | undefined;
  const userName = typedUser
    ? [typedUser.firstName, typedUser.lastName].filter(Boolean).join(" ") || typedUser.email || undefined
    : undefined;

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Header
          isLoggedIn={isAuthenticated}
          userName={userName}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onProfile={() => console.log("Profile clicked")}
        />
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
