import { pgTable, serial, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const footfallLogsTable = pgTable("footfall_logs", {
  id: serial("id").primaryKey(),
  gender: varchar("gender", { length: 10 }).notNull(),
  age: integer("age").notNull(),
  detectedAt: timestamp("detected_at").defaultNow().notNull(),
});

export const insertFootfallLogSchema = createInsertSchema(footfallLogsTable).omit({ id: true, detectedAt: true });

export type InsertFootfallLog = z.infer<typeof insertFootfallLogSchema>;
export type FootfallLog = typeof footfallLogsTable.$inferSelect;
