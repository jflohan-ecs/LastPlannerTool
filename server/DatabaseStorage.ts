import { IStorage } from './storage';
import { db } from './db';
import { 
  User, InsertUser, users,
  Project, InsertProject, projects,
  Phase, InsertPhase, phases,
  Trade, InsertTrade, trades,
  Task, InsertTask, tasks,
  TaskDependency, InsertTaskDependency, taskDependencies,
  MakeReadyProcessType, InsertMakeReadyProcessType, makeReadyProcessTypes,
  MakeReadyWorkflow, InsertMakeReadyWorkflow, makeReadyWorkflows,
  MakeReadyChecklist, InsertMakeReadyChecklist, makeReadyChecklist,
  Constraint, InsertConstraint, constraints,
  Commitment, InsertCommitment, commitments,
  VarianceLog, InsertVarianceLog, varianceLogs,
  Milestone, InsertMilestone, milestones,
  PullSession, InsertPullSession, pullSessions,
  PullTask, InsertPullTask, pullTasks,
  TaskPrerequisite, InsertTaskPrerequisite, taskPrerequisites
} from '@shared/schema';
import { eq, and, between, inArray } from 'drizzle-orm';

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [createdUser] = await db.insert(users).values(user).returning();
    return createdUser;
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects);
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [createdProject] = await db.insert(projects).values(project).returning();
    return createdProject;
  }

  async updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined> {
    const [updatedProject] = await db
      .update(projects)
      .set(project)
      .where(eq(projects.id, id))
      .returning();
    return updatedProject;
  }

  async deleteProject(id: number): Promise<boolean> {
    const result = await db.delete(projects).where(eq(projects.id, id));
    return true; // In Postgres, if no error is thrown, the operation succeeded
  }

  // Phases
  async getPhasesByProject(projectId: number): Promise<Phase[]> {
    return await db
      .select()
      .from(phases)
      .where(eq(phases.projectId, projectId));
  }

  async createPhase(phase: InsertPhase): Promise<Phase> {
    const [createdPhase] = await db.insert(phases).values(phase).returning();
    return createdPhase;
  }

  // Trades
  async getTrades(): Promise<Trade[]> {
    return await db.select().from(trades);
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const [createdTrade] = await db.insert(trades).values(trade).returning();
    return createdTrade;
  }

  // Tasks
  async getTasks(projectId: number): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.projectId, projectId));
  }

  async getTasksByPhase(phaseId: number): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.phaseId, phaseId));
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [createdTask] = await db.insert(tasks).values(task).returning();
    return createdTask;
  }

  async updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined> {
    const [updatedTask] = await db
      .update(tasks)
      .set(task)
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async deleteTask(id: number): Promise<boolean> {
    await db.delete(tasks).where(eq(tasks.id, id));
    return true;
  }

  // Task Dependencies
  async getTaskDependencies(taskId: number): Promise<TaskDependency[]> {
    return await db
      .select()
      .from(taskDependencies)
      .where(eq(taskDependencies.taskId, taskId));
  }

  async createTaskDependency(dependency: InsertTaskDependency): Promise<TaskDependency> {
    const [createdDependency] = await db
      .insert(taskDependencies)
      .values(dependency)
      .returning();
    return createdDependency;
  }

  // Make-Ready Process Types
  async getMakeReadyProcessTypes(): Promise<MakeReadyProcessType[]> {
    return await db.select().from(makeReadyProcessTypes);
  }

  async createMakeReadyProcessType(processType: InsertMakeReadyProcessType): Promise<MakeReadyProcessType> {
    const [createdProcessType] = await db
      .insert(makeReadyProcessTypes)
      .values(processType)
      .returning();
    return createdProcessType;
  }

  // Make-Ready Workflows
  async getMakeReadyWorkflowsByTask(taskId: number): Promise<MakeReadyWorkflow[]> {
    return await db
      .select()
      .from(makeReadyWorkflows)
      .where(eq(makeReadyWorkflows.taskId, taskId));
  }

  async createMakeReadyWorkflow(workflow: InsertMakeReadyWorkflow): Promise<MakeReadyWorkflow> {
    const [createdWorkflow] = await db
      .insert(makeReadyWorkflows)
      .values(workflow)
      .returning();
    return createdWorkflow;
  }

  async updateMakeReadyWorkflow(id: number, workflow: Partial<InsertMakeReadyWorkflow>): Promise<MakeReadyWorkflow | undefined> {
    const [updatedWorkflow] = await db
      .update(makeReadyWorkflows)
      .set(workflow)
      .where(eq(makeReadyWorkflows.id, id))
      .returning();
    return updatedWorkflow;
  }

  // Make-Ready Checklist
  async getMakeReadyChecklistByTask(taskId: number): Promise<MakeReadyChecklist[]> {
    return await db
      .select()
      .from(makeReadyChecklist)
      .where(eq(makeReadyChecklist.taskId, taskId));
  }

  async createMakeReadyChecklist(checklist: InsertMakeReadyChecklist): Promise<MakeReadyChecklist> {
    const [createdChecklist] = await db
      .insert(makeReadyChecklist)
      .values(checklist)
      .returning();
    return createdChecklist;
  }

  async updateMakeReadyChecklist(id: number, checklist: Partial<InsertMakeReadyChecklist>): Promise<MakeReadyChecklist | undefined> {
    const [updatedChecklist] = await db
      .update(makeReadyChecklist)
      .set(checklist)
      .where(eq(makeReadyChecklist.id, id))
      .returning();
    return updatedChecklist;
  }

  // Constraints
  async getConstraintsByProject(projectId: number): Promise<Constraint[]> {
    // Join with tasks to filter by project
    const results = await db
      .select({
        constraint: constraints
      })
      .from(constraints)
      .innerJoin(tasks, eq(constraints.taskId, tasks.id))
      .where(eq(tasks.projectId, projectId));
    
    return results.map(r => r.constraint);
  }

  async getConstraintsByTask(taskId: number): Promise<Constraint[]> {
    return await db
      .select()
      .from(constraints)
      .where(eq(constraints.taskId, taskId));
  }

  async createConstraint(constraint: InsertConstraint): Promise<Constraint> {
    const [createdConstraint] = await db
      .insert(constraints)
      .values(constraint)
      .returning();
    return createdConstraint;
  }

  async updateConstraint(id: number, constraint: Partial<InsertConstraint>): Promise<Constraint | undefined> {
    const [updatedConstraint] = await db
      .update(constraints)
      .set(constraint)
      .where(eq(constraints.id, id))
      .returning();
    return updatedConstraint;
  }

  // Commitments
  async getCommitmentsByProject(projectId: number): Promise<Commitment[]> {
    // Join with tasks to filter by project
    const results = await db
      .select({
        commitment: commitments
      })
      .from(commitments)
      .innerJoin(tasks, eq(commitments.taskId, tasks.id))
      .where(eq(tasks.projectId, projectId));
    
    return results.map(r => r.commitment);
  }

  async getCommitmentsByDateRange(projectId: number, startDate: Date, endDate: Date): Promise<Commitment[]> {
    // We need to join with tasks to filter by project and also filter by date range
    const results = await db
      .select({
        commitment: commitments
      })
      .from(commitments)
      .innerJoin(tasks, eq(commitments.taskId, tasks.id))
      .where(
        and(
          eq(tasks.projectId, projectId),
          between(commitments.committedStart, startDate, endDate)
        )
      );
    
    return results.map(r => r.commitment);
  }

  async createCommitment(commitment: InsertCommitment): Promise<Commitment> {
    const [createdCommitment] = await db
      .insert(commitments)
      .values(commitment)
      .returning();
    return createdCommitment;
  }

  async updateCommitment(id: number, commitment: Partial<InsertCommitment>): Promise<Commitment | undefined> {
    const [updatedCommitment] = await db
      .update(commitments)
      .set(commitment)
      .where(eq(commitments.id, id))
      .returning();
    return updatedCommitment;
  }

  // Variance Logs
  async getVarianceLogsByTask(taskId: number): Promise<VarianceLog[]> {
    return await db
      .select()
      .from(varianceLogs)
      .where(eq(varianceLogs.taskId, taskId));
  }

  async createVarianceLog(log: InsertVarianceLog): Promise<VarianceLog> {
    const [createdLog] = await db
      .insert(varianceLogs)
      .values(log)
      .returning();
    return createdLog;
  }
  
  // Milestones
  async getMilestones(projectId: number): Promise<Milestone[]> {
    return await db
      .select()
      .from(milestones)
      .where(eq(milestones.projectId, projectId));
  }
  
  async getMilestone(id: number): Promise<Milestone | undefined> {
    const [milestone] = await db
      .select()
      .from(milestones)
      .where(eq(milestones.id, id));
    return milestone;
  }
  
  async createMilestone(milestone: InsertMilestone): Promise<Milestone> {
    const [createdMilestone] = await db
      .insert(milestones)
      .values(milestone)
      .returning();
    return createdMilestone;
  }
  
  async updateMilestone(id: number, milestone: Partial<InsertMilestone>): Promise<Milestone | undefined> {
    const [updatedMilestone] = await db
      .update(milestones)
      .set(milestone)
      .where(eq(milestones.id, id))
      .returning();
    return updatedMilestone;
  }
  
  async deleteMilestone(id: number): Promise<boolean> {
    await db.delete(milestones).where(eq(milestones.id, id));
    return true;
  }

  // Pull Planning Sessions
  async getPullSessions(): Promise<PullSession[]> {
    return await db
      .select()
      .from(pullSessions);
  }

  async getPullSessionsByProject(projectId: number): Promise<PullSession[]> {
    return await db
      .select()
      .from(pullSessions)
      .where(eq(pullSessions.projectId, projectId));
  }
  
  async getPullSession(id: number): Promise<PullSession | undefined> {
    const [session] = await db
      .select()
      .from(pullSessions)
      .where(eq(pullSessions.id, id));
    return session;
  }
  
  async createPullSession(session: InsertPullSession): Promise<PullSession> {
    const [createdSession] = await db
      .insert(pullSessions)
      .values(session)
      .returning();
    return createdSession;
  }
  
  async updatePullSession(id: number, session: Partial<InsertPullSession>): Promise<PullSession | undefined> {
    const [updatedSession] = await db
      .update(pullSessions)
      .set(session)
      .where(eq(pullSessions.id, id))
      .returning();
    return updatedSession;
  }
  
  async deletePullSession(id: number): Promise<boolean> {
    await db.delete(pullSessions).where(eq(pullSessions.id, id));
    return true;
  }
  
  // Pull Planning Tasks
  async getPullTasksBySession(sessionId: number): Promise<PullTask[]> {
    return await db
      .select()
      .from(pullTasks)
      .where(eq(pullTasks.sessionId, sessionId))
      .orderBy(pullTasks.order);
  }
  
  async getPullTask(id: number): Promise<PullTask | undefined> {
    const [task] = await db
      .select()
      .from(pullTasks)
      .where(eq(pullTasks.id, id));
    return task;
  }

  async createPullTask(task: InsertPullTask): Promise<PullTask> {
    const [createdTask] = await db
      .insert(pullTasks)
      .values(task)
      .returning();
    return createdTask;
  }
  
  async updatePullTask(id: number, task: Partial<InsertPullTask>): Promise<PullTask | undefined> {
    const [updatedTask] = await db
      .update(pullTasks)
      .set(task)
      .where(eq(pullTasks.id, id))
      .returning();
    return updatedTask;
  }
  
  async deletePullTask(id: number): Promise<boolean> {
    await db.delete(pullTasks).where(eq(pullTasks.id, id));
    return true;
  }
  
  // Task Prerequisites
  async getTaskPrerequisites(taskId: number): Promise<TaskPrerequisite[]> {
    const prerequisites = await db
      .select()
      .from(taskPrerequisites)
      .where(eq(taskPrerequisites.taskId, taskId));
    
    return prerequisites;
  }
  
  async addTaskPrerequisite(
    taskId: number, 
    prerequisiteId: number, 
    relationshipType: 'finish_to_start' | 'start_to_start' | 'finish_to_finish' | 'start_to_finish' = 'finish_to_start',
    lagDays: number = 0
  ): Promise<TaskPrerequisite> {
    const [prerequisite] = await db
      .insert(taskPrerequisites)
      .values({
        taskId,
        prerequisiteId,
        relationshipType,
        lagDays
      })
      .returning();
    return prerequisite;
  }
  
  async removeTaskPrerequisite(taskId: number, prerequisiteId: number): Promise<boolean> {
    await db
      .delete(taskPrerequisites)
      .where(
        and(
          eq(taskPrerequisites.taskId, taskId),
          eq(taskPrerequisites.prerequisiteId, prerequisiteId)
        )
      );
    return true;
  }
}