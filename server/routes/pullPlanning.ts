import { Router, Request, Response } from 'express';
import { storage } from '../storage';
import { insertPullSessionSchema, insertPullTaskSchema } from '@shared/schema';
import { z } from 'zod';

const router = Router();

// Get all pull planning sessions for a project
router.get('/projects/:projectId/pull-sessions', async (req: Request, res: Response) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const sessions = await storage.getPullSessionsByProject(projectId);
    res.json(sessions);
  } catch (error) {
    console.error('Failed to get pull sessions:', error);
    res.status(500).json({ error: 'Failed to get pull sessions' });
  }
});

// Get a specific pull planning session
router.get('/pull-sessions/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const session = await storage.getPullSession(id);
    
    if (!session) {
      return res.status(404).json({ error: 'Pull session not found' });
    }
    
    res.json(session);
  } catch (error) {
    console.error('Failed to get pull session:', error);
    res.status(500).json({ error: 'Failed to get pull session' });
  }
});

// Create a new pull planning session
router.post('/pull-sessions', async (req: Request, res: Response) => {
  try {
    const sessionData = insertPullSessionSchema.parse(req.body);
    const session = await storage.createPullSession(sessionData);
    res.status(201).json(session);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Failed to create pull session:', error);
    res.status(500).json({ error: 'Failed to create pull session' });
  }
});

// Update a pull planning session
router.put('/pull-sessions/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const sessionData = insertPullSessionSchema.partial().parse(req.body);
    const updatedSession = await storage.updatePullSession(id, sessionData);
    
    if (!updatedSession) {
      return res.status(404).json({ error: 'Pull session not found' });
    }
    
    res.json(updatedSession);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Failed to update pull session:', error);
    res.status(500).json({ error: 'Failed to update pull session' });
  }
});

// Delete a pull planning session
router.delete('/pull-sessions/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await storage.deletePullSession(id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Pull session not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to delete pull session:', error);
    res.status(500).json({ error: 'Failed to delete pull session' });
  }
});

// Get all tasks for a pull planning session
router.get('/pull-sessions/:sessionId/tasks', async (req: Request, res: Response) => {
  try {
    const sessionId = parseInt(req.params.sessionId);
    const tasks = await storage.getPullTasksBySession(sessionId);
    res.json(tasks);
  } catch (error) {
    console.error('Failed to get pull tasks:', error);
    res.status(500).json({ error: 'Failed to get pull tasks' });
  }
});

// Create a new pull task
router.post('/pull-tasks', async (req: Request, res: Response) => {
  try {
    const taskData = insertPullTaskSchema.parse(req.body);
    const task = await storage.createPullTask(taskData);
    res.status(201).json(task);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Failed to create pull task:', error);
    res.status(500).json({ error: 'Failed to create pull task' });
  }
});

// Update a pull task
router.put('/pull-tasks/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const taskData = insertPullTaskSchema.partial().parse(req.body);
    const updatedTask = await storage.updatePullTask(id, taskData);
    
    if (!updatedTask) {
      return res.status(404).json({ error: 'Pull task not found' });
    }
    
    res.json(updatedTask);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Failed to update pull task:', error);
    res.status(500).json({ error: 'Failed to update pull task' });
  }
});

// Delete a pull task
router.delete('/pull-tasks/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await storage.deletePullTask(id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Pull task not found' });
    }
    
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to delete pull task:', error);
    res.status(500).json({ error: 'Failed to delete pull task' });
  }
});

// Reorder tasks in a pull planning session
router.post('/pull-tasks/reorder', async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      tasks: z.array(z.object({
        id: z.number(),
        order: z.number()
      }))
    });
    
    const { tasks } = schema.parse(req.body);
    
    for (const task of tasks) {
      await storage.updatePullTask(task.id, { order: task.order });
    }
    
    res.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Failed to reorder tasks:', error);
    res.status(500).json({ error: 'Failed to reorder tasks' });
  }
});

// Add prerequisite to a task
router.post('/pull-tasks/:taskId/prerequisites', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const { prerequisiteId } = req.body;
    
    if (!prerequisiteId || typeof prerequisiteId !== 'number') {
      return res.status(400).json({ error: 'Valid prerequisiteId is required' });
    }
    
    await storage.addTaskPrerequisite(taskId, prerequisiteId);
    res.status(201).json({ success: true });
  } catch (error) {
    console.error('Failed to add prerequisite:', error);
    res.status(500).json({ error: 'Failed to add prerequisite' });
  }
});

// Remove prerequisite from a task
router.delete('/pull-tasks/:taskId/prerequisites/:prerequisiteId', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const prerequisiteId = parseInt(req.params.prerequisiteId);
    
    await storage.removeTaskPrerequisite(taskId, prerequisiteId);
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to remove prerequisite:', error);
    res.status(500).json({ error: 'Failed to remove prerequisite' });
  }
});

// Get prerequisites for a task
router.get('/pull-tasks/:taskId/prerequisites', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const prerequisites = await storage.getTaskPrerequisites(taskId);
    res.json(prerequisites);
  } catch (error) {
    console.error('Failed to get prerequisites:', error);
    res.status(500).json({ error: 'Failed to get prerequisites' });
  }
});

export default router;