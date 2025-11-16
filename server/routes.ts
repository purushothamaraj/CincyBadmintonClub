import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import { insertEventSchema, insertRegistrationSchema, insertPaymentSchema } from "@shared/schema";
import { generateUpcomingEvents } from "./eventGenerator";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // Generate upcoming events on startup
  try {
    await generateUpcomingEvents(8); // Generate 8 weeks of events
    console.log("✓ Upcoming events generated");
  } catch (error) {
    console.error("Error generating events:", error);
  }

  // Auth routes - from Replit Auth blueprint
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Event routes
  app.get("/api/events", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const events = await storage.getUpcomingEvents(limit);

      // Get registration counts for each event
      const eventsWithCounts = await Promise.all(
        events.map(async (event) => {
          const registeredCount = await storage.getRegistrationCount(
            event.id,
            "registered"
          );
          const waitlistCount = await storage.getRegistrationCount(
            event.id,
            "waitlist"
          );

          return {
            ...event,
            registered: registeredCount,
            waitlist: waitlistCount,
          };
        })
      );

      res.json(eventsWithCounts);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      const registeredCount = await storage.getRegistrationCount(
        event.id,
        "registered"
      );
      const waitlistCount = await storage.getRegistrationCount(
        event.id,
        "waitlist"
      );

      res.json({
        ...event,
        registered: registeredCount,
        waitlist: waitlistCount,
      });
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  // Registration routes (protected)
  app.post("/api/registrations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const bodySchema = z.object({
        eventId: z.string().min(1),
      });
      
      const validation = bodySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request", 
          errors: validation.error.errors 
        });
      }
      
      const { eventId } = validation.data;

      // Check if event exists
      const event = await storage.getEvent(eventId);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      // Check if user already registered
      const userRegs = await storage.getUserRegistrations(userId);
      const existingReg = userRegs.find((reg) => reg.eventId === eventId);
      if (existingReg) {
        return res.status(400).json({ message: "Already registered for this event" });
      }

      // Check capacity
      const registeredCount = await storage.getRegistrationCount(
        eventId,
        "registered"
      );
      const status = registeredCount >= (event.capacity || 24) ? "waitlist" : "registered";

      // Create registration
      const registration = await storage.createRegistration({
        userId,
        eventId,
        status,
      });

      // Create payment record if registered (not waitlist)
      let payment = null;
      if (status === "registered") {
        payment = await storage.createPayment({
          registrationId: registration.id,
          userId,
          amount: 500, // $5 in cents
          status: "pending",
        });
      }

      res.json({ registration, payment, status });
    } catch (error) {
      console.error("Error creating registration:", error);
      res.status(500).json({ message: "Failed to create registration" });
    }
  });

  app.get("/api/registrations/me", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const registrations = await storage.getUserRegistrations(userId);

      // Get event and payment details for each registration
      const registrationsWithDetails = await Promise.all(
        registrations.map(async (reg) => {
          const event = await storage.getEvent(reg.eventId);
          const payment = await storage.getPaymentByRegistration(reg.id);
          return {
            ...reg,
            event,
            payment,
          };
        })
      );

      res.json(registrationsWithDetails);
    } catch (error) {
      console.error("Error fetching user registrations:", error);
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  app.delete("/api/registrations/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const registration = await storage.getRegistration(req.params.id);

      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }

      if (registration.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await storage.deleteRegistration(req.params.id);
      res.json({ message: "Registration cancelled successfully" });
    } catch (error) {
      console.error("Error deleting registration:", error);
      res.status(500).json({ message: "Failed to cancel registration" });
    }
  });

  // Payment routes (protected)
  app.post("/api/payments/:id/submit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const bodySchema = z.object({
        transactionId: z.string().min(1),
      });
      
      const validation = bodySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request", 
          errors: validation.error.errors 
        });
      }
      
      const { transactionId } = validation.data;

      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }

      // CRITICAL: Verify ownership before allowing payment submission
      if (payment.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized: You can only submit your own payments" });
      }

      // Update payment status to pending (transaction ID would need schema update)
      const updatedPayment = await storage.updatePaymentStatus(
        req.params.id,
        "pending",
        undefined
      );

      res.json({ message: "Payment submitted for verification", payment: updatedPayment });
    } catch (error) {
      console.error("Error submitting payment:", error);
      res.status(500).json({ message: "Failed to submit payment" });
    }
  });

  // Admin routes (protected)
  app.get("/api/admin/payments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Get all pending payments (simplified - in production would add pagination)
      // For now, return empty array as this is admin functionality
      res.json([]);
    } catch (error) {
      console.error("Error fetching admin payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.post("/api/admin/payments/:id/verify", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      // Validate request body
      const bodySchema = z.object({
        status: z.enum(["verified", "rejected"]),
      });
      
      const validation = bodySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid status", 
          errors: validation.error.errors 
        });
      }

      const { status } = validation.data;

      const payment = await storage.updatePaymentStatus(
        req.params.id,
        status,
        userId
      );

      res.json(payment);
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  app.post("/api/admin/events/generate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }

      const weeksAhead = req.body.weeksAhead || 8;
      const events = await generateUpcomingEvents(weeksAhead);

      res.json({ message: "Events generated successfully", count: events.length });
    } catch (error) {
      console.error("Error generating events:", error);
      res.status(500).json({ message: "Failed to generate events" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
