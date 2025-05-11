// Add these methods to DatabaseStorage.ts

// Pull Planning
async getPullSessions(): Promise<PullSession[]> {
  return await db
    .select()
    .from(pullSessions);
}

// Pull Tasks
async getPullTask(id: number): Promise<PullTask | undefined> {
  const [task] = await db
    .select()
    .from(pullTasks)
    .where(eq(pullTasks.id, id));
  
  return task;
}