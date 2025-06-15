import express, { type Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import { testDatabaseConnection } from "./db";
import { z } from "zod";
import WebSocket from "ws";
import { predictConstraints, analyzeRisks } from "./services/openai";
import pullPlanningRoutes from "./routes/pullPlanning";
import multer from "multer";
import path from "path";
import fs from "fs";
import { parseXERFile, convertXERToSystemFormat } from "./xer-parser";

// Configure multer for file uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      // Use an absolute path to the uploads directory
      const uploadDir = path.resolve('./uploads');
      console.log("Upload directory path:", uploadDir);
      
      // Create uploads directory if it doesn't exist
      if (!fs.existsSync(uploadDir)) {
        console.log("Creating uploads directory");
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const filename = `${Date.now()}-${file.originalname}`;
      console.log("Generated filename:", filename);
      cb(null, filename);
    },
  }),
  fileFilter: (req, file, cb) => {
    // Accept xer, xml (P6 exports) and xlsx, xls (Excel files)
    const ext = path.extname(file.originalname).toLowerCase();
    console.log("File extension:", ext);
    if (ext === '.xer' || ext === '.xml' || ext === '.xlsx' || ext === '.xls') {
      return cb(null, true);
    }
    console.log("Invalid file extension");
    cb(new Error('Only .xer, .xml, .xlsx, and .xls files are allowed'));
  },
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  }
});

