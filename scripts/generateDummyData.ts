import { db } from '../server/db';
import { 
  projects,
  phases,
  tasks,
  trades,
  constraints,
  milestones,
  makeReadyWorkflows,
  makeReadyChecklist,
  commitments,
  varianceLogs,
  pullSessions,
  pullTasks,
  taskPrerequisites,
  makeReadyProcessTypes
} from '../shared/schema';
import { sql } from 'drizzle-orm';
import { add, format, subDays, addDays } from 'date-fns';

/**
 * Generate dummy data for the Last Planner System application
 * This script will populate the database with realistic construction project data
 */

// Helper function to generate random dates within a range
const randomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to select random item from array
const randomItem = <T>(items: T[]): T => {
  return items[Math.floor(Math.random() * items.length)];
};

// Helper function to generate status based on due date
const getStatusFromDate = (dueDate: Date) => {
  const today = new Date();
  const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilDue < 0) return 'overdue';
  if (daysUntilDue < 3) return 'at_risk';
  if (daysUntilDue < 7) return 'in_progress';
  return 'on_track';
};

// Helper function to generate random boolean with probability
const randomBoolean = (probability = 0.5) => Math.random() < probability;

// Constraint types that commonly occur in construction projects
const constraintTypes = [
  'Design',
  'Information',
  'Material',
  'Equipment',
  'Labor',
  'Predecessor Activity',
  'Permits',
  'Space',
  'External Conditions',
  'Safety'
];

// Constraint statuses
const constraintStatuses = ['open', 'in_progress', 'resolved', 'closed'];

// Tasks statuses
const taskStatuses = ['not_started', 'in_progress', 'completed', 'delayed', 'at_risk'];

// Phase names for construction projects
const phaseNames = [
  'Site Preparation',
  'Foundation',
  'Structural Framing',
  'Exterior Envelope',
  'Roofing',
  'MEP Rough-In',
  'Interior Finishes',
  'Landscaping',
  'Commissioning',
  'Project Closeout'
];

// Trade names
const tradeNames = [
  { name: 'Structural', color: '#6b7280' },
  { name: 'Electrical', color: '#facc15' },
  { name: 'Plumbing', color: '#3b82f6' },
  { name: 'HVAC', color: '#ef4444' },
  { name: 'Concrete', color: '#a3a3a3' },
  { name: 'Drywall', color: '#f5f5f4' },
  { name: 'Painting', color: '#ec4899' },
  { name: 'Flooring', color: '#92400e' },
  { name: 'Landscaping', color: '#16a34a' },
  { name: 'Masonry', color: '#b45309' }
];

// Variance reasons
const varianceReasons = [
  'Weather Delay',
  'Material Delivery Delay',
  'Labor Shortage',
  'Design Change',
  'Scope Change',
  'Quality Issue',
  'Coordination Issue',
  'Equipment Malfunction',
  'Safety Incident',
  'Permit Delay'
];

// Process types for make-ready process
const processTypes = [
  { name: 'Design Coordination', color: '#818cf8', description: 'Coordination of design elements' },
  { name: 'MEP Coordination', color: '#60a5fa', description: 'Mechanical, electrical, and plumbing coordination' },
  { name: 'Material Procurement', color: '#34d399', description: 'Ordering and delivery of materials' },
  { name: 'Shop Drawings', color: '#fcd34d', description: 'Preparation and review of shop drawings' },
  { name: 'Permit Approval', color: '#f87171', description: 'Obtaining necessary permits' },
  { name: 'Quality Control', color: '#a78bfa', description: 'Quality assurance and control processes' },
  { name: 'Prefabrication', color: '#fb923c', description: 'Off-site fabrication of components' }
];

