import {
  pgTable,
  text,
  integer,
  boolean,
  serial,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const campaignsTable = pgTable("campaigns", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  location: text("location").notNull(),
  organizer: text("organizer").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  goalAmount: integer("goal_amount").notNull(),
  baseRaisedAmount: integer("base_raised_amount").notNull(),
  raisedAmount: integer("raised_amount").notNull(),
  deadlineAt: timestamp("deadline_at", { withTimezone: true }).notNull(),
  baseHoursRemaining: integer("base_hours_remaining").notNull(),
  isAllOrNothing: boolean("is_all_or_nothing").notNull().default(true),
  isZakatVerified: boolean("is_zakat_verified").notNull().default(false),
  zakatCategory: text("zakat_category"),
  seatPrice: integer("seat_price").notNull(),
  totalSeats: integer("total_seats").notNull(),
  status: text("status").notNull().default("active"),
  sourceMode: text("source_mode").notNull().default("demo"),
  externalUrl: text("external_url"),
  imageCategory: text("image_category").notNull().default("general"),
  rescuedAt: timestamp("rescued_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const seatClaimsTable = pgTable("seat_claims", {
  id: serial("id").primaryKey(),
  campaignId: text("campaign_id")
    .notNull()
    .references(() => campaignsTable.id, { onDelete: "cascade" }),
  seatNumber: integer("seat_number").notNull(),
  donorName: text("donor_name").notNull(),
  donorInitials: text("donor_initials").notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  amount: integer("amount").notNull(),
  duaMessage: text("dua_message"),
  claimType: text("claim_type").notNull().default("squad_seat"),
  transactionId: text("transaction_id"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const receiptsTable = pgTable("receipts", {
  id: serial("id").primaryKey(),
  transactionId: text("transaction_id").notNull().unique(),
  campaignId: text("campaign_id").notNull(),
  campaignTitle: text("campaign_title").notNull(),
  donorDisplayName: text("donor_display_name").notNull(),
  amount: integer("amount").notNull(),
  seatsClaimed: integer("seats_claimed").notNull(),
  givingTag: text("giving_tag").notNull(),
  paymentProvider: text("payment_provider").notNull(),
  paymentMode: text("payment_mode").notNull(),
  status: text("status").notNull().default("verified"),
  cardLast4: text("card_last4"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCampaignSchema = createInsertSchema(campaignsTable).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type CampaignRow = typeof campaignsTable.$inferSelect;

export const insertSeatClaimSchema = createInsertSchema(seatClaimsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertSeatClaim = z.infer<typeof insertSeatClaimSchema>;
export type SeatClaimRow = typeof seatClaimsTable.$inferSelect;

export const insertReceiptSchema = createInsertSchema(receiptsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertReceipt = z.infer<typeof insertReceiptSchema>;
export type ReceiptRow = typeof receiptsTable.$inferSelect;