// Helper function to provide fallback AI suggestions
function getFallbackSuggestions(pageType: string): any[] {
  const fallbackMap: Record<string, any[]> = {
    "task-prioritization": [
      {
        suggestion: "Prioritize tasks with dependencies first",
        explanation: "Tasks that block other work should be completed earlier to prevent workflow disruptions",
        priority: "high"
      },
      {
        suggestion: "Consider resource constraints when scheduling",
        explanation: "Ensure trades and crews are not overallocated across concurrent tasks",
        priority: "medium"
      },
      {
        suggestion: "Flag high-risk tasks for special attention",
        explanation: "Tasks with uncertain outcomes need more monitoring and contingency planning",
        priority: "high"
      }
    ],
    "make-ready": [
      {
        suggestion: "Verify all constraints are resolved before marking ready",
        explanation: "Tasks with unresolved constraints often lead to workflow disruptions",
        priority: "high"
      },
      {
        suggestion: "Check for interdependencies with other teams",
        explanation: "Coordination issues are a common cause of delays in construction",
        priority: "medium"
      },
      {
        suggestion: "Document readiness decisions and assumptions",
        explanation: "This provides accountability and helps with future learning",
        priority: "low"
      }
    ],
    "constraints": [
      {
        suggestion: "Assign clear ownership for each constraint",
        explanation: "Accountability ensures constraints get resolved in a timely manner",
        priority: "high"
      },
      {
        suggestion: "Set target resolution dates ahead of task start",
        explanation: "This creates buffer time for unexpected issues",
        priority: "medium"
      },
      {
        suggestion: "Group similar constraints for efficient resolution",
        explanation: "Batching similar issues can help resolve them more efficiently",
        priority: "low"
      }
    ],
    "commitments": [
      {
        suggestion: "Make commitments only when prerequisites are ready",
        explanation: "Reliable commitments require confirmed prerequisites",
        priority: "high"
      },
      {
        suggestion: "Include buffer time for unexpected issues",
        explanation: "Some buffer helps maintain reliability despite minor disruptions",
        priority: "medium"
      },
      {
        suggestion: "Update commitment status as soon as issues arise",
        explanation: "Early communication of problems allows for timely adjustments",
        priority: "high"
      }
    ],
    "risk-analysis": [
      {
        suggestion: "Focus first on high-probability, high-impact risks",
        explanation: "Address the most critical threats to project success first",
        priority: "high"
      },
      {
        suggestion: "Create contingency plans for critical path activities",
        explanation: "Delays in critical path directly impact project completion",
        priority: "high"
      },
      {
        suggestion: "Review historical data for similar projects",
        explanation: "Past projects often reveal patterns of recurring risks",
        priority: "medium"
      }
    ],
    "default": [
      {
        suggestion: "Break down complex tasks into manageable parts",
        explanation: "Smaller tasks are easier to estimate, execute and track",
        priority: "medium"
      },
      {
        suggestion: "Document decisions and assumptions",
        explanation: "This helps with future learning and accountability",
        priority: "low"
      },
      {
        suggestion: "Communicate changes to all stakeholders",
        explanation: "Keeping everyone informed prevents coordination issues",
        priority: "medium"
      }
    ]
  };

  return fallbackMap[pageType] || fallbackMap["default"];
}
import {
  insertUserSchema,
  insertProjectSchema,
  insertPhaseSchema,
  insertTaskSchema,
  insertTaskDependencySchema,
  insertMakeReadyWorkflowSchema,
  insertMakeReadyChecklistSchema,
  insertConstraintSchema,
  insertCommitmentSchema,
  insertVarianceLogSchema,
  insertTradeSchema,
  insertMilestoneSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const apiRouter = express.Router();
  
  // Auth routes
  apiRouter.post("/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) { // In real app, this would be hashed
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // In a real app, we would generate and return a JWT token
      // For simplicity, we're just returning the user object (without password)
      const { password: _, ...userWithoutPassword } = user;
      
      return res.status(200).json({
        user: userWithoutPassword,
        message: "Login successful"
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });
  
  // User routes
  apiRouter.post("/users", async (req: Request, res: Response) => {
    try {
      const userInput = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userInput);
      const { password: _, ...userWithoutPassword } = user;
      return res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create user" });
    }
  });
  
  // Project routes
  apiRouter.get("/projects", async (_req: Request, res: Response) => {
    try {
      const projects = await storage.getProjects();
      return res.status(200).json(projects);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch projects" });
    }
  });
  
  apiRouter.get("/projects/:id", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      return res.status(200).json(project);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch project" });
    }
  });
  
  apiRouter.post("/projects", async (req: Request, res: Response) => {
    try {
      const projectInput = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(projectInput);
      return res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create project" });
    }
  });
  
  apiRouter.put("/projects/:id", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.id);
      const projectInput = insertProjectSchema.partial().parse(req.body);
      const updatedProject = await storage.updateProject(projectId, projectInput);
      
      if (!updatedProject) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      return res.status(200).json(updatedProject);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update project" });
    }
  });
  
  apiRouter.delete("/projects/:id", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.id);
      const deleted = await storage.deleteProject(projectId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      return res.status(204).end();
    } catch (error) {
      return res.status(500).json({ message: "Failed to delete project" });
    }
  });
  
  // Phase routes
  apiRouter.get("/projects/:projectId/phases", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const phases = await storage.getPhasesByProject(projectId);
      return res.status(200).json(phases);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch phases" });
    }
  });
  
  apiRouter.post("/phases", async (req: Request, res: Response) => {
    try {
      const phaseInput = insertPhaseSchema.parse(req.body);
      const phase = await storage.createPhase(phaseInput);
      return res.status(201).json(phase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create phase" });
    }
  });
  
  // Trade routes
  apiRouter.get("/trades", async (_req: Request, res: Response) => {
    try {
      const trades = await storage.getTrades();
      return res.status(200).json(trades);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch trades" });
    }
  });
  
  apiRouter.post("/trades", async (req: Request, res: Response) => {
    try {
      const tradeInput = insertTradeSchema.parse(req.body);
      const trade = await storage.createTrade(tradeInput);
      return res.status(201).json(trade);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create trade" });
    }
  });
  
  // Task routes
  apiRouter.get("/projects/:projectId/tasks", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const tasks = await storage.getTasks(projectId);
      // Sort tasks by priority if available
      return res.status(200).json(tasks.sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0)));
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });
  
  apiRouter.get("/phases/:phaseId/tasks", async (req: Request, res: Response) => {
    try {
      const phaseId = parseInt(req.params.phaseId);
      const tasks = await storage.getTasksByPhase(phaseId);
      return res.status(200).json(tasks);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });
  
  apiRouter.get("/tasks/:id", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const task = await storage.getTask(taskId);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      return res.status(200).json(task);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch task" });
    }
  });
  
  apiRouter.post("/tasks", async (req: Request, res: Response) => {
    try {
      const taskInput = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskInput);
      return res.status(201).json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create task" });
    }
  });
  
  apiRouter.put("/tasks/:id", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const taskInput = insertTaskSchema.partial().parse(req.body);
      const updatedTask = await storage.updateTask(taskId, taskInput);
      
      if (!updatedTask) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      return res.status(200).json(updatedTask);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update task" });
    }
  });
  
  apiRouter.delete("/tasks/:id", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const deleted = await storage.deleteTask(taskId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      return res.status(204).end();
    } catch (error) {
      return res.status(500).json({ message: "Failed to delete task" });
    }
  });
  
  // Task Priority Reordering
  apiRouter.post("/projects/:projectId/reorder-tasks", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const { tasks } = req.body;
      
      if (!Array.isArray(tasks)) {
        return res.status(400).json({ message: "Tasks must be an array" });
      }
      
      // Update each task with its new priority
      const updatePromises = tasks.map((task: { id: number, priority: number }) => 
        storage.updateTask(task.id, { priority: task.priority })
      );
      
      await Promise.all(updatePromises);
      
      // Get the updated tasks
      const updatedTasks = await storage.getTasks(projectId);
      return res.status(200).json(updatedTasks.sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0)));
    } catch (error) {
      return res.status(500).json({ message: "Failed to reorder tasks" });
    }
  });
  
  // Task Dependencies routes
  apiRouter.get("/tasks/:taskId/dependencies", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const dependencies = await storage.getTaskDependencies(taskId);
      return res.status(200).json(dependencies);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch task dependencies" });
    }
  });
  
  apiRouter.post("/task-dependencies", async (req: Request, res: Response) => {
    try {
      const dependencyInput = insertTaskDependencySchema.parse(req.body);
      const dependency = await storage.createTaskDependency(dependencyInput);
      return res.status(201).json(dependency);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create task dependency" });
    }
  });
  
  // Make-Ready Process Types routes
  apiRouter.get("/make-ready-process-types", async (_req: Request, res: Response) => {
    try {
      const processTypes = await storage.getMakeReadyProcessTypes();
      return res.status(200).json(processTypes);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch make-ready process types" });
    }
  });
  
  // Make-Ready Workflows routes
  apiRouter.get("/tasks/:taskId/make-ready-workflows", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const workflows = await storage.getMakeReadyWorkflowsByTask(taskId);
      return res.status(200).json(workflows);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch make-ready workflows" });
    }
  });
  
  apiRouter.post("/make-ready-workflows", async (req: Request, res: Response) => {
    try {
      const workflowInput = insertMakeReadyWorkflowSchema.parse(req.body);
      const workflow = await storage.createMakeReadyWorkflow(workflowInput);
      return res.status(201).json(workflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create make-ready workflow" });
    }
  });
  
  apiRouter.put("/make-ready-workflows/:id", async (req: Request, res: Response) => {
    try {
      const workflowId = parseInt(req.params.id);
      const workflowInput = insertMakeReadyWorkflowSchema.partial().parse(req.body);
      const updatedWorkflow = await storage.updateMakeReadyWorkflow(workflowId, workflowInput);
      
      if (!updatedWorkflow) {
        return res.status(404).json({ message: "Make-ready workflow not found" });
      }
      
      return res.status(200).json(updatedWorkflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update make-ready workflow" });
    }
  });
  
  // Make-Ready Checklist routes
  apiRouter.get("/tasks/:taskId/make-ready-checklist", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const checklist = await storage.getMakeReadyChecklistByTask(taskId);
      return res.status(200).json(checklist);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch make-ready checklist" });
    }
  });
  
  apiRouter.post("/make-ready-checklist", async (req: Request, res: Response) => {
    try {
      const checklistInput = insertMakeReadyChecklistSchema.parse(req.body);
      const checklist = await storage.createMakeReadyChecklist(checklistInput);
      return res.status(201).json(checklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create make-ready checklist item" });
    }
  });
  
  apiRouter.put("/make-ready-checklist/:id", async (req: Request, res: Response) => {
    try {
      const checklistId = parseInt(req.params.id);
      const checklistInput = insertMakeReadyChecklistSchema.partial().parse(req.body);
      const updatedChecklist = await storage.updateMakeReadyChecklist(checklistId, checklistInput);
      
      if (!updatedChecklist) {
        return res.status(404).json({ message: "Make-ready checklist item not found" });
      }
      
      return res.status(200).json(updatedChecklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update make-ready checklist item" });
    }
  });
  
  // Constraints routes
  apiRouter.get("/projects/:projectId/constraints", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const constraints = await storage.getConstraintsByProject(projectId);
      return res.status(200).json(constraints);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch constraints" });
    }
  });
  
  apiRouter.get("/tasks/:taskId/constraints", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const constraints = await storage.getConstraintsByTask(taskId);
      return res.status(200).json(constraints);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch constraints" });
    }
  });
  
  apiRouter.post("/constraints", async (req: Request, res: Response) => {
    try {
      console.log("Constraint creation request body:", req.body);
      const constraintInput = insertConstraintSchema.parse(req.body);
      const constraint = await storage.createConstraint(constraintInput);
      return res.status(201).json(constraint);
    } catch (error: any) {
      console.error("Constraint creation error:", error);
      if (error instanceof z.ZodError) {
        console.error("Validation errors:", error.format());
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.format(),
          details: error.issues 
        });
      }
      return res.status(500).json({ 
        message: "Failed to create constraint",
        error: error?.message || 'Unknown error'
      });
    }
  });
  
  apiRouter.put("/constraints/:id", async (req: Request, res: Response) => {
    try {
      const constraintId = parseInt(req.params.id);
      const constraintInput = insertConstraintSchema.partial().parse(req.body);
      const updatedConstraint = await storage.updateConstraint(constraintId, constraintInput);
      
      if (!updatedConstraint) {
        return res.status(404).json({ message: "Constraint not found" });
      }
      
      return res.status(200).json(updatedConstraint);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update constraint" });
    }
  });
  
  // Commitments routes
  apiRouter.get("/projects/:projectId/commitments", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const { startDate, endDate } = req.query;
      
      if (startDate && endDate) {
        const commitments = await storage.getCommitmentsByDateRange(
          projectId, 
          new Date(startDate as string), 
          new Date(endDate as string)
        );
        return res.status(200).json(commitments);
      } else {
        const commitments = await storage.getCommitmentsByProject(projectId);
        return res.status(200).json(commitments);
      }
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch commitments" });
    }
  });
  
  apiRouter.post("/commitments", async (req: Request, res: Response) => {
    try {
      const commitmentInput = insertCommitmentSchema.parse(req.body);
      const commitment = await storage.createCommitment(commitmentInput);
      return res.status(201).json(commitment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create commitment" });
    }
  });
  
  apiRouter.put("/commitments/:id", async (req: Request, res: Response) => {
    try {
      const commitmentId = parseInt(req.params.id);
      const commitmentInput = insertCommitmentSchema.partial().parse(req.body);
      const updatedCommitment = await storage.updateCommitment(commitmentId, commitmentInput);
      
      if (!updatedCommitment) {
        return res.status(404).json({ message: "Commitment not found" });
      }
      
      return res.status(200).json(updatedCommitment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update commitment" });
    }
  });
  
  // Variance Logs routes
  apiRouter.get("/tasks/:taskId/variance-logs", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const logs = await storage.getVarianceLogsByTask(taskId);
      return res.status(200).json(logs);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch variance logs" });
    }
  });
  
  apiRouter.post("/variance-logs", async (req: Request, res: Response) => {
    try {
      const logInput = insertVarianceLogSchema.parse(req.body);
      const log = await storage.createVarianceLog(logInput);
      return res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create variance log" });
    }
  });
  
  // Milestone routes
  apiRouter.get("/projects/:projectId/milestones", async (req: Request, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const milestones = await storage.getMilestones(projectId);
      return res.status(200).json(milestones);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch milestones" });
    }
  });
  
  apiRouter.get("/milestones/:id", async (req: Request, res: Response) => {
    try {
      const milestoneId = parseInt(req.params.id);
      const milestone = await storage.getMilestone(milestoneId);
      
      if (!milestone) {
        return res.status(404).json({ message: "Milestone not found" });
      }
      
      return res.status(200).json(milestone);
    } catch (error) {
      return res.status(500).json({ message: "Failed to fetch milestone" });
    }
  });
  
  apiRouter.post("/milestones", async (req: Request, res: Response) => {
    try {
      console.log("Milestone creation request:", req.body);
      const milestoneInput = insertMilestoneSchema.parse(req.body);
      console.log("Validated milestone input:", milestoneInput);
      const milestone = await storage.createMilestone(milestoneInput);
      return res.status(201).json(milestone);
    } catch (error) {
      console.error("Error creating milestone:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to create milestone", error: String(error) });
    }
  });
  
  apiRouter.put("/milestones/:id", async (req: Request, res: Response) => {
    try {
      const milestoneId = parseInt(req.params.id);
      const milestoneInput = insertMilestoneSchema.partial().parse(req.body);
      const updatedMilestone = await storage.updateMilestone(milestoneId, milestoneInput);
      
      if (!updatedMilestone) {
        return res.status(404).json({ message: "Milestone not found" });
      }
      
      return res.status(200).json(updatedMilestone);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      return res.status(500).json({ message: "Failed to update milestone" });
    }
  });
  
  // Pull Planning API Routes
  
  // Get all pull sessions
  apiRouter.get("/pull-sessions", async (req: Request, res: Response) => {
    try {
      const projectId = req.query.projectId ? parseInt(req.query.projectId as string) : undefined;
      
      // If projectId is provided, get sessions for that project, otherwise return all sessions
      let sessions;
      if (projectId) {
        sessions = await storage.getPullSessionsByProject(projectId);
      } else {
        // Get all sessions by querying each project
        const projects = await storage.getProjects();
        sessions = [];
        
        for (const project of projects) {
          const projectSessions = await storage.getPullSessionsByProject(project.id);
          sessions.push(...projectSessions);
        }
      }
      
      return res.status(200).json(sessions);
    } catch (error) {
      console.error("Error fetching pull sessions:", error);
      return res.status(500).json({ message: "Failed to fetch pull sessions" });
    }
  });
  
  // Get a specific pull session
  apiRouter.get("/pull-sessions/:id", async (req: Request, res: Response) => {
    try {
      const sessionId = parseInt(req.params.id);
      const session = await storage.getPullSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Pull session not found" });
      }
      
      return res.status(200).json(session);
    } catch (error) {
      console.error("Error fetching pull session:", error);
      return res.status(500).json({ message: "Failed to fetch pull session" });
    }
  });
  
  // Create a new pull session with improved data handling
  apiRouter.post("/pull-sessions", async (req: Request, res: Response) => {
    try {
      const sessionData = req.body;
      console.log('Received pull session data:', JSON.stringify(sessionData));
      
      // Create a new cleaned object with only the fields we need
      const cleanedInput: any = {
        name: sessionData.name,
        projectId: sessionData.projectId,
        timeHorizon: sessionData.timeHorizon || 'weekly_work_plan',
        description: sessionData.description || null,
        status: 'draft' // Default status for new sessions
      };
      
      // Process dates properly
      if (sessionData.targetDate) {
        cleanedInput.targetDate = new Date(sessionData.targetDate);
      } else {
        cleanedInput.targetDate = new Date();
      }
      
      if (sessionData.startDate) {
        cleanedInput.startDate = new Date(sessionData.startDate);
      }
      
      if (sessionData.endDate) {
        cleanedInput.endDate = new Date(sessionData.endDate);
      }
      
      // Handle milestone ID properly
      if (sessionData.milestoneId && sessionData.milestoneId !== null) {
        cleanedInput.milestoneId = parseInt(sessionData.milestoneId);
      } else {
        // If null or undefined, don't include the field
        cleanedInput.milestoneId = null;
      }
      
      console.log('Creating pull session with cleaned input:', cleanedInput);
      
      try {
        const newSession = await storage.createPullSession(cleanedInput);
        return res.status(201).json(newSession);
      } catch (dbError: any) {
        console.error('Database error creating pull session:', dbError);
        return res.status(500).json({ 
          message: "Database error creating pull session", 
          details: dbError?.message || 'Unknown database error'
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      console.error("Error creating pull session:", error);
      return res.status(500).json({ message: "Failed to create pull session" });
    }
  });
  
  // Update a pull session with improved date handling
  apiRouter.patch("/pull-sessions/:id", async (req: Request, res: Response) => {
    try {
      const sessionId = parseInt(req.params.id);
      const sessionData = req.body;
      
      // Process dates to ensure they're valid Date objects
      const processedInput: any = { ...sessionData };
      
      if (sessionData.targetDate) {
        processedInput.targetDate = new Date(sessionData.targetDate);
      }
      
      if (sessionData.startDate) {
        processedInput.startDate = new Date(sessionData.startDate);
      }
      
      if (sessionData.endDate) {
        processedInput.endDate = new Date(sessionData.endDate);
      }
      
      console.log('Updating pull session with processed input:', processedInput);
      
      const updatedSession = await storage.updatePullSession(sessionId, processedInput);
      
      if (!updatedSession) {
        return res.status(404).json({ message: "Pull session not found" });
      }
      
      return res.status(200).json(updatedSession);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      console.error("Error updating pull session:", error);
      return res.status(500).json({ message: "Failed to update pull session" });
    }
  });
  
  // Delete a pull session
  apiRouter.delete("/pull-sessions/:id", async (req: Request, res: Response) => {
    try {
      const sessionId = parseInt(req.params.id);
      const success = await storage.deletePullSession(sessionId);
      
      if (!success) {
        return res.status(404).json({ message: "Pull session not found" });
      }
      
      return res.status(200).json({ message: "Pull session deleted successfully" });
    } catch (error) {
      console.error("Error deleting pull session:", error);
      return res.status(500).json({ message: "Failed to delete pull session" });
    }
  });
  
  // Get tasks for a specific pull session
  apiRouter.get("/pull-sessions/:sessionId/tasks", async (req: Request, res: Response) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const tasks = await storage.getPullTasksBySession(sessionId);
      
      return res.status(200).json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      return res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });
  
  // Get specific pull task
  apiRouter.get("/pull-tasks/:id", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const task = await storage.getPullTask(taskId);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      return res.status(200).json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      return res.status(500).json({ message: "Failed to fetch task" });
    }
  });
  
  // Create a new pull task
  apiRouter.post("/pull-tasks", async (req: Request, res: Response) => {
    try {
      const taskInput = req.body;
      const newTask = await storage.createPullTask(taskInput);
      
      return res.status(201).json(newTask);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      console.error("Error creating task:", error);
      return res.status(500).json({ message: "Failed to create task" });
    }
  });
  
  // Update a pull task
  apiRouter.patch("/pull-tasks/:id", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const taskInput = req.body;
      const updatedTask = await storage.updatePullTask(taskId, taskInput);
      
      if (!updatedTask) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      return res.status(200).json(updatedTask);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.format() });
      }
      console.error("Error updating task:", error);
      return res.status(500).json({ message: "Failed to update task" });
    }
  });
  
  // Delete a pull task
  apiRouter.delete("/pull-tasks/:id", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id);
      const success = await storage.deletePullTask(taskId);
      
      if (!success) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      return res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
      console.error("Error deleting task:", error);
      return res.status(500).json({ message: "Failed to delete task" });
    }
  });
  
  // Task prerequisites (dependencies)
  
  // Get prerequisites for a specific task
  apiRouter.get("/pull-tasks/:taskId/prerequisites", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const prerequisites = await storage.getTaskPrerequisites(taskId);
      
      return res.status(200).json(prerequisites);
    } catch (error) {
      console.error("Error fetching task prerequisites:", error);
      return res.status(500).json({ message: "Failed to fetch task prerequisites" });
    }
  });
  
  // Get all task prerequisites for a session
  apiRouter.get("/pull-sessions/:sessionId/task-prerequisites", async (req: Request, res: Response) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const tasks = await storage.getPullTasksBySession(sessionId);
      const prerequisites = [];
      
      // Collect all prerequisites for each task in the session
      for (const task of tasks) {
        const taskPrerequisites = await storage.getTaskPrerequisites(task.id);
        prerequisites.push(...taskPrerequisites);
      }
      
      return res.status(200).json(prerequisites);
    } catch (error) {
      console.error("Error fetching session prerequisites:", error);
      return res.status(500).json({ message: "Failed to fetch session prerequisites" });
    }
  });
  
  // Add a task prerequisite
  apiRouter.post("/task-prerequisites", async (req: Request, res: Response) => {
    try {
      const { taskId, prerequisiteId, relationshipType, lagDays } = req.body;
      const prerequisite = await storage.addTaskPrerequisite(
        parseInt(taskId), 
        parseInt(prerequisiteId),
        relationshipType,
        lagDays
      );
      
      return res.status(201).json(prerequisite);
    } catch (error) {
      console.error("Error adding task prerequisite:", error);
      return res.status(500).json({ message: "Failed to add task prerequisite" });
    }
  });
  
  // Remove a task prerequisite
  apiRouter.delete("/task-prerequisites/:taskId/:prerequisiteId", async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const prerequisiteId = parseInt(req.params.prerequisiteId);
      const success = await storage.removeTaskPrerequisite(taskId, prerequisiteId);
      
      if (!success) {
        return res.status(404).json({ message: "Task prerequisite not found" });
      }
      
      return res.status(200).json({ message: "Task prerequisite removed successfully" });
    } catch (error) {
      console.error("Error removing task prerequisite:", error);
      return res.status(500).json({ message: "Failed to remove task prerequisite" });
    }
  });
  
  apiRouter.delete("/milestones/:id", async (req: Request, res: Response) => {
    try {
      const milestoneId = parseInt(req.params.id);
      const deleted = await storage.deleteMilestone(milestoneId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Milestone not found" });
      }
      
      return res.status(204).end();
    } catch (error) {
      return res.status(500).json({ message: "Failed to delete milestone" });
    }
  });
  
  // AI-powered Constraint Prediction and Risk Analysis routes
  
  // Predict constraints for a project
  apiRouter.post("/ai/predict-constraints", async (req: Request, res: Response) => {
    try {
      const { projectId } = req.body;
      
      if (!projectId) {
        return res.status(400).json({ message: "Project ID is required" });
      }
      
      // Get project data for analysis
      const project = await storage.getProject(parseInt(projectId));
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      // Get phases and tasks for the project
      const phases = await storage.getPhasesByProject(project.id);
      const tasks = await storage.getTasks(project.id);
      
      // Get existing constraints
      const existingConstraints = await storage.getConstraintsByProject(project.id);
      
      // Prepare data for AI analysis
      const projectData = {
        project,
        phases,
        tasks,
        existingConstraints
      };
      
      // Get constraint predictions from OpenAI
      const predictions = await predictConstraints(projectData);
      
      return res.status(200).json(predictions);
    } catch (error: any) {
      console.error("Error predicting constraints:", error);
      return res.status(500).json({ 
        message: "Failed to predict constraints", 
        error: error?.message || 'Unknown error'
      });
    }
  });

  // Analyze risks for project tasks
  apiRouter.post("/ai/analyze-risks", async (req: Request, res: Response) => {
    try {
      const { projectId } = req.body;
      
      if (!projectId) {
        return res.status(400).json({ message: "Project ID is required" });
      }
      
      // Get tasks for analysis
      const tasks = await storage.getTasks(parseInt(projectId));
      if (!tasks.length) {
        return res.status(404).json({ message: "No tasks found for this project" });
      }
      
      // For each task, get its constraints and dependencies
      const tasksWithDetails = await Promise.all(tasks.map(async (task) => {
        const constraints = await storage.getConstraintsByTask(task.id);
        const dependencies = await storage.getTaskDependencies(task.id);
        return {
          ...task,
          constraints,
          dependencies
        };
      }));
      
      // Get risk analysis from OpenAI
      const analysis = await analyzeRisks(tasksWithDetails);
      
      return res.status(200).json(analysis);
    } catch (error: any) {
      console.error("Error analyzing risks:", error);
      return res.status(500).json({ 
        message: "Failed to analyze risks", 
        error: error?.message || 'Unknown error'
      });
    }
  });

  // AI Suggestions API endpoint
  apiRouter.post("/ai/suggestions", async (req: Request, res: Response) => {
    try {
      // Validate input
      const { contextData } = req.body;
      
      if (!contextData || !contextData.pageType || !contextData.context) {
        return res.status(400).json({ message: "Missing required contextData fields" });
      }
      
      // We're already using fallback suggestions rather than calling OpenAI directly
      // This ensures consistent behavior without requiring an API key
      const fallbackSuggestions = getFallbackSuggestions(contextData.pageType);
      
      return res.status(200).json({ suggestions: fallbackSuggestions });
    } catch (error: any) {
      console.error("Error getting AI suggestions:", error);
      return res.status(500).json({ 
        message: "Failed to get AI suggestions", 
        error: error.message 
      });
    }
  });
  
  // File Upload Routes
  
  // XER (Primavera P6) file import
  apiRouter.post("/import/p6", upload.single('file'), async (req: Request, res: Response) => {
    try {
      console.log("Received P6 import request");
      
      if (!req.file) {
        console.log("No file attached to the request");
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      console.log("File received:", req.file.originalname, "size:", req.file.size);
      
      const projectId = parseInt(req.body.projectId);
      if (isNaN(projectId)) {
        console.log("Invalid projectId:", req.body.projectId);
        return res.status(400).json({ message: "Valid projectId is required" });
      }
      
      console.log("Processing for project ID:", projectId);
      
      // Get file path
      const filePath = req.file.path;
      console.log("File saved to:", filePath);
      
      // Check if the uploads directory exists 
      const uploadDir = path.resolve('./uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
        console.log("Created uploads directory:", uploadDir);
      }
      
      try {
        let milestones: any[] = [];
        let tasks: any[] = [];
        
        // Determine file type and parse accordingly
        const fileExtension = path.extname(req.file.originalname).toLowerCase();
        
        if (fileExtension === '.xlsx' || fileExtension === '.xls') {
          // Parse Excel file
          console.log("Parsing Excel file...");
          const XLSX = require('xlsx');
          const workbook = XLSX.readFile(filePath);
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const data = XLSX.utils.sheet_to_json(worksheet);
          
          console.log("Excel data parsed successfully:", `Found ${data.length} rows`);
          
          // Convert Excel data to milestones
          milestones = data.map((row: any, index: number) => {
            // Try different column name variations for milestone data
            const name = row['Name'] || row['Milestone'] || row['Activity'] || row['Task'] || `Milestone ${index + 1}`;
            const description = row['Description'] || row['Notes'] || '';
            const dateField = row['Date'] || row['Due Date'] || row['Finish'] || row['End Date'] || new Date();
            
            // Parse date - handle various formats
            let date = new Date();
            if (dateField) {
              if (typeof dateField === 'number') {
                // Excel serial date
                date = new Date((dateField - 25569) * 86400 * 1000);
              } else {
                date = new Date(dateField);
              }
            }
            
            return {
              name: String(name),
              date: isNaN(date.getTime()) ? new Date() : date,
              status: 'planned' as 'planned',
              description: String(description),
              projectId,
              priority: index + 1
            };
          });
          
        } else if (fileExtension === '.xer' || fileExtension === '.xml') {
          // Parse XER/XML file (existing functionality)
          console.log("Parsing XER file...");
          const xerData = await parseXERFile(filePath);
          console.log("XER data parsed successfully:", 
            `Found ${xerData.tasks.length} tasks and ${xerData.milestones.length} milestones`);
          
          // Convert to system format
          console.log("Converting to system format...");
          const converted = convertXERToSystemFormat(xerData, projectId);
          milestones = converted.milestones;
          tasks = converted.tasks;
        } else {
          throw new Error('Unsupported file format');
        }
        
        // Store results
        const importResults = {
          milestones: {
            total: milestones.length,
            imported: 0
          },
          tasks: {
            total: tasks.length,
            imported: 0
          }
        };
        
        // Import milestones
        console.log("Importing milestones to database...");
        for (const milestone of milestones) {
          try {
            await storage.createMilestone(milestone);
            importResults.milestones.imported++;
            console.log("Imported milestone:", milestone.name);
          } catch (importError) {
            console.error('Failed to import milestone:', importError);
          }
        }
        
        // Clean up file
        fs.unlink(filePath, (err) => {
          if (err) console.error("Failed to delete temp file:", err);
          else console.log("Temporary file deleted:", filePath);
        });
        
        console.log("Import complete, sending response");
        return res.status(200).json({
          message: "P6 file imported successfully",
          results: importResults
        });
      } catch (parseError: unknown) {
        console.error("Error during P6 import:", parseError);
        return res.status(500).json({ 
          message: "Failed to parse P6 file", 
          error: parseError instanceof Error ? parseError.message : "Unknown error" 
        });
      }
    } catch (routeError: unknown) {
      console.error("Error in P6 import route:", routeError);
      return res.status(500).json({ 
        message: "Server error during P6 import", 
        error: routeError instanceof Error ? routeError.message : "Unknown error" 
      });
    }
  });
  
  // Add Pull Planning routes
  apiRouter.use(pullPlanningRoutes);
  
  // Set up the API router
  app.use("/api", apiRouter);
  
  // Set up HTTP server
  const httpServer = createServer(app);
  
  // Set up WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log('Received message:', data);
        
        // Broadcast to all clients
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });
  
  return httpServer;
}