// Generate a complete project with all related data
async function generateProjectData() {
  try {
    console.log('Starting data generation...');
    
    // Clear existing data (optional)
    await clearExistingData();
    
    // Create trades first
    const tradeIds = await createTrades();
    console.log(`Created ${tradeIds.length} trades`);
    
    // Create make-ready process types
    const processTypeIds = await createProcessTypes();
    console.log(`Created ${processTypeIds.length} process types`);
    
    // Create multiple projects
    const projectIds = await createProjects(3); // Create 3 projects
    console.log(`Created ${projectIds.length} projects`);
    
    // For each project, create related data
    for (const projectId of projectIds) {
      // Create phases
      const phaseIds = await createPhases(projectId, 5); // Create 5 phases per project
      console.log(`Created ${phaseIds.length} phases for project ${projectId}`);
      
      // Create milestones
      const milestoneIds = await createMilestones(projectId, 8); // Create 8 milestones per project
      console.log(`Created ${milestoneIds.length} milestones for project ${projectId}`);
      
      // Create tasks for each phase
      let allTaskIds: number[] = [];
      for (const phaseId of phaseIds) {
        const taskIds = await createTasks(projectId, phaseId, tradeIds, 8); // Create 8 tasks per phase
        allTaskIds = [...allTaskIds, ...taskIds];
      }
      console.log(`Created ${allTaskIds.length} tasks for project ${projectId}`);
      
      // Create task dependencies
      await createTaskDependencies(allTaskIds);
      
      // Create constraints for tasks
      const constraintIds = await createConstraints(projectId, allTaskIds);
      console.log(`Created ${constraintIds.length} constraints for project ${projectId}`);
      
      // Create make-ready workflows for tasks
      const workflowIds = await createMakeReadyWorkflows(allTaskIds, processTypeIds);
      console.log(`Created ${workflowIds.length} make-ready workflows for project ${projectId}`);
      
      // Create make-ready checklists for tasks
      const checklistIds = await createMakeReadyChecklists(allTaskIds);
      console.log(`Created ${checklistIds.length} make-ready checklists for project ${projectId}`);
      
      // Create commitments
      const commitmentIds = await createCommitments(projectId, allTaskIds);
      console.log(`Created ${commitmentIds.length} commitments for project ${projectId}`);
      
      // Create variance logs
      const varianceLogIds = await createVarianceLogs(allTaskIds);
      console.log(`Created ${varianceLogIds.length} variance logs for project ${projectId}`);
      
      // Create pull planning sessions
      const sessionIds = await createPullSessions(projectId, 3); // Create 3 pull sessions per project
      console.log(`Created ${sessionIds.length} pull sessions for project ${projectId}`);
      
      // Create pull tasks for each session
      for (const sessionId of sessionIds) {
        const pullTaskIds = await createPullTasks(sessionId, 12); // Create 12 tasks per session
        
        // Create task prerequisites
        await createTaskPrerequisites(pullTaskIds);
        
        console.log(`Created ${pullTaskIds.length} pull tasks for session ${sessionId}`);
      }
    }
    
    console.log('Data generation completed successfully!');
  } catch (error) {
    console.error('Error generating data:', error);
  }
}

// Clear all existing data
async function clearExistingData() {
  // Drop all constraints first because of foreign keys
  await db.delete(taskPrerequisites);
  await db.delete(pullTasks);
  await db.delete(pullSessions);
  await db.delete(varianceLogs);
  await db.delete(commitments);
  await db.delete(makeReadyChecklist);
  await db.delete(makeReadyWorkflows);
  await db.delete(constraints);
  await db.delete(tasks);
  await db.delete(milestones);
  await db.delete(phases);
  await db.delete(projects);
  await db.delete(trades);
  await db.delete(makeReadyProcessTypes);
}

// Create trades
async function createTrades() {
  const ids: number[] = [];
  
  for (const trade of tradeNames) {
    const [result] = await db.insert(trades).values(trade).returning({ id: trades.id });
    ids.push(result.id);
  }
  
  return ids;
}

// Create process types
async function createProcessTypes() {
  const ids: number[] = [];
  
  for (const process of processTypes) {
    const [result] = await db
      .insert(makeReadyProcessTypes)
      .values(process)
      .returning({ id: makeReadyProcessTypes.id });
    ids.push(result.id);
  }
  
  return ids;
}

// Create projects
async function createProjects(count: number) {
  const ids: number[] = [];
  
  for (let i = 0; i < count; i++) {
    const startDate = randomDate(
      subDays(new Date(), 30), // Start date between 30 days ago
      subDays(new Date(), 1)   // and yesterday
    );
    
    const endDate = randomDate(
      addDays(new Date(), 90),  // End date between 90 days
      addDays(new Date(), 365)  // and 365 days from now
    );
    
    const [result] = await db.insert(projects).values({
      name: `Project ${i + 1}`,
      description: `Description for Project ${i + 1}`,
      location: `Location ${i + 1}`,
      startDate: startDate,
      endDate: endDate,
      status: randomItem(['active', 'planning', 'completed', 'on_hold']),
      clientName: `Client ${i + 1}`,
      clientContact: `client${i + 1}@example.com`,
      budget: Math.floor(Math.random() * 50000000) + 1000000,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: projects.id });
    
    ids.push(result.id);
  }
  
  return ids;
}

