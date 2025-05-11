/**
 * Simple data generator for the Last Planner System application
 */
import { db } from '../server/db';
import { faker } from '@faker-js/faker';
import { addDays, subDays, format } from 'date-fns';

// Generate a random date between two dates
const randomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Select random item from array
const randomItem = <T>(items: T[]): T => {
  return items[Math.floor(Math.random() * items.length)];
};

// Generate random boolean with probability
const randomBoolean = (probability = 0.5) => Math.random() < probability;

// Main function to generate data
async function generateData() {
  try {
    console.log('Starting to generate test data...');

    // 1. Create process types for make-ready planning
    console.log('Creating process types...');
    const processTypes = [
      { name: 'Design Coordination', color: '#818cf8', description: 'Coordination of design elements' },
      { name: 'MEP Coordination', color: '#60a5fa', description: 'Mechanical, electrical, and plumbing coordination' },
      { name: 'Material Procurement', color: '#34d399', description: 'Ordering and delivery of materials' },
      { name: 'Shop Drawings', color: '#fcd34d', description: 'Preparation and review of shop drawings' },
      { name: 'Permit Approval', color: '#f87171', description: 'Obtaining necessary permits' },
      { name: 'Quality Control', color: '#a78bfa', description: 'Quality assurance and control processes' },
      { name: 'Prefabrication', color: '#fb923c', description: 'Off-site fabrication of components' }
    ];

    for (const processType of processTypes) {
      await db.execute(`
        INSERT INTO make_ready_process_types (name, color, description)
        VALUES ('${processType.name}', '${processType.color}', '${processType.description}')
      `);
    }

    // 2. Create trade types
    console.log('Creating trades...');
    const trades = [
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

    for (const trade of trades) {
      await db.execute(`
        INSERT INTO trades (name, color)
        VALUES ('${trade.name}', '${trade.color}')
      `);
    }

    // Get trade IDs for reference
    const tradeRows = await db.execute('SELECT id, name FROM trades');
    const tradeMap = new Map();
    for (const row of tradeRows.rows) {
      tradeMap.set(row.name, row.id);
    }

    // 3. Create projects
    console.log('Creating projects...');
    const projectNames = [
      'City Center Tower',
      'Harbor View Residences',
      'Innovation Campus Phase 2',
      'Medical Center Expansion',
      'Central Park Pavilion'
    ];

    for (let i = 0; i < 3; i++) {
      const startDate = randomDate(subDays(new Date(), 60), subDays(new Date(), 10));
      const endDate = randomDate(addDays(new Date(), 90), addDays(new Date(), 365));
      
      await db.execute(`
        INSERT INTO projects (name, description, start_date, end_date, status, created_at, updated_at)
        VALUES (
          '${projectNames[i] || `Project ${i + 1}`}',
          '${faker.lorem.paragraph(2)}',
          '${startDate.toISOString()}',
          '${endDate.toISOString()}',
          '${randomItem(['active', 'planning', 'completed', 'on_hold'])}',
          '${new Date().toISOString()}',
          '${new Date().toISOString()}'
        )
      `);
    }

    // Get project IDs
    const projectRows = await db.execute('SELECT id, name FROM projects');
    
    // 4. Create phases for each project
    console.log('Creating phases...');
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

    for (const project of projectRows.rows) {
      const projectId = project.id;
      const projectStartDate = new Date(project.start_date || new Date());
      const projectEndDate = new Date(project.end_date || addDays(new Date(), 365));
      
      // Calculate phase duration
      const totalDuration = projectEndDate.getTime() - projectStartDate.getTime();
      const phaseDuration = totalDuration / phaseNames.length;
      
      for (let i = 0; i < Math.min(5, phaseNames.length); i++) {
        const phaseStartDate = new Date(projectStartDate.getTime() + (i * phaseDuration));
        const phaseEndDate = new Date(phaseStartDate.getTime() + phaseDuration);
        
        await db.execute(`
          INSERT INTO phases (project_id, name, start_date, end_date, "order")
          VALUES (
            ${projectId},
            '${phaseNames[i]}',
            '${phaseStartDate.toISOString()}',
            '${phaseEndDate.toISOString()}',
            ${i + 1}
          )
        `);
      }
    }

    // Get phases
    const phaseRows = await db.execute('SELECT id, project_id, name FROM phases');
    
    // 5. Create tasks for each phase
    console.log('Creating tasks...');
    for (const phase of phaseRows.rows) {
      const phaseId = phase.id;
      const projectId = phase.project_id;
      const phaseName = phase.name;
      
      // Get phase dates
      const phaseData = await db.execute(`SELECT start_date, end_date FROM phases WHERE id = ${phaseId}`);
      const phaseStartDate = new Date(phaseData.rows[0].start_date);
      const phaseEndDate = new Date(phaseData.rows[0].end_date);
      
      // Generate tasks based on phase type
      const tasksToCreate = generateTasksForPhase(phaseName);
      
      for (let i = 0; i < tasksToCreate.length; i++) {
        const task = tasksToCreate[i];
        const taskStartDate = randomDate(phaseStartDate, new Date(phaseEndDate.getTime() - 7 * 24 * 60 * 60 * 1000));
        const duration = Math.floor(Math.random() * 14) + 1; // 1-14 days
        const taskEndDate = addDays(taskStartDate, duration);
        const tradeId = tradeMap.get(randomItem(Array.from(tradeMap.keys())));
        
        await db.execute(`
          INSERT INTO tasks (
            project_id, phase_id, name, description, trade_id, assigned_to,
            planned_start, planned_end, duration, status, readiness_percentage,
            created_at, updated_at, priority
          ) VALUES (
            ${projectId},
            ${phaseId},
            '${task.name}',
            '${task.description || faker.lorem.sentence()}',
            ${tradeId},
            '${faker.person.fullName()}',
            '${taskStartDate.toISOString()}',
            '${taskEndDate.toISOString()}',
            ${duration},
            '${randomItem(['planned', 'ready', 'in_progress', 'completed', 'delayed'])}',
            ${Math.floor(Math.random() * 100)},
            '${new Date().toISOString()}',
            '${new Date().toISOString()}',
            ${Math.floor(Math.random() * 3)}
          )
        `);
      }
    }

    // Get task IDs
    const taskRows = await db.execute('SELECT id, project_id FROM tasks');
    
    // 6. Create constraints for tasks
    console.log('Creating constraints...');
    const constraintTypes = ['labor', 'material', 'design', 'permit', 'predecessor', 'access', 'tools', 'environment', 'other'];
    const constraintStatuses = ['blocked', 'in_progress', 'resolved'];
    
    for (const task of taskRows.rows) {
      if (randomBoolean(0.7)) { // 70% chance for a task to have constraints
        const numConstraints = Math.floor(Math.random() * 2) + 1;
        
        for (let i = 0; i < numConstraints; i++) {
          const dueDate = addDays(new Date(), Math.floor(Math.random() * 14));
          const constraintType = randomItem(constraintTypes);
          const constraintStatus = randomItem(constraintStatuses);
          
          await db.execute(`
            INSERT INTO constraints (
              task_id, description, type, status, assigned_to, 
              created_at, updated_at, due_date, resolution
            ) VALUES (
              ${task.id},
              '${faker.lorem.sentence()}',
              '${constraintType}',
              '${constraintStatus}',
              '${faker.person.fullName()}',
              '${new Date().toISOString()}',
              '${new Date().toISOString()}',
              '${dueDate.toISOString()}',
              ${constraintStatus === 'resolved' ? `'${faker.lorem.sentence()}'` : 'NULL'}
            )
          `);
        }
      }
    }

    // 7. Create milestones for each project
    console.log('Creating milestones...');
    for (const project of projectRows.rows) {
      const projectId = project.id;
      
      // Fetch project start and end dates
      const projectData = await db.execute(`SELECT start_date, end_date FROM projects WHERE id = ${projectId}`);
      const projectStartDate = new Date(projectData.rows[0].start_date);
      const projectEndDate = new Date(projectData.rows[0].end_date);
      
      // Create 5 milestones per project
      for (let i = 0; i < 5; i++) {
        const progress = i / 4; // 0, 0.25, 0.5, 0.75, 1
        const milestoneDate = new Date(
          projectStartDate.getTime() + 
          progress * (projectEndDate.getTime() - projectStartDate.getTime())
        );
        
        await db.execute(`
          INSERT INTO milestones (
            project_id, name, description, due_date, status, type,
            created_at, updated_at
          ) VALUES (
            ${projectId},
            'Milestone ${i + 1}',
            '${faker.lorem.sentence()}',
            '${milestoneDate.toISOString()}',
            '${randomItem(['planned', 'in_progress', 'completed', 'delayed', 'at_risk'])}',
            '${randomItem(['Contract Milestone', 'Payment Milestone', 'Project Milestone', 'Delivery Milestone'])}',
            '${new Date().toISOString()}',
            '${new Date().toISOString()}'
          )
        `);
      }
    }

    // 8. Create make-ready workflows and checklists
    console.log('Creating make-ready workflows...');
    
    // Get process types
    const processTypeRows = await db.execute('SELECT id, name FROM make_ready_process_types');
    
    for (const task of taskRows.rows) {
      if (randomBoolean(0.5)) { // 50% chance of having a workflow
        // Create workflow
        await db.execute(`
          INSERT INTO make_ready_workflows (
            task_id, name, steps, created_at, updated_at
          ) VALUES (
            ${task.id},
            'Make-Ready Workflow for Task ${task.id}',
            '${JSON.stringify([
              { step: "Initial Review", status: "completed", notes: "Completed on schedule" },
              { step: "Design Coordination", status: "in_progress", notes: "Working with design team" },
              { step: "Final Checks", status: "not_started", notes: "" }
            ])}',
            '${new Date().toISOString()}',
            '${new Date().toISOString()}'
          )
        `);
        
        // Create checklist items
        const items = [
          "Materials ordered",
          "Shop drawings approved",
          "Permits in place",
          "Space available",
          "Predecessor work complete"
        ];
        
        for (const item of items) {
          if (randomBoolean(0.7)) {
            const processType = randomItem(processTypeRows.rows);
            
            await db.execute(`
              INSERT INTO make_ready_checklist (
                task_id, process_type_id, description, status, completion_percentage,
                assigned_to, created_at, updated_at
              ) VALUES (
                ${task.id},
                ${processType.id},
                '${item}',
                '${randomItem(['not_ready', 'at_risk', 'ready'])}',
                ${Math.floor(Math.random() * 100)},
                '${faker.person.fullName()}',
                '${new Date().toISOString()}',
                '${new Date().toISOString()}'
              )
            `);
          }
        }
      }
    }

    // 9. Create pull sessions and tasks
    console.log('Creating pull sessions and tasks...');
    for (const project of projectRows.rows) {
      const projectId = project.id;
      
      // Create 2 pull sessions per project
      for (let i = 0; i < 2; i++) {
        const sessionDate = i === 0 ? 
          subDays(new Date(), Math.floor(Math.random() * 7) + 1) : // Past session
          addDays(new Date(), Math.floor(Math.random() * 7) + 1);  // Future session
        
        const result = await db.execute(`
          INSERT INTO pull_sessions (
            project_id, name, date, location, facilitator, notes, status, target_dates,
            created_at, updated_at
          ) VALUES (
            ${projectId},
            '${format(sessionDate, "MMM d")} Pull Planning Session',
            '${sessionDate.toISOString()}',
            'Conference Room ${Math.floor(Math.random() * 5) + 1}',
            '${faker.person.fullName()}',
            '${faker.lorem.paragraph()}',
            '${i === 0 ? 'completed' : 'scheduled'}',
            '${JSON.stringify({
              start: format(addDays(sessionDate, 7), 'yyyy-MM-dd'),
              end: format(addDays(sessionDate, 28), 'yyyy-MM-dd')
            })}',
            '${new Date().toISOString()}',
            '${new Date().toISOString()}'
          ) RETURNING id
        `);
        
        const sessionId = result.rows[0].id;
        
        // Create pull tasks for this session
        for (let j = 0; j < 8; j++) {
          const dueDate = addDays(sessionDate, Math.floor(Math.random() * 14) + 7);
          const tradeName = randomItem(trades).name;
          
          await db.execute(`
            INSERT INTO pull_tasks (
              session_id, description, duration, due_date, assigned_to, notes, status, trade_name,
              created_at, updated_at
            ) VALUES (
              ${sessionId},
              '${faker.lorem.sentence()}',
              ${Math.floor(Math.random() * 5) + 1},
              '${dueDate.toISOString()}',
              '${faker.person.fullName()}',
              '${faker.lorem.sentence()}',
              '${randomItem(['planned', 'in_progress', 'completed', 'at_risk'])}',
              '${tradeName}',
              '${new Date().toISOString()}',
              '${new Date().toISOString()}'
            )
          `);
        }
      }
    }

    // 10. Create some task dependencies
    console.log('Creating task dependencies...');
    const taskIds = taskRows.rows.map(row => row.id);
    
    // Group tasks by project
    const tasksByProject = new Map();
    for (const task of taskRows.rows) {
      if (!tasksByProject.has(task.project_id)) {
        tasksByProject.set(task.project_id, []);
      }
      tasksByProject.get(task.project_id).push(task.id);
    }
    
    // Create dependencies within each project
    for (const [projectId, projectTasks] of tasksByProject.entries()) {
      if (projectTasks.length >= 2) {
        // Sort tasks to ensure we don't create circular dependencies
        projectTasks.sort((a, b) => a - b);
        
        for (let i = 1; i < projectTasks.length; i++) {
          if (randomBoolean(0.7)) { // 70% chance for dependency
            const taskId = projectTasks[i];
            const dependsOnTaskId = projectTasks[i - 1];
            
            await db.execute(`
              INSERT INTO task_dependencies (task_id, depends_on_task_id)
              VALUES (${taskId}, ${dependsOnTaskId})
            `);
          }
        }
      }
    }

    console.log('Data generation completed successfully.');
  } catch (error) {
    console.error('Error generating data:', error);
  }
}

// Helper function to generate tasks based on phase type
function generateTasksForPhase(phaseName: string): { name: string, description?: string }[] {
  switch (phaseName) {
    case 'Site Preparation':
      return [
        { name: 'Site clearing and grubbing' },
        { name: 'Temporary facilities setup' },
        { name: 'Erosion control measures' },
        { name: 'Site utilities location' },
        { name: 'Rough grading' }
      ];
      
    case 'Foundation':
      return [
        { name: 'Foundation layout' },
        { name: 'Excavation' },
        { name: 'Footing formwork' },
        { name: 'Reinforcement placement' },
        { name: 'Concrete pouring - footings' }
      ];
      
    case 'Structural Framing':
      return [
        { name: 'Steel column erection' },
        { name: 'Steel beam installation' },
        { name: 'Floor decking' },
        { name: 'Concrete slab pouring' },
        { name: 'Structural connections' }
      ];
      
    case 'Exterior Envelope':
      return [
        { name: 'Exterior wall framing' },
        { name: 'Sheathing installation' },
        { name: 'Window installation' },
        { name: 'Door installation' },
        { name: 'Exterior insulation' }
      ];
      
    case 'Roofing':
      return [
        { name: 'Roof substrate preparation' },
        { name: 'Roofing underlayment' },
        { name: 'Flashing installation' },
        { name: 'Roofing material installation' },
        { name: 'Roof inspection' }
      ];
      
    case 'MEP Rough-In':
      return [
        { name: 'HVAC duct installation' },
        { name: 'Electrical conduit installation' },
        { name: 'Plumbing pipe installation' },
        { name: 'Sprinkler system rough-in' },
        { name: 'MEP coordination' }
      ];
      
    case 'Interior Finishes':
      return [
        { name: 'Drywall installation' },
        { name: 'Taping and mudding' },
        { name: 'Interior painting' },
        { name: 'Ceiling installation' },
        { name: 'Flooring installation' }
      ];
      
    case 'Landscaping':
      return [
        { name: 'Final grading' },
        { name: 'Irrigation system installation' },
        { name: 'Hardscape installation' },
        { name: 'Softscape planting' },
        { name: 'Site cleanup' }
      ];
      
    case 'Commissioning':
      return [
        { name: 'HVAC balancing' },
        { name: 'Electrical testing' },
        { name: 'Plumbing testing' },
        { name: 'Fire protection testing' },
        { name: 'Building automation system setup' }
      ];
      
    case 'Project Closeout':
      return [
        { name: 'Punch list creation' },
        { name: 'Punch list completion' },
        { name: 'Final inspections' },
        { name: 'Certificate of occupancy' },
        { name: 'As-built documentation' }
      ];
      
    default:
      return [
        { name: 'Task 1' },
        { name: 'Task 2' },
        { name: 'Task 3' },
        { name: 'Task 4' },
        { name: 'Task 5' }
      ];
  }
}

// Run the data generation
export default generateData;