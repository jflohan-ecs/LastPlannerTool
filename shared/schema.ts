import { pgTable, text, serial, integer, timestamp, boolean, json, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'manager', 'planner', 'trade', 'viewer']);
export const taskStatusEnum = pgEnum('task_status', ['planned', 'ready', 'in_progress', 'quality_check', 'completed', 'delayed']);
export const constraintStatusEnum = pgEnum('constraint_status', ['blocked', 'in_progress', 'resolved']);
export const constraintTypeEnum = pgEnum('constraint_type', ['labor', 'material', 'design', 'permit', 'predecessor', 'access', 'tools', 'environment', 'other']);
export const readinessStatusEnum = pgEnum('readiness_status', ['not_ready', 'at_risk', 'ready']);
export const milestoneStatusEnum = pgEnum('milestone_status', ['planned', 'in_progress', 'completed', 'delayed', 'at_risk']);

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
  priority: integer("priority").default(0),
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

// Make-ready process type categories enum
export const processTypeCategoryEnum = pgEnum('process_type_category', ['design_planning', 'manufacturing_construction']);

// Make-ready process types
export const makeReadyProcessTypes = pgTable("make_ready_process_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  color: text("color").notNull(),
  category: processTypeCategoryEnum("category").notNull().default("manufacturing_construction"),
  order: integer("order").notNull().default(0),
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

// Milestones table
export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  description: text("description"),
  date: timestamp("date").notNull(),
  status: milestoneStatusEnum("status").notNull().default("planned"),
  color: text("color"),
  priority: integer("priority").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Define insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
// Create base schema then modify it to handle date strings
const baseProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true, updatedAt: true });

// Extend with custom date handling
export const insertProjectSchema = baseProjectSchema.extend({
  startDate: z.coerce.date(),
  endDate: z.coerce.date()
});
// Create base phase schema then modify for date handling
const basePhaseSchema = createInsertSchema(phases).omit({ id: true });

// Extend with custom date handling
export const insertPhaseSchema = basePhaseSchema.extend({
  startDate: z.coerce.date(),
  endDate: z.coerce.date()
});
export const insertTradeSchema = createInsertSchema(trades).omit({ id: true });
// Create base task schema
const baseTaskSchema = createInsertSchema(tasks).omit({ id: true, createdAt: true, updatedAt: true });

// Extend with custom date handling
export const insertTaskSchema = baseTaskSchema.extend({
  plannedStartDate: z.coerce.date(),
  plannedEndDate: z.coerce.date(),
  actualStartDate: z.coerce.date().optional(),
  actualEndDate: z.coerce.date().optional()
});
export const insertTaskDependencySchema = createInsertSchema(taskDependencies).omit({ id: true });
export const insertMakeReadyProcessTypeSchema = createInsertSchema(makeReadyProcessTypes).omit({ id: true });
export const insertMakeReadyWorkflowSchema = createInsertSchema(makeReadyWorkflows).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMakeReadyChecklistSchema = createInsertSchema(makeReadyChecklist).omit({ id: true, createdAt: true, updatedAt: true });
export const insertConstraintSchema = createInsertSchema(constraints).omit({ id: true, createdAt: true, updatedAt: true }).extend({
  dueDate: z.coerce.date().optional()
});
export const insertCommitmentSchema = createInsertSchema(commitments).omit({ id: true, createdAt: true, updatedAt: true });
export const insertVarianceLogSchema = createInsertSchema(varianceLogs).omit({ id: true, createdAt: true });

// Create base milestone schema
const baseMilestoneSchema = createInsertSchema(milestones).omit({ id: true, createdAt: true, updatedAt: true });

// Extend with custom date handling
export const insertMilestoneSchema = baseMilestoneSchema.extend({
  date: z.coerce.date()
});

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

export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;

// Define relations
export const usersRelations = relations(users, ({ many }) => ({
  projectMembers: many(projectMembers),
  commitments: many(commitments)
}));

export const projectsRelations = relations(projects, ({ many }) => ({
  phases: many(phases),
  tasks: many(tasks),
  projectMembers: many(projectMembers),
  milestones: many(milestones),
  pullSessions: many(pullSessions)
}));

export const projectMembersRelations = relations(projectMembers, ({ one }) => ({
  project: one(projects, {
    fields: [projectMembers.projectId],
    references: [projects.id]
  }),
  user: one(users, {
    fields: [projectMembers.userId],
    references: [users.id]
  })
}));