// Create phases for a project
async function createPhases(projectId: number, count: number) {
  const ids: number[] = [];
  
  // Use a subset of phase names to ensure uniqueness
  const selectedPhases = phaseNames.slice(0, count);
  
  for (let i = 0; i < count; i++) {
    const [result] = await db.insert(phases).values({
      projectId,
      name: selectedPhases[i],
      order: i + 1,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: phases.id });
    
    ids.push(result.id);
  }
  
  return ids;
}

// Create milestones for a project
async function createMilestones(projectId: number, count: number) {
  const ids: number[] = [];
  
  const projectInfo = await db.select().from(projects).where(sql`${projects.id} = ${projectId}`);
  const projectStartDate = new Date(projectInfo[0].startDate);
  const projectEndDate = new Date(projectInfo[0].endDate);
  
  const milestoneTypes = ['Contract Milestone', 'Payment Milestone', 'Project Milestone', 'Delivery Milestone'];
  
  for (let i = 0; i < count; i++) {
    // Calculate a reasonable date within the project timeline
    const dueDate = new Date(
      projectStartDate.getTime() + 
      (i / count) * (projectEndDate.getTime() - projectStartDate.getTime())
    );
    
    const [result] = await db.insert(milestones).values({
      projectId,
      name: `MS-${i + 1}: Milestone ${i + 1}`,
      description: `Description for milestone ${i + 1}`,
      dueDate,
      status: getStatusFromDate(dueDate),
      type: randomItem(milestoneTypes),
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: milestones.id });
    
    ids.push(result.id);
  }
  
  return ids;
}

// Create tasks for a phase
async function createTasks(projectId: number, phaseId: number, tradeIds: number[], count: number) {
  const ids: number[] = [];
  
  const phaseInfo = await db.select().from(phases).where(sql`${phases.id} = ${phaseId}`);
  const phaseName = phaseInfo[0].name;
  
  // Get project dates to ensure tasks fall within project timeline
  const projectInfo = await db.select().from(projects).where(sql`${projects.id} = ${projectId}`);
  const projectStart = new Date(projectInfo[0].startDate);
  const projectEnd = new Date(projectInfo[0].endDate);
  
  // Generate task templates based on phase type
  const taskTemplates = generateTaskTemplatesForPhase(phaseName);
  
  // Use templates or generate random tasks if not enough templates
  const actualTaskCount = Math.min(count, taskTemplates.length);
  
  for (let i = 0; i < actualTaskCount; i++) {
    const template = taskTemplates[i];
    const tradeId = randomItem(tradeIds);
    
    // Generate start and end dates within project timeline
    const startDate = randomDate(projectStart, new Date(
      projectStart.getTime() + 0.8 * (projectEnd.getTime() - projectStart.getTime())
    ));
    
    const duration = Math.floor(Math.random() * 14) + 1; // 1-14 days duration
    const endDate = addDays(startDate, duration);
    
    const [result] = await db.insert(tasks).values({
      projectId,
      phaseId,
      name: template.name,
      description: template.description || `Description for ${template.name}`,
      startDate,
      endDate,
      duration,
      status: randomItem(taskStatuses),
      tradeId,
      assignedTo: `Person ${i + 1}`,
      priority: randomItem(['low', 'medium', 'high', 'critical']),
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: tasks.id });
    
    ids.push(result.id);
  }
  
  return ids;
}

