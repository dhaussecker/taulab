import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const equipment = pgTable("equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  status: text("status").notNull(), // "operational", "close-maintenance", "near-maintenance"
  hours: integer("hours").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  status: text("status").notNull(), // "active", "complete", "delayed"
  totalHours: integer("total_hours").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  expectedEndDate: text("expected_end_date"),
  notes: text("notes"),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobWorkers = pgTable("job_workers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id),
  name: text("name").notNull(),
  hours: integer("hours").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const jobEquipment = pgTable("job_equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => jobs.id),
  equipmentId: varchar("equipment_id").notNull().references(() => equipment.id),
  hours: integer("hours").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertEquipmentSchema = createInsertSchema(equipment).omit({
  id: true,
  createdAt: true,
});

export const insertJobSchema = createInsertSchema(jobs).omit({
  id: true,
  createdAt: true,
});

export const insertJobWorkerSchema = createInsertSchema(jobWorkers).omit({
  id: true,
  createdAt: true,
});

export const insertJobEquipmentSchema = createInsertSchema(jobEquipment).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type Equipment = typeof equipment.$inferSelect;
export type Job = typeof jobs.$inferSelect;
export type JobWorker = typeof jobWorkers.$inferSelect;
export type JobEquipment = typeof jobEquipment.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type InsertJobWorker = z.infer<typeof insertJobWorkerSchema>;
export type InsertJobEquipment = z.infer<typeof insertJobEquipmentSchema>;

// Equipment maintenance record types
export const maintenanceRecords = pgTable("maintenance_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull().references(() => equipment.id),
  date: text("date").notNull(),
  type: text("type").notNull(), // 'routine', 'repair', 'inspection'
  description: text("description").notNull(),
  cost: integer("cost"), // Cost in cents
  performedBy: text("performed_by"),
  nextMaintenanceDate: text("next_maintenance_date"),
  pictures: jsonb("pictures"), // Array of image URLs
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMaintenanceRecordSchema = createInsertSchema(maintenanceRecords).omit({
  id: true,
  createdAt: true,
});

export type MaintenanceRecord = typeof maintenanceRecords.$inferSelect;
export type InsertMaintenanceRecord = z.infer<typeof insertMaintenanceRecordSchema>;

// Custom columns for tables
export const customColumns = pgTable("custom_columns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tableType: text("table_type").notNull(), // 'equipment' or 'jobs'
  columnName: text("column_name").notNull(),
  columnType: text("column_type").notNull().default('text'), // 'text', 'number', 'date', 'boolean'
  isVisible: integer("is_visible").notNull().default(1), // 1 = visible, 0 = hidden
  columnOrder: integer("column_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customColumnData = pgTable("custom_column_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  columnId: varchar("column_id").notNull().references(() => customColumns.id),
  recordId: varchar("record_id").notNull(), // equipment.id or job.id
  value: text("value"), // stored as string, parsed based on column type
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCustomColumnSchema = createInsertSchema(customColumns).omit({
  id: true,
  createdAt: true,
});

export const insertCustomColumnDataSchema = createInsertSchema(customColumnData).omit({
  id: true,
  createdAt: true,
});

export type CustomColumn = typeof customColumns.$inferSelect;
export type CustomColumnData = typeof customColumnData.$inferSelect;
export type InsertCustomColumn = z.infer<typeof insertCustomColumnSchema>;
export type InsertCustomColumnData = z.infer<typeof insertCustomColumnDataSchema>;

// Custom views for saving filtered table configurations
export const customViews = pgTable("custom_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  tableType: text("table_type").notNull(), // 'equipment' or 'jobs'
  filters: text("filters").notNull(), // JSON string of filter configuration
  columnVisibility: text("column_visibility"), // JSON string of column visibility settings
  sortBy: text("sort_by"),
  sortOrder: text("sort_order"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCustomViewSchema = createInsertSchema(customViews).omit({
  id: true,
  createdAt: true,
});

export type CustomView = typeof customViews.$inferSelect;
export type InsertCustomView = z.infer<typeof insertCustomViewSchema>;

// Extended types for frontend
export type JobWithDetails = Job & {
  workers: JobWorker[];
  equipment: (JobEquipment & { equipmentName: string })[];
  customData?: { [columnId: string]: string };
};

export type EquipmentWithMaintenance = Equipment & {
  maintenanceHistory: MaintenanceRecord[];
  nextMaintenanceDue: string | null;
  customData?: { [columnId: string]: string };
};

export type EquipmentWithCustomData = Equipment & {
  customData?: { [columnId: string]: string };
};

export type JobWithCustomData = Job & {
  customData?: { [columnId: string]: string };
};