export const phasesRelations = relations(phases, ({ one, many }) => ({
  project: one(projects, {
    fields: [phases.projectId],
    references: [projects.id]
  }),
  tasks: many(tasks)
}));

export const tradesRelations = relations(trades, ({ many }) => ({
  tasks: many(tasks)
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id]
  }),
  phase: one(phases, {
    fields: [tasks.phaseId],
    references: [phases.id]
  }),
  trade: one(trades, {
    fields: [tasks.tradeId],
    references: [trades.id]
  }),
  dependencies: many(taskDependencies, { relationName: 'task_dependencies' }),
  dependents: many(taskDependencies, { relationName: 'dependent_tasks' }),
  makeReadyWorkflows: many(makeReadyWorkflows),
  makeReadyChecklist: many(makeReadyChecklist),
  constraints: many(constraints),
  commitments: many(commitments),
  varianceLogs: many(varianceLogs)
}));

export const taskDependenciesRelations = relations(taskDependencies, ({ one }) => ({
  task: one(tasks, {
    fields: [taskDependencies.taskId],
    references: [tasks.id],
    relationName: 'task_dependencies'
  }),
  dependsOn: one(tasks, {
    fields: [taskDependencies.dependsOnTaskId],
    references: [tasks.id],
    relationName: 'dependent_tasks'
  })
}));

export const makeReadyProcessTypesRelations = relations(makeReadyProcessTypes, ({ many }) => ({
  checklistItems: many(makeReadyChecklist)
}));

export const makeReadyWorkflowsRelations = relations(makeReadyWorkflows, ({ one }) => ({
  task: one(tasks, {
    fields: [makeReadyWorkflows.taskId],
    references: [tasks.id]
  })
}));

export const makeReadyChecklistRelations = relations(makeReadyChecklist, ({ one }) => ({
  task: one(tasks, {
    fields: [makeReadyChecklist.taskId],
    references: [tasks.id]
  }),
  processType: one(makeReadyProcessTypes, {
    fields: [makeReadyChecklist.processTypeId],
    references: [makeReadyProcessTypes.id]
  })
}));

export const constraintsRelations = relations(constraints, ({ one }) => ({
  task: one(tasks, {
    fields: [constraints.taskId],
    references: [tasks.id]
  })
}));

export const commitmentsRelations = relations(commitments, ({ one }) => ({
  task: one(tasks, {
    fields: [commitments.taskId],
    references: [tasks.id]
  }),
  user: one(users, {
    fields: [commitments.userId],
    references: [users.id]
  })
}));

export const varianceLogsRelations = relations(varianceLogs, ({ one }) => ({
  task: one(tasks, {
    fields: [varianceLogs.taskId],
    references: [tasks.id]
  })
}));

export const milestonesRelations = relations(milestones, ({ one, many }) => ({
  project: one(projects, {
    fields: [milestones.projectId],
    references: [projects.id]
  }),
  pullSessions: many(pullSessions)
}));

// Pull Planning schemas

// Pull planning session enum
export const pullSessionStatusEnum = pgEnum('pull_session_status', ['draft', 'in_progress', 'completed']);

// Pull task status enum
export const pullTaskStatusEnum = pgEnum('pull_task_status', ['not_started', 'in_progress', 'completed', 'blocked']);

// Pull planning time horizon enum
export const planningHorizonEnum = pgEnum('planning_horizon', ['phase_planning', 'lookahead_6week', 'lookahead_2week', 'weekly_work_plan', 'daily_planning']);

// PPC status enum (Percent Plan Complete)
export const ppcStatusEnum = pgEnum('ppc_status', ['completed', 'completed_with_backlog', 'ongoing', 'incomplete']);