// Create task dependencies
async function createTaskDependencies(taskIds: number[]) {
  for (let i = 1; i < taskIds.length; i++) {
    if (randomBoolean(0.7)) { // 70% chance of creating a dependency
      const sourceTask = taskIds[i];
      const targetTask = taskIds[i - 1]; // Previous task as predecessor
      
      try {
        // Ensure we don't create duplicate or circular dependencies
        await db.insert(taskPrerequisites).values({
          taskId: sourceTask,
          prerequisiteId: targetTask,
          relationshipType: randomItem(['FS', 'FF', 'SS', 'SF']), // Finish-Start, Finish-Finish, etc.
          lag: Math.floor(Math.random() * 4),
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (error) {
        console.warn(`Failed to create task dependency ${sourceTask} -> ${targetTask}`);
      }
    }
  }
}

// Create constraints for tasks
async function createConstraints(projectId: number, taskIds: number[]) {
  const ids: number[] = [];
  
  for (const taskId of taskIds) {
    if (randomBoolean(0.5)) { // 50% chance for a task to have constraints
      const numConstraints = Math.floor(Math.random() * 3) + 1;
      
      for (let i = 0; i < numConstraints; i++) {
        const status = randomItem(constraintStatuses);
        let resolvedDate = null;
        if (status === 'resolved' || status === 'closed') {
          resolvedDate = new Date();
        }
        
        const [result] = await db.insert(constraints).values({
          taskId,
          description: `Constraint ${i + 1} for task ${taskId}`,
          type: randomItem(constraintTypes),
          status,
          priority: randomItem(['low', 'medium', 'high', 'critical']),
          dueDate: randomDate(new Date(), addDays(new Date(), 21)),
          assignedTo: `Person ${i + 1}`,
          resolvedDate,
          resolution: resolvedDate ? `Resolution for constraint ${i + 1}` : null,
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning({ id: constraints.id });
        
        ids.push(result.id);
      }
    }
  }
  
  return ids;
}

// Create make-ready workflows for tasks
async function createMakeReadyWorkflows(taskIds: number[], processTypeIds: number[]) {
  const ids: number[] = [];
  
  for (const taskId of taskIds) {
    if (randomBoolean(0.6)) { // 60% chance of having workflows
      const numWorkflows = Math.floor(Math.random() * 2) + 1;
      
      for (let i = 0; i < numWorkflows; i++) {
        const processTypeId = randomItem(processTypeIds);
        const dueDate = randomDate(new Date(), addDays(new Date(), 14));
        
        const [result] = await db.insert(makeReadyWorkflows).values({
          taskId,
          processTypeId,
          status: randomItem(['not_started', 'in_progress', 'completed', 'on_hold']),
          dueDate,
          assignedTo: `Person ${i + 1}`,
          notes: `Notes for workflow ${i + 1}`,
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning({ id: makeReadyWorkflows.id });
        
        ids.push(result.id);
      }
    }
  }
  
  return ids;
}

// Create make-ready checklists for tasks
async function createMakeReadyChecklists(taskIds: number[]) {
  const ids: number[] = [];
  
  for (const taskId of taskIds) {
    if (randomBoolean(0.7)) { // 70% chance of having checklists
      const checklistItems = [
        'Materials ordered',
        'Shop drawings approved',
        'Permits obtained',
        'Equipment scheduled',
        'Predecessor activities completed',
        'Safety plan in place',
        'QA/QC requirements reviewed'
      ];
      
      for (const item of checklistItems) {
        if (randomBoolean(0.8)) { // Not all checklist items for all tasks
          const [result] = await db.insert(makeReadyChecklist).values({
            taskId,
            description: item,
            isComplete: randomBoolean(0.4), // 40% chance of being completed
            assignedTo: `Person ${Math.floor(Math.random() * 10) + 1}`,
            dueDate: randomDate(new Date(), addDays(new Date(), 10)),
            createdAt: new Date(),
            updatedAt: new Date()
          }).returning({ id: makeReadyChecklist.id });
          
          ids.push(result.id);
        }
      }
    }
  }
  
  return ids;
}

// Create commitments for a project's tasks
async function createCommitments(projectId: number, taskIds: number[]) {
  const ids: number[] = [];
  
  // Create past, current, and future weekly commitments
  const weeks = [-1, 0, 1]; // Last week, current week, next week
  
  for (const weekOffset of weeks) {
    const startOfWeek = weekOffset < 0 
      ? subDays(new Date(), 7 * Math.abs(weekOffset)) 
      : addDays(new Date(), 7 * weekOffset);
      
    // For each week, create commitments for some tasks
    for (const taskId of taskIds) {
      if (randomBoolean(0.3)) { // 30% chance of creating a commitment
        const promisedDate = addDays(startOfWeek, Math.floor(Math.random() * 7));
        const isCompleted = promisedDate < new Date() && randomBoolean(0.8);
        
        const [result] = await db.insert(commitments).values({
          projectId,
          taskId,
          weekStartDate: startOfWeek,
          promisedDate,
          actualDate: isCompleted ? addDays(promisedDate, Math.floor(Math.random() * 5) - 1) : null,
          status: isCompleted 
            ? (randomBoolean(0.8) ? 'completed' : 'completed_late') 
            : (promisedDate < new Date() ? 'missed' : 'planned'),
          assignedTo: `Person ${Math.floor(Math.random() * 10) + 1}`,
          notes: `Notes for commitment to task ${taskId}`,
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning({ id: commitments.id });
        
        ids.push(result.id);
      }
    }
  }
  
  return ids;
}

// Create variance logs for tasks
async function createVarianceLogs(taskIds: number[]) {
  const ids: number[] = [];
  
  for (const taskId of taskIds) {
    if (randomBoolean(0.25)) { // 25% chance of having variance log
      const [result] = await db.insert(varianceLogs).values({
        taskId,
        date: randomDate(subDays(new Date(), 30), new Date()),
        reason: randomItem(varianceReasons),
        impact: Math.floor(Math.random() * 5) + 1, // 1-5 impact scale
        description: `Variance description for task ${taskId}`,
        actionTaken: `Action taken for variance on task ${taskId}`,
        reportedBy: `Person ${Math.floor(Math.random() * 5) + 1}`,
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning({ id: varianceLogs.id });
      
      ids.push(result.id);
    }
  }
  
  return ids;
}

// Create pull planning sessions for a project
async function createPullSessions(projectId: number, count: number) {
  const ids: number[] = [];
  
  for (let i = 0; i < count; i++) {
    const sessionDate = addDays(new Date(), i * 14 - 14); // Past, current, future sessions
    
    const [result] = await db.insert(pullSessions).values({
      projectId,
      name: `${format(sessionDate, 'MMM dd')} Pull Planning Session`,
      date: sessionDate,
      location: `Room ${i + 1}`,
      facilitator: `Facilitator ${i + 1}`,
      notes: `Notes for session ${i + 1}`,
      status: sessionDate < new Date() ? 'completed' : 'scheduled',
      targetDates: JSON.stringify({
        start: format(addDays(sessionDate, 7), 'yyyy-MM-dd'),
        end: format(addDays(sessionDate, 28), 'yyyy-MM-dd')
      }),
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: pullSessions.id });
    
    ids.push(result.id);
  }
  
  return ids;
}

// Create pull tasks for a session
async function createPullTasks(sessionId: number, count: number) {
  const ids: number[] = [];
  
  // Get the target dates from the session
  const sessionInfo = await db.select().from(pullSessions).where(sql`${pullSessions.id} = ${sessionId}`);
  const targetDates = JSON.parse(sessionInfo[0].targetDates);
  const startDate = new Date(targetDates.start);
  const endDate = new Date(targetDates.end);
  
  for (let i = 0; i < count; i++) {
    const [result] = await db.insert(pullTasks).values({
      sessionId,
      description: `Pull task ${i + 1} for session ${sessionId}`,
      duration: Math.floor(Math.random() * 5) + 1,
      dueDate: randomDate(startDate, endDate),
      assignedTo: `Person ${i + 1}`,
      notes: `Notes for pull task ${i + 1}`,
      status: randomItem(['planned', 'in_progress', 'completed', 'at_risk']),
      tradeName: randomItem(tradeNames).name,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning({ id: pullTasks.id });
    
    ids.push(result.id);
  }
  
  return ids;
}

// Create task prerequisites (dependencies for pull tasks)
async function createTaskPrerequisites(taskIds: number[]) {
  if (taskIds.length < 2) return; // Need at least 2 tasks for dependencies
  
  for (let i = 1; i < taskIds.length; i++) {
    if (randomBoolean(0.7)) { // 70% chance of creating a prerequisite
      const taskId = taskIds[i];
      const prerequisiteId = taskIds[i - 1]; // Previous task as prerequisite
      
      try {
        await db.insert(taskPrerequisites).values({
          taskId,
          prerequisiteId,
          relationship: randomItem(['FS', 'FF', 'SS', 'SF']),
          lag: Math.floor(Math.random() * 3),
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (error) {
        console.warn(`Failed to create task prerequisite ${taskId} -> ${prerequisiteId}`);
      }
    }
  }
}

// Generate task templates based on phase type
function generateTaskTemplatesForPhase(phaseName: string): { name: string, description?: string }[] {
  switch (phaseName) {
    case 'Site Preparation':
      return [
        { name: 'Site clearing and grubbing' },
        { name: 'Temporary facilities setup' },
        { name: 'Erosion control measures' },
        { name: 'Site utilities location' },
        { name: 'Rough grading' },
        { name: 'Access roads establishment' },
        { name: 'Temporary fencing installation' },
        { name: 'Tree protection' }
      ];
      
    case 'Foundation':
      return [
        { name: 'Foundation layout' },
        { name: 'Excavation' },
        { name: 'Footing formwork' },
        { name: 'Reinforcement placement' },
        { name: 'Concrete pouring - footings' },
        { name: 'Foundation wall formwork' },
        { name: 'Waterproofing' },
        { name: 'Drainage systems installation' }
      ];
      
    case 'Structural Framing':
      return [
        { name: 'Steel column erection' },
        { name: 'Steel beam installation' },
        { name: 'Floor decking' },
        { name: 'Concrete slab pouring' },
        { name: 'Structural connections' },
        { name: 'Truss installation' },
        { name: 'Bracing installation' },
        { name: 'Quality control inspections' }
      ];
      
    case 'Exterior Envelope':
      return [
        { name: 'Exterior wall framing' },
        { name: 'Sheathing installation' },
        { name: 'Window installation' },
        { name: 'Door installation' },
        { name: 'Exterior insulation' },
        { name: 'Weather barrier application' },
        { name: 'Cladding installation' },
        { name: 'Sealant application' }
      ];
      
    case 'Roofing':
      return [
        { name: 'Roof substrate preparation' },
        { name: 'Roofing underlayment' },
        { name: 'Flashing installation' },
        { name: 'Roofing material installation' },
        { name: 'Roof penetrations' },
        { name: 'Edge detailing' },
        { name: 'Roof drainage systems' },
        { name: 'Roof inspection' }
      ];
      
    case 'MEP Rough-In':
      return [
        { name: 'HVAC duct installation' },
        { name: 'Electrical conduit installation' },
        { name: 'Plumbing pipe installation' },
        { name: 'Sprinkler system rough-in' },
        { name: 'Equipment installation' },
        { name: 'MEP coordination' },
        { name: 'In-wall inspections' },
        { name: 'Above-ceiling inspections' }
      ];
      
    case 'Interior Finishes':
      return [
        { name: 'Drywall installation' },
        { name: 'Taping and mudding' },
        { name: 'Interior painting' },
        { name: 'Ceiling installation' },
        { name: 'Flooring installation' },
        { name: 'Millwork installation' },
        { name: 'Door and hardware installation' },
        { name: 'Finish trim work' }
      ];
      
    case 'Landscaping':
      return [
        { name: 'Final grading' },
        { name: 'Irrigation system installation' },
        { name: 'Hardscape installation' },
        { name: 'Softscape planting' },
        { name: 'Site furnishings' },
        { name: 'Lighting installation' },
        { name: 'Site cleanup' },
        { name: 'Landscape inspection' }
      ];
      
    case 'Commissioning':
      return [
        { name: 'HVAC balancing' },
        { name: 'Electrical testing' },
        { name: 'Plumbing testing' },
        { name: 'Fire protection testing' },
        { name: 'Building automation system setup' },
        { name: 'Functional performance testing' },
        { name: 'Owner training' },
        { name: 'Systems documentation' }
      ];
      
    case 'Project Closeout':
      return [
        { name: 'Punch list creation' },
        { name: 'Punch list completion' },
        { name: 'Final inspections' },
        { name: 'Certificate of occupancy' },
        { name: 'As-built documentation' },
        { name: 'O&M manuals delivery' },
        { name: 'Warranty documentation' },
        { name: 'Project handover' }
      ];
      
    default:
      return [
        { name: 'Task 1' },
        { name: 'Task 2' },
        { name: 'Task 3' },
        { name: 'Task 4' },
        { name: 'Task 5' },
        { name: 'Task 6' },
        { name: 'Task 7' },
        { name: 'Task 8' }
      ];
  }
}

// Export the generator function
export default generateProjectData;