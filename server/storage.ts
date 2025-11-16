import {
  users,
  events,
  registrations,
  payments,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type Registration,
  type InsertRegistration,
  type Payment,
  type InsertPayment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations - REQUIRED for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Event operations
  createEvent(event: InsertEvent): Promise<Event>;
  getEvent(id: string): Promise<Event | undefined>;
  getUpcomingEvents(limit?: number): Promise<Event[]>;
  getEventsByDateRange(startDate: Date, endDate: Date): Promise<Event[]>;

  // Registration operations
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  getRegistration(id: string): Promise<Registration | undefined>;
  getUserRegistrations(userId: string): Promise<Registration[]>;
  getEventRegistrations(eventId: string): Promise<Registration[]>;
  getRegistrationCount(eventId: string, status: string): Promise<number>;
  deleteRegistration(id: string): Promise<void>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(id: string): Promise<Payment | undefined>;
  getUserPayments(userId: string): Promise<Payment[]>;
  updatePaymentStatus(
    id: string,
    status: string,
    verifiedBy?: string
  ): Promise<Payment>;
  getPaymentByRegistration(registrationId: string): Promise<Payment | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations - REQUIRED for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Event operations
  async createEvent(eventData: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(eventData).returning();
    return event;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async getUpcomingEvents(limit: number = 20): Promise<Event[]> {
    const now = new Date();
    return await db
      .select()
      .from(events)
      .where(gte(events.date, now))
      .orderBy(events.date)
      .limit(limit);
  }

  async getEventsByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(and(gte(events.date, startDate), lte(events.date, endDate)))
      .orderBy(events.date);
  }

  // Registration operations
  async createRegistration(
    registrationData: InsertRegistration
  ): Promise<Registration> {
    const [registration] = await db
      .insert(registrations)
      .values(registrationData)
      .returning();
    return registration;
  }

  async getRegistration(id: string): Promise<Registration | undefined> {
    const [registration] = await db
      .select()
      .from(registrations)
      .where(eq(registrations.id, id));
    return registration;
  }

  async getUserRegistrations(userId: string): Promise<Registration[]> {
    return await db
      .select()
      .from(registrations)
      .where(eq(registrations.userId, userId))
      .orderBy(desc(registrations.registeredAt));
  }

  async getEventRegistrations(eventId: string): Promise<Registration[]> {
    return await db
      .select()
      .from(registrations)
      .where(eq(registrations.eventId, eventId))
      .orderBy(registrations.registeredAt);
  }

  async getRegistrationCount(
    eventId: string,
    status: string
  ): Promise<number> {
    const result = await db
      .select()
      .from(registrations)
      .where(
        and(eq(registrations.eventId, eventId), eq(registrations.status, status))
      );
    return result.length;
  }

  async deleteRegistration(id: string): Promise<void> {
    await db.delete(registrations).where(eq(registrations.id, id));
  }

  // Payment operations
  async createPayment(paymentData: InsertPayment): Promise<Payment> {
    const [payment] = await db.insert(payments).values(paymentData).returning();
    return payment;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.id, id));
    return payment;
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt));
  }

  async updatePaymentStatus(
    id: string,
    status: string,
    verifiedBy?: string
  ): Promise<Payment> {
    const [payment] = await db
      .update(payments)
      .set({
        status,
        verifiedBy,
        verifiedAt: status === "verified" ? new Date() : null,
      })
      .where(eq(payments.id, id))
      .returning();
    return payment;
  }

  async getPaymentByRegistration(
    registrationId: string
  ): Promise<Payment | undefined> {
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.registrationId, registrationId));
    return payment;
  }
}

export const storage = new DatabaseStorage();
