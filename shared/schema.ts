import { pgTable, text, serial, integer, timestamp, boolean, json, uuid, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'manager', 'planner', 'trade', 'viewer']);
export const taskStatusEnum = pgEnum('task_status', ['planned', 'ready', 'in_progress', 'quality_check', 'completed', 'delayed']);
export const constraintStatusEnum = pgEnum('constraint_status', ['blocked', 'in_progress', 'resolved']);
export const constraintTypeEnum = pgEnum('constraint_type', ['labor', 'material', 'design', 'permit', 'predecessor', 'access', 'tools', 'environment', 'other']);
export const readinessStatusEnum = pgEnum('readiness_status', ['not_ready', 'at_risk', 'ready']);

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  role: userRoleEnum("role").notNull().default("viewer"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Projects table
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project members linking table
export const projectMembers = pgTable("project_members", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: 'cascade' }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: userRoleEnum("role").notNull(),
});

// Phases table
export const phases = pgTable("phases", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  order: integer("order").notNull(),
});

// Trades table
export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").notNull(),
});

// Tasks table
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: 'cascade' }),
  phaseId: integer("phase_id").references(() => phases.id),
  name: text("name").notNull(),
  description: text("description"),
  tradeId: integer("trade_id").references(() => trades.id),
  assignedTo: text("assigned_to"),
  plannedStart: timestamp("planned_start"),
  plannedEnd: timestamp("planned_end"),
  actualStart: timestamp("actual_start"),
  actualEnd: timestamp("actual_end"),
  duration: integer("duration").notNull(),
  status: taskStatusEnum("status").notNull().default("planned"),
  readinessPercentage: integer("readiness_percentage").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Task Dependencies
export const taskDependencies = pgTable("task_dependencies", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  dependsOnTaskId: integer("depends_on_task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
});

// Make-ready process types
export const makeReadyProcessTypes = pgTable("make_ready_process_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  color: text("color").notNull(),
});

// Make-ready workflows
export const makeReadyWorkflows = pgTable("make_ready_workflows", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  steps: json("steps").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Make-ready checklist items
export const makeReadyChecklist = pgTable("make_ready_checklist", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  processTypeId: integer("process_type_id").notNull().references(() => makeReadyProcessTypes.id),
  description: text("description").notNull(),
  status: readinessStatusEnum("status").notNull().default("not_ready"),
  completionPercentage: integer("completion_percentage").notNull().default(0),
  assignedTo: text("assigned_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Constraints
export const constraints = pgTable("constraints", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  description: text("description").notNull(),
  type: constraintTypeEnum("type").notNull(),
  status: constraintStatusEnum("status").notNull().default("blocked"),
  assignedTo: text("assigned_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  dueDate: timestamp("due_date"),
  resolution: text("resolution"),
});

// Weekly commitments
export const commitments = pgTable("commitments", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  userId: integer("user_id").notNull().references(() => users.id),
  committedStart: timestamp("committed_start").notNull(),
  committedEnd: timestamp("committed_end").notNull(),
  status: taskStatusEnum("status").notNull().default("planned"),
  completed: boolean("completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Variance logs
export const varianceLogs = pgTable("variance_logs", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  date: timestamp("date").notNull(),
  reason: text("reason").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPhaseSchema = createInsertSchema(phases).omit({ id: true });
export const insertTradeSchema = createInsertSchema(trades).omit({ id: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTaskDependencySchema = createInsertSchema(taskDependencies).omit({ id: true });
export const insertMakeReadyProcessTypeSchema = createInsertSchema(makeReadyProcessTypes).omit({ id: true });
export const insertMakeReadyWorkflowSchema = createInsertSchema(makeReadyWorkflows).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMakeReadyChecklistSchema = createInsertSchema(makeReadyChecklist).omit({ id: true, createdAt: true, updatedAt: true });
export const insertConstraintSchema = createInsertSchema(constraints).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCommitmentSchema = createInsertSchema(commitments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertVarianceLogSchema = createInsertSchema(varianceLogs).omit({ id: true, createdAt: true });

// Define types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Phase = typeof phases.$inferSelect;
export type InsertPhase = z.infer<typeof insertPhaseSchema>;

export type Trade = typeof trades.$inferSelect;
export type InsertTrade = z.infer<typeof insertTradeSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type TaskDependency = typeof taskDependencies.$inferSelect;
export type InsertTaskDependency = z.infer<typeof insertTaskDependencySchema>;

export type MakeReadyProcessType = typeof makeReadyProcessTypes.$inferSelect;
export type InsertMakeReadyProcessType = z.infer<typeof insertMakeReadyProcessTypeSchema>;

export type MakeReadyWorkflow = typeof makeReadyWorkflows.$inferSelect;
export type InsertMakeReadyWorkflow = z.infer<typeof insertMakeReadyWorkflowSchema>;

export type MakeReadyChecklist = typeof makeReadyChecklist.$inferSelect;
export type InsertMakeReadyChecklist = z.infer<typeof insertMakeReadyChecklistSchema>;

export type Constraint = typeof constraints.$inferSelect;
export type InsertConstraint = z.infer<typeof insertConstraintSchema>;

export type Commitment = typeof commitments.$inferSelect;
export type InsertCommitment = z.infer<typeof insertCommitmentSchema>;

export type VarianceLog = typeof varianceLogs.$inferSelect;
export type InsertVarianceLog = z.infer<typeof insertVarianceLogSchema>;
