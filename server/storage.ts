import {
  users,
  projects,
  phases,
  tasks,
  constraints,
  makeReadyProcessTypes,
  makeReadyWorkflows,
  makeReadyChecklist,
  commitments,
  varianceLogs,
  taskDependencies,
  trades,
  projectMembers,
  milestones,
  pullSessions,
  pullTasks,
  taskPrerequisites,
  type User,
  type InsertUser,
  type Project,
  type InsertProject,
  type Phase,
  type InsertPhase,
  type Task,
  type InsertTask,
  type Constraint,
  type InsertConstraint,
  type MakeReadyProcessType,
  type InsertMakeReadyProcessType,
  type MakeReadyWorkflow,
  type InsertMakeReadyWorkflow,
  type MakeReadyChecklist,
  type InsertMakeReadyChecklist,
  type Commitment,
  type InsertCommitment,
  type VarianceLog,
  type InsertVarianceLog,
  type TaskDependency,
  type InsertTaskDependency,
  type Trade,
  type InsertTrade,
  type Milestone,
  type InsertMilestone,
  type PullSession,
  type InsertPullSession,
  type PullTask,
  type InsertPullTask,
  type TaskPrerequisite,
  type InsertTaskPrerequisite
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<boolean>;
  
  // Phases
  getPhasesByProject(projectId: number): Promise<Phase[]>;
  createPhase(phase: InsertPhase): Promise<Phase>;
  
  // Trades
  getTrades(): Promise<Trade[]>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  
  // Tasks
  getTasks(projectId: number): Promise<Task[]>;
  getTasksByPhase(phaseId: number): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<boolean>;
  
  // Task Dependencies
  getTaskDependencies(taskId: number): Promise<TaskDependency[]>;
  createTaskDependency(dependency: InsertTaskDependency): Promise<TaskDependency>;
  
  // Make-Ready Process Types
  getMakeReadyProcessTypes(): Promise<MakeReadyProcessType[]>;
  createMakeReadyProcessType(processType: InsertMakeReadyProcessType): Promise<MakeReadyProcessType>;
  
  // Make-Ready Workflows
  getMakeReadyWorkflowsByTask(taskId: number): Promise<MakeReadyWorkflow[]>;
  createMakeReadyWorkflow(workflow: InsertMakeReadyWorkflow): Promise<MakeReadyWorkflow>;
  updateMakeReadyWorkflow(id: number, workflow: Partial<InsertMakeReadyWorkflow>): Promise<MakeReadyWorkflow | undefined>;
  
  // Make-Ready Checklist
  getMakeReadyChecklistByTask(taskId: number): Promise<MakeReadyChecklist[]>;
  createMakeReadyChecklist(checklist: InsertMakeReadyChecklist): Promise<MakeReadyChecklist>;
  updateMakeReadyChecklist(id: number, checklist: Partial<InsertMakeReadyChecklist>): Promise<MakeReadyChecklist | undefined>;
  
  // Constraints
  getConstraintsByProject(projectId: number): Promise<Constraint[]>;
  getConstraintsByTask(taskId: number): Promise<Constraint[]>;
  createConstraint(constraint: InsertConstraint): Promise<Constraint>;
  updateConstraint(id: number, constraint: Partial<InsertConstraint>): Promise<Constraint | undefined>;
  
  // Commitments
  getCommitmentsByProject(projectId: number): Promise<Commitment[]>;
  getCommitmentsByDateRange(projectId: number, startDate: Date, endDate: Date): Promise<Commitment[]>;
  createCommitment(commitment: InsertCommitment): Promise<Commitment>;
  updateCommitment(id: number, commitment: Partial<InsertCommitment>): Promise<Commitment | undefined>;
  
  // Variance Logs
  getVarianceLogsByTask(taskId: number): Promise<VarianceLog[]>;
  createVarianceLog(log: InsertVarianceLog): Promise<VarianceLog>;
  
  // Milestones
  getMilestones(projectId: number): Promise<Milestone[]>;
  getMilestone(id: number): Promise<Milestone | undefined>;
  createMilestone(milestone: InsertMilestone): Promise<Milestone>;
  updateMilestone(id: number, milestone: Partial<InsertMilestone>): Promise<Milestone | undefined>;
  deleteMilestone(id: number): Promise<boolean>;
  
  // Pull Planning Sessions
  getPullSessions(): Promise<PullSession[]>;
  getPullSessionsByProject(projectId: number): Promise<PullSession[]>;
  getPullSession(id: number): Promise<PullSession | undefined>;
  createPullSession(session: InsertPullSession): Promise<PullSession>;
  updatePullSession(id: number, session: Partial<InsertPullSession>): Promise<PullSession | undefined>;
  deletePullSession(id: number): Promise<boolean>;
  
  // Pull Planning Tasks
  getPullTasksBySession(sessionId: number): Promise<PullTask[]>;
  getPullTask(id: number): Promise<PullTask | undefined>;
  createPullTask(task: InsertPullTask): Promise<PullTask>;
  updatePullTask(id: number, task: Partial<InsertPullTask>): Promise<PullTask | undefined>;
  deletePullTask(id: number): Promise<boolean>;
  
  // Task Prerequisites
  getTaskPrerequisites(taskId: number): Promise<TaskPrerequisite[]>;
  addTaskPrerequisite(
    taskId: number, 
    prerequisiteId: number, 
    relationshipType?: 'finish_to_start' | 'start_to_start' | 'finish_to_finish' | 'start_to_finish',
    lagDays?: number
  ): Promise<TaskPrerequisite>;
  removeTaskPrerequisite(taskId: number, prerequisiteId: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private projects: Map<number, Project>;
  private phases: Map<number, Phase>;
  private trades: Map<number, Trade>;
  private tasks: Map<number, Task>;
  private taskDependencies: Map<number, TaskDependency>;
  private makeReadyProcessTypes: Map<number, MakeReadyProcessType>;
  private makeReadyWorkflows: Map<number, MakeReadyWorkflow>;
  private makeReadyChecklist: Map<number, MakeReadyChecklist>;
  private constraints: Map<number, Constraint>;
  private commitments: Map<number, Commitment>;
  private varianceLogs: Map<number, VarianceLog>;
  private projectMembers: Map<number, any>;
  private milestones: Map<number, Milestone>;
  private pullSessions: Map<number, PullSession>;
  private pullTasks: Map<number, PullTask>;
  private taskPrerequisites: Map<number, TaskPrerequisite>;
  
  private userIdCounter: number;
  private projectIdCounter: number;
  private phaseIdCounter: number;
  private tradeIdCounter: number;
  private taskIdCounter: number;
  private taskDependencyIdCounter: number;
  private makeReadyProcessTypeIdCounter: number;
  private makeReadyWorkflowIdCounter: number;
  private makeReadyChecklistIdCounter: number;
  private constraintIdCounter: number;
  private commitmentIdCounter: number;
  private varianceLogIdCounter: number;
  private projectMemberIdCounter: number;
  private milestoneIdCounter: number;
  private pullSessionIdCounter: number;
  private pullTaskIdCounter: number;
  private taskPrerequisiteIdCounter: number;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.phases = new Map();
    this.trades = new Map();
    this.tasks = new Map();
    this.taskDependencies = new Map();
    this.makeReadyProcessTypes = new Map();
    this.makeReadyWorkflows = new Map();
    this.makeReadyChecklist = new Map();
    this.constraints = new Map();
    this.commitments = new Map();
    this.varianceLogs = new Map();
    this.projectMembers = new Map();
    this.milestones = new Map();
    this.pullSessions = new Map();
    this.pullTasks = new Map();
    this.taskPrerequisites = new Map();
    
    this.userIdCounter = 1;
    this.projectIdCounter = 1;
    this.phaseIdCounter = 1;
    this.tradeIdCounter = 1;
    this.taskIdCounter = 1;
    this.taskDependencyIdCounter = 1;
    this.makeReadyProcessTypeIdCounter = 1;
    this.makeReadyWorkflowIdCounter = 1;
    this.makeReadyChecklistIdCounter = 1;
    this.constraintIdCounter = 1;
    this.commitmentIdCounter = 1;
    this.varianceLogIdCounter = 1;
    this.projectMemberIdCounter = 1;
    this.milestoneIdCounter = 1;
    this.pullSessionIdCounter = 1;
    this.pullTaskIdCounter = 1;
    this.taskPrerequisiteIdCounter = 1;
    
    // Initialize default process types
    this.seedInitialData();
  }
  
  private seedInitialData() {
    // Create default user
    this.createUser({
      username: "admin",
      password: "admin123", // In real app, this would be hashed
      fullName: "Admin User",
      email: "admin@lastplanner.com",
      role: "admin"
    });
    
    // Create default makeReadyProcessTypes
    const processTypes = [
      { name: "Labour", description: "Labour availability", color: "#10b981" },
      { name: "Materials", description: "Material delivery", color: "#f59e0b" },
      { name: "Design", description: "Design completeness", color: "#3b82f6" },
      { name: "Permits", description: "Permits and approvals", color: "#8b5cf6" },
      { name: "Predecessor", description: "Predecessor tasks", color: "#ef4444" },
      { name: "Access", description: "Access arrangements", color: "#6366f1" },
      { name: "Tooling", description: "Tooling and plant readiness", color: "#ec4899" },
      { name: "Environment", description: "Environmental conditions", color: "#14b8a6" },
    ];
    
    processTypes.forEach(type => {
      this.createMakeReadyProcessType({
        name: type.name,
        description: type.description,
        color: type.color
      });
    });
    
    // Create default trades
    const trades = [
      { name: "Structural", color: "#6b7280" },
      { name: "Mechanical", color: "#3b82f6" },
      { name: "Electrical", color: "#eab308" },
      { name: "Plumbing", color: "#0ea5e9" },
      { name: "Interiors", color: "#8b5cf6" },
      { name: "Exterior", color: "#22c55e" },
      { name: "Carpentry", color: "#d97706" },
    ];
    
    trades.forEach(trade => {
      this.createTrade({
        name: trade.name,
        color: trade.color
      });
    });
  }

  // User Methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const now = new Date();
    // Ensuring that role is not undefined to fix type error
    const userRole = insertUser.role || "viewer";
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: now,
      role: userRole 
    };
    this.users.set(id, user);
    return user;
  }
  
  // Project Methods
  async getProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }
  
  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }
  
  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.projectIdCounter++;
    const now = new Date();
    // Ensure status is not undefined
    const status = insertProject.status || "active";
    // Ensure description is not undefined
    const description = insertProject.description === undefined ? null : insertProject.description;
    
    const project: Project = { 
      ...insertProject, 
      id, 
      createdAt: now, 
      updatedAt: now, 
      status,
      description
    };
    
    this.projects.set(id, project);
    return project;
  }
  
  async updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined> {
    const existingProject = this.projects.get(id);
    if (!existingProject) return undefined;
    
    const now = new Date();
    const updatedProject = { ...existingProject, ...project, updatedAt: now };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }
  
  async deleteProject(id: number): Promise<boolean> {
    return this.projects.delete(id);
  }
  
  // Phase Methods
  async getPhasesByProject(projectId: number): Promise<Phase[]> {
    return Array.from(this.phases.values()).filter(
      (phase) => phase.projectId === projectId
    ).sort((a, b) => a.order - b.order);
  }
  
  async createPhase(insertPhase: InsertPhase): Promise<Phase> {
    const id = this.phaseIdCounter++;
    const phase: Phase = { ...insertPhase, id };
    this.phases.set(id, phase);
    return phase;
  }
  
  // Trade Methods
  async getTrades(): Promise<Trade[]> {
    return Array.from(this.trades.values());
  }
  
  async createTrade(insertTrade: InsertTrade): Promise<Trade> {
    const id = this.tradeIdCounter++;
    const trade: Trade = { ...insertTrade, id };
    this.trades.set(id, trade);
    return trade;
  }
  
  // Task Methods
  async getTasks(projectId: number): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(
      (task) => task.projectId === projectId
    );
  }
  
  async getTasksByPhase(phaseId: number): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(
      (task) => task.phaseId === phaseId
    );
  }
  
  async getTask(id: number): Promise<Task | undefined> {
    return this.tasks.get(id);
  }
  
  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = this.taskIdCounter++;
    const now = new Date();

    // Set default values to fix type errors
    const status = insertTask.status || "planned";
    const description = insertTask.description === undefined ? null : insertTask.description;
    const readinessPercentage = insertTask.readinessPercentage || 0;

    const task: Task = { 
      ...insertTask, 
      id, 
      createdAt: now, 
      updatedAt: now,
      status,
      description,
      readinessPercentage
    };
    
    this.tasks.set(id, task);
    return task;
  }
  
  async updateTask(id: number, task: Partial<InsertTask>): Promise<Task | undefined> {
    const existingTask = this.tasks.get(id);
    if (!existingTask) return undefined;
    
    const now = new Date();
    const updatedTask = { ...existingTask, ...task, updatedAt: now };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }
  
  async deleteTask(id: number): Promise<boolean> {
    return this.tasks.delete(id);
  }
  
  // Task Dependencies Methods
  async getTaskDependencies(taskId: number): Promise<TaskDependency[]> {
    return Array.from(this.taskDependencies.values()).filter(
      (dependency) => dependency.taskId === taskId
    );
  }
  
  async createTaskDependency(insertDependency: InsertTaskDependency): Promise<TaskDependency> {
    const id = this.taskDependencyIdCounter++;
    const dependency: TaskDependency = { ...insertDependency, id };
    this.taskDependencies.set(id, dependency);
    return dependency;
  }
  
  // Make-Ready Process Types Methods
  async getMakeReadyProcessTypes(): Promise<MakeReadyProcessType[]> {
    return Array.from(this.makeReadyProcessTypes.values());
  }
  
  async createMakeReadyProcessType(insertProcessType: InsertMakeReadyProcessType): Promise<MakeReadyProcessType> {
    const id = this.makeReadyProcessTypeIdCounter++;
    const processType: MakeReadyProcessType = { ...insertProcessType, id };
    this.makeReadyProcessTypes.set(id, processType);
    return processType;
  }
  
  // Make-Ready Workflows Methods
  async getMakeReadyWorkflowsByTask(taskId: number): Promise<MakeReadyWorkflow[]> {
    return Array.from(this.makeReadyWorkflows.values()).filter(
      (workflow) => workflow.taskId === taskId
    );
  }
  
  async createMakeReadyWorkflow(insertWorkflow: InsertMakeReadyWorkflow): Promise<MakeReadyWorkflow> {
    const id = this.makeReadyWorkflowIdCounter++;
    const now = new Date();
    
    // Set default values for required fields
    const status = insertWorkflow.status || "not_ready";
    const assignedTo = insertWorkflow.assignedTo === undefined ? null : insertWorkflow.assignedTo;
    const completionPercentage = insertWorkflow.completionPercentage || 0;
    
    const workflow: MakeReadyWorkflow = { 
      ...insertWorkflow, 
      id, 
      createdAt: now, 
      updatedAt: now,
      status,
      assignedTo,
      completionPercentage
    };
    
    this.makeReadyWorkflows.set(id, workflow);
    return workflow;
  }
  
  async updateMakeReadyWorkflow(id: number, workflow: Partial<InsertMakeReadyWorkflow>): Promise<MakeReadyWorkflow | undefined> {
    const existingWorkflow = this.makeReadyWorkflows.get(id);
    if (!existingWorkflow) return undefined;
    
    const now = new Date();
    const updatedWorkflow = { ...existingWorkflow, ...workflow, updatedAt: now };
    this.makeReadyWorkflows.set(id, updatedWorkflow);
    return updatedWorkflow;
  }
  
  // Make-Ready Checklist Methods
  async getMakeReadyChecklistByTask(taskId: number): Promise<MakeReadyChecklist[]> {
    return Array.from(this.makeReadyChecklist.values()).filter(
      (checklist) => checklist.taskId === taskId
    );
  }
  
  async createMakeReadyChecklist(insertChecklist: InsertMakeReadyChecklist): Promise<MakeReadyChecklist> {
    const id = this.makeReadyChecklistIdCounter++;
    const now = new Date();
    const checklist: MakeReadyChecklist = { ...insertChecklist, id, createdAt: now, updatedAt: now };
    this.makeReadyChecklist.set(id, checklist);
    return checklist;
  }
  
  async updateMakeReadyChecklist(id: number, checklist: Partial<InsertMakeReadyChecklist>): Promise<MakeReadyChecklist | undefined> {
    const existingChecklist = this.makeReadyChecklist.get(id);
    if (!existingChecklist) return undefined;
    
    const now = new Date();
    const updatedChecklist = { ...existingChecklist, ...checklist, updatedAt: now };
    this.makeReadyChecklist.set(id, updatedChecklist);
    return updatedChecklist;
  }
  
  // Constraints Methods
  async getConstraintsByProject(projectId: number): Promise<Constraint[]> {
    const projectTasks = await this.getTasks(projectId);
    const taskIds = projectTasks.map(task => task.id);
    
    return Array.from(this.constraints.values()).filter(
      (constraint) => taskIds.includes(constraint.taskId)
    );
  }
  
  async getConstraintsByTask(taskId: number): Promise<Constraint[]> {
    return Array.from(this.constraints.values()).filter(
      (constraint) => constraint.taskId === taskId
    );
  }
  
  async createConstraint(insertConstraint: InsertConstraint): Promise<Constraint> {
    const id = this.constraintIdCounter++;
    const now = new Date();
    
    // Set default values for required fields
    const status = insertConstraint.status || "blocked";
    const resolution = insertConstraint.resolution === undefined ? null : insertConstraint.resolution;
    
    const constraint: Constraint = { 
      ...insertConstraint, 
      id, 
      createdAt: now, 
      updatedAt: now,
      status,
      resolution
    };
    
    this.constraints.set(id, constraint);
    return constraint;
  }
  
  async updateConstraint(id: number, constraint: Partial<InsertConstraint>): Promise<Constraint | undefined> {
    const existingConstraint = this.constraints.get(id);
    if (!existingConstraint) return undefined;
    
    const now = new Date();
    const updatedConstraint = { ...existingConstraint, ...constraint, updatedAt: now };
    this.constraints.set(id, updatedConstraint);
    return updatedConstraint;
  }
  
  // Commitments Methods
  async getCommitmentsByProject(projectId: number): Promise<Commitment[]> {
    const projectTasks = await this.getTasks(projectId);
    const taskIds = projectTasks.map(task => task.id);
    
    return Array.from(this.commitments.values()).filter(
      (commitment) => taskIds.includes(commitment.taskId)
    );
  }
  
  async getCommitmentsByDateRange(projectId: number, startDate: Date, endDate: Date): Promise<Commitment[]> {
    const projectCommitments = await this.getCommitmentsByProject(projectId);
    return projectCommitments.filter(
      (commitment) => {
        const committedStart = new Date(commitment.committedStart);
        return committedStart >= startDate && committedStart <= endDate;
      }
    );
  }
  
  async createCommitment(insertCommitment: InsertCommitment): Promise<Commitment> {
    const id = this.commitmentIdCounter++;
    const now = new Date();
    const commitment: Commitment = { ...insertCommitment, id, createdAt: now, updatedAt: now };
    this.commitments.set(id, commitment);
    return commitment;
  }
  
  async updateCommitment(id: number, commitment: Partial<InsertCommitment>): Promise<Commitment | undefined> {
    const existingCommitment = this.commitments.get(id);
    if (!existingCommitment) return undefined;
    
    const now = new Date();
    const updatedCommitment = { ...existingCommitment, ...commitment, updatedAt: now };
    this.commitments.set(id, updatedCommitment);
    return updatedCommitment;
  }
  
  // Variance Logs Methods
  async getVarianceLogsByTask(taskId: number): Promise<VarianceLog[]> {
    return Array.from(this.varianceLogs.values()).filter(
      (log) => log.taskId === taskId
    );
  }
  
  async createVarianceLog(insertLog: InsertVarianceLog): Promise<VarianceLog> {
    const id = this.varianceLogIdCounter++;
    const now = new Date();
    const log: VarianceLog = { ...insertLog, id, createdAt: now };
    this.varianceLogs.set(id, log);
    return log;
  }
  
  // Milestone Methods
  async getMilestones(projectId: number): Promise<Milestone[]> {
    return Array.from(this.milestones.values())
      .filter(milestone => milestone.projectId === projectId);
  }
  
  async getMilestone(id: number): Promise<Milestone | undefined> {
    return this.milestones.get(id);
  }
  
  async createMilestone(insertMilestone: InsertMilestone): Promise<Milestone> {
    const id = this.milestoneIdCounter++;
    const now = new Date();
    
    const milestone: Milestone = {
      ...insertMilestone,
      id,
      createdAt: now,
      updatedAt: now
    };
    
    this.milestones.set(id, milestone);
    return milestone;
  }
  
  async updateMilestone(id: number, milestone: Partial<InsertMilestone>): Promise<Milestone | undefined> {
    const existingMilestone = this.milestones.get(id);
    
    if (!existingMilestone) {
      return undefined;
    }
    
    const updatedMilestone: Milestone = {
      ...existingMilestone,
      ...milestone,
      updatedAt: new Date()
    };
    
    this.milestones.set(id, updatedMilestone);
    return updatedMilestone;
  }
  
  async deleteMilestone(id: number): Promise<boolean> {
    return this.milestones.delete(id);
  }
  
  // Pull Planning Sessions Methods
  async getPullSessionsByProject(projectId: number): Promise<PullSession[]> {
    return Array.from(this.pullSessions.values()).filter(
      (session) => session.projectId === projectId
    );
  }
  
  async getPullSession(id: number): Promise<PullSession | undefined> {
    return this.pullSessions.get(id);
  }
  
  async createPullSession(insertSession: InsertPullSession): Promise<PullSession> {
    const id = this.pullSessionIdCounter++;
    const now = new Date();
    
    // Set default values
    const status = insertSession.status || "active";
    const description = insertSession.description || null;
    
    const session: PullSession = { 
      ...insertSession, 
      id, 
      createdAt: now, 
      updatedAt: now,
      status,
      description
    };
    
    this.pullSessions.set(id, session);
    return session;
  }
  
  async updatePullSession(id: number, session: Partial<InsertPullSession>): Promise<PullSession | undefined> {
    const existingSession = this.pullSessions.get(id);
    if (!existingSession) return undefined;
    
    const now = new Date();
    const updatedSession = { ...existingSession, ...session, updatedAt: now };
    this.pullSessions.set(id, updatedSession);
    return updatedSession;
  }
  
  async deletePullSession(id: number): Promise<boolean> {
    // Also delete all associated tasks
    const pullTasks = Array.from(this.pullTasks.values()).filter(
      (task) => task.sessionId === id
    );
    
    for (const task of pullTasks) {
      this.deletePullTask(task.id);
    }
    
    return this.pullSessions.delete(id);
  }
  
  // Pull Planning Tasks Methods
  async getPullTasksBySession(sessionId: number): Promise<PullTask[]> {
    return Array.from(this.pullTasks.values())
      .filter((task) => task.sessionId === sessionId)
      .sort((a, b) => a.order - b.order);
  }
  
  async createPullTask(insertTask: InsertPullTask): Promise<PullTask> {
    const id = this.pullTaskIdCounter++;
    const now = new Date();
    
    // Set default values
    const status = insertTask.status || "planned";
    const color = insertTask.color || "#6b7280";
    const description = insertTask.description || null;
    const duration = insertTask.duration || 1;
    const order = insertTask.order || 0;
    
    const task: PullTask = { 
      ...insertTask, 
      id, 
      createdAt: now, 
      updatedAt: now,
      status,
      color,
      description,
      duration,
      order
    };
    
    this.pullTasks.set(id, task);
    return task;
  }
  
  async updatePullTask(id: number, task: Partial<InsertPullTask>): Promise<PullTask | undefined> {
    const existingTask = this.pullTasks.get(id);
    if (!existingTask) return undefined;
    
    const now = new Date();
    const updatedTask = { ...existingTask, ...task, updatedAt: now };
    this.pullTasks.set(id, updatedTask);
    return updatedTask;
  }
  
  async deletePullTask(id: number): Promise<boolean> {
    // Delete all prerequisites relations
    const taskPrerequisites = Array.from(this.taskPrerequisites.values()).filter(
      (prerequisite) => prerequisite.taskId === id || prerequisite.prerequisiteId === id
    );
    
    for (const prerequisite of taskPrerequisites) {
      this.taskPrerequisites.delete(prerequisite.id);
    }
    
    return this.pullTasks.delete(id);
  }
  
  // Task Prerequisites Methods
  async getTaskPrerequisites(taskId: number): Promise<PullTask[]> {
    const prerequisites = Array.from(this.taskPrerequisites.values())
      .filter((prerequisite) => prerequisite.taskId === taskId)
      .map((prerequisite) => prerequisite.prerequisiteId);
    
    return Array.from(this.pullTasks.values())
      .filter((task) => prerequisites.includes(task.id));
  }
  
  async addTaskPrerequisite(taskId: number, prerequisiteId: number): Promise<TaskPrerequisite> {
    const id = this.taskPrerequisiteIdCounter++;
    
    const prerequisite: TaskPrerequisite = {
      id,
      taskId,
      prerequisiteId
    };
    
    this.taskPrerequisites.set(id, prerequisite);
    return prerequisite;
  }
  
  async removeTaskPrerequisite(taskId: number, prerequisiteId: number): Promise<boolean> {
    const prerequisite = Array.from(this.taskPrerequisites.values()).find(
      (p) => p.taskId === taskId && p.prerequisiteId === prerequisiteId
    );
    
    if (!prerequisite) return false;
    
    return this.taskPrerequisites.delete(prerequisite.id);
  }
}

// Import the DatabaseStorage
import { DatabaseStorage } from './DatabaseStorage';

// Use DatabaseStorage instead of MemStorage
export const storage = new DatabaseStorage();