// Pull planning session schema
export const pullSessions = pgTable("pull_sessions", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  targetDate: timestamp("target_date").notNull(),
  description: text("description"),
  milestoneId: integer("milestone_id").references(() => milestones.id),
  status: pullSessionStatusEnum("status").notNull().default("draft"),
  timeHorizon: planningHorizonEnum("time_horizon").notNull().default("weekly_work_plan"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pull task schema
// Task relationship type enum
export const taskRelationshipTypeEnum = pgEnum('task_relationship_type', [
  'finish_to_start',   // Default: Previous task must finish before next can start
  'start_to_start',    // Tasks can start simultaneously
  'finish_to_finish',  // Tasks must finish together
  'start_to_finish'    // Unusual: Next task cannot finish until previous task starts
]);

// Task discipline/function enum
export const taskDisciplineEnum = pgEnum('task_discipline', [
  'architecture',
  'structural',
  'mechanical',
  'electrical',
  'plumbing',
  'civil',
  'landscape',
  'interior_design',
  'general_contractor',
  'project_management',
  'safety',
  'quality_control',
  'procurement',
  'logistics',
  'other'
]);

export const pullTasks = pgTable("pull_tasks", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => pullSessions.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  duration: integer("duration").notNull().default(1),
  responsible: text("responsible").notNull(),
  status: pullTaskStatusEnum("status").notNull().default("not_started"),
  description: text("description"),
  order: integer("order").notNull().default(0),
  color: text("color"),
  // Add trade and discipline fields for better task categorization
  tradeId: integer("trade_id").references(() => trades.id),
  discipline: taskDisciplineEnum("discipline"),
  function: text("function"),
  scheduledStartDate: timestamp("scheduled_start_date"),
  scheduledEndDate: timestamp("scheduled_end_date"),
  actualStartDate: timestamp("actual_start_date"),
  actualEndDate: timestamp("actual_end_date"),
  completionPercentage: integer("completion_percentage").default(0),
  ppcStatus: ppcStatusEnum("ppc_status"),
  variance: integer("variance").default(0),
  varianceReason: text("variance_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Task prerequisites (dependencies)
export const taskPrerequisites = pgTable("task_prerequisites", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => pullTasks.id, { onDelete: 'cascade' }),
  prerequisiteId: integer("prerequisite_id").notNull().references(() => pullTasks.id, { onDelete: 'cascade' }),
  // Add relationship type for more detailed task dependencies
  relationshipType: taskRelationshipTypeEnum("relationship_type").notNull().default("finish_to_start"),
  // Optional lag time in days 
  lagDays: integer("lag_days").default(0),
  createdAt: timestamp("created_at").defaultNow()
});

// Define insert schemas
// Create base pull session schema
const basePullSessionSchema = createInsertSchema(pullSessions).omit({ id: true, createdAt: true, updatedAt: true });

// Extend with custom date handling
export const insertPullSessionSchema = basePullSessionSchema.extend({
  targetDate: z.coerce.date(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  timeHorizon: z.enum(['phase_planning', 'lookahead_6week', 'lookahead_2week', 'weekly_work_plan', 'daily_planning']).default('weekly_work_plan')
});

export const insertPullTaskSchema = createInsertSchema(pullTasks)
  .omit({ id: true, createdAt: true, updatedAt: true })
  .extend({
    scheduledStartDate: z.coerce.date().optional(),
    scheduledEndDate: z.coerce.date().optional(),
    actualStartDate: z.coerce.date().optional(),
    actualEndDate: z.coerce.date().optional(),
    ppcStatus: z.enum(['completed', 'completed_with_backlog', 'ongoing', 'incomplete']).optional()
  });
export const insertTaskPrerequisiteSchema = createInsertSchema(taskPrerequisites).omit({ id: true, createdAt: true });

// Define types
export type PullSession = typeof pullSessions.$inferSelect;
export type InsertPullSession = z.infer<typeof insertPullSessionSchema>;

export type PullTask = typeof pullTasks.$inferSelect;
export type InsertPullTask = z.infer<typeof insertPullTaskSchema>;

export type TaskPrerequisite = typeof taskPrerequisites.$inferSelect;
export type InsertTaskPrerequisite = z.infer<typeof insertTaskPrerequisiteSchema>;

// Define relations
export const pullSessionsRelations = relations(pullSessions, ({ one, many }) => ({
  project: one(projects, {
    fields: [pullSessions.projectId],
    references: [projects.id]
  }),
  milestone: one(milestones, {
    fields: [pullSessions.milestoneId],
    references: [milestones.id]
  }),
  tasks: many(pullTasks)
}));

export const pullTasksRelations = relations(pullTasks, ({ one, many }) => ({
  session: one(pullSessions, {
    fields: [pullTasks.sessionId],
    references: [pullSessions.id]
  }),
  prerequisites: many(taskPrerequisites, { relationName: 'task_prerequisites' }),
  successors: many(taskPrerequisites, { relationName: 'task_successors' })
}));

export const taskPrerequisitesRelations = relations(taskPrerequisites, ({ one }) => ({
  task: one(pullTasks, {
    fields: [taskPrerequisites.taskId],
    references: [pullTasks.id],
    relationName: 'task_prerequisites'
  }),
  prerequisite: one(pullTasks, {
    fields: [taskPrerequisites.prerequisiteId],
    references: [pullTasks.id],
    relationName: 'task_successors'
  })
}));
