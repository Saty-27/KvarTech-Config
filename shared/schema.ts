import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Editor Element Types
export type ElementType = "text" | "image" | "video" | "marquee";

export interface EditorElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
  src?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: "left" | "center" | "right";
  textDecoration?: string;
  color?: string;
  backgroundColor?: string;
  direction?: "left" | "right";
  zIndex: number;
}

export interface EditorPage {
  id: string;
  name: string;
  order: number;
  duration: number;
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage?: string;
  elements: EditorElement[];
}

export interface EditorProject {
  id: string;
  name: string;
  pages: EditorPage[];
  currentPageId: string;
}

// Zod schemas for validation
export const elementSchema = z.object({
  id: z.string(),
  type: z.enum(["text", "image", "video", "marquee"]),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  content: z.string().optional(),
  src: z.string().optional(),
  fontSize: z.number().optional(),
  fontFamily: z.string().optional(),
  fontWeight: z.string().optional(),
  fontStyle: z.string().optional(),
  textAlign: z.enum(["left", "center", "right"]).optional(),
  textDecoration: z.string().optional(),
  color: z.string().optional(),
  backgroundColor: z.string().optional(),
  direction: z.enum(["left", "right"]).optional(),
  zIndex: z.number(),
});

export const pageSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number(),
  duration: z.number(),
  width: z.number(),
  height: z.number(),
  backgroundColor: z.string(),
  backgroundImage: z.string().optional(),
  elements: z.array(elementSchema),
});

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  pages: z.array(pageSchema),
  currentPageId: z.string(),
});

export const insertPageSchema = pageSchema.omit({ id: true });
export const insertElementSchema = elementSchema.omit({ id: true });

export type InsertPage = z.infer<typeof insertPageSchema>;
export type InsertElement = z.infer<typeof insertElementSchema>;
