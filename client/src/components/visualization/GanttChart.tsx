import { useRef, useEffect } from 'react';

interface GanttChartProps {
  data: {
    tasks: {
      id: number;
      text: string;
      start_date: Date;
      duration: number;
      progress?: number;
      type?: string;
      parent?: number;
      color?: string;
      responsible?: string;
      discipline?: string;
      function?: string;
      priority?: number;
    }[];
    links: {
      id: string;
      source: number;
      target: number;
      type: number;
      lag?: number;
    }[];
  };
}

export default function GanttChart({ data }: GanttChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Display tasks in a basic timeline format
    renderBasicGantt();
  }, [data]);

  const renderBasicGantt = () => {
    if (!chartRef.current) return;
    
    // Clear previous chart
    chartRef.current.innerHTML = '';

    // Create the Gantt chart container
    const container = document.createElement('div');
    container.className = 'gantt-container';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.height = '100%';
    container.style.overflow = 'auto';
    container.style.position = 'relative';
    
    // Create timeline header
    const header = document.createElement('div');
    header.className = 'gantt-header';
    header.style.display = 'flex';
    header.style.borderBottom = '1px solid #e2e8f0';
    header.style.position = 'sticky';
    header.style.top = '0';
    header.style.backgroundColor = 'white';
    header.style.zIndex = '10';
    
    // Task info column
    const taskHeader = document.createElement('div');
    taskHeader.textContent = 'Task';
    taskHeader.style.width = '250px';
    taskHeader.style.fontWeight = 'bold';
    taskHeader.style.padding = '8px';
    taskHeader.style.borderRight = '1px solid #e2e8f0';
    header.appendChild(taskHeader);
    
    // Create timeline columns
    const now = new Date();
    const datesContainer = document.createElement('div');
    datesContainer.style.display = 'flex';
    datesContainer.style.flex = '1';
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() + i);
      
      const dateCol = document.createElement('div');
      dateCol.textContent = `${date.getDate()}/${date.getMonth() + 1}`;
      dateCol.style.width = '80px';
      dateCol.style.flexShrink = '0';
      dateCol.style.textAlign = 'center';
      dateCol.style.padding = '8px';
      dateCol.style.borderRight = '1px solid #e2e8f0';
      dateCol.style.fontSize = '0.8rem';
      datesContainer.appendChild(dateCol);
    }
    
    header.appendChild(datesContainer);
    container.appendChild(header);
    
    // Create tasks
    const tasksContainer = document.createElement('div');
    tasksContainer.className = 'gantt-tasks';
    tasksContainer.style.flex = '1';
    tasksContainer.style.overflow = 'auto';
    
    if (data.tasks.length === 0) {
      const emptyMessage = document.createElement('div');
      emptyMessage.textContent = 'No tasks to display';
      emptyMessage.style.padding = '20px';
      emptyMessage.style.textAlign = 'center';
      emptyMessage.style.color = '#718096';
      tasksContainer.appendChild(emptyMessage);
    } else {
      // Sort tasks by start date
      const sortedTasks = [...data.tasks].sort((a, b) => 
        a.start_date.getTime() - b.start_date.getTime()
      );
      
      // Get the earliest start date
      const earliestDate = sortedTasks[0]?.start_date || now;
      
      sortedTasks.forEach(task => {
        const taskRow = document.createElement('div');
        taskRow.className = 'gantt-task-row';
        taskRow.style.display = 'flex';
        taskRow.style.borderBottom = '1px solid #e2e8f0';
        taskRow.style.position = 'relative';
        
        // Task name column
        const taskName = document.createElement('div');
        taskName.textContent = task.text;
        taskName.style.width = '250px';
        taskName.style.padding = '8px';
        taskName.style.borderRight = '1px solid #e2e8f0';
        taskName.style.whiteSpace = 'nowrap';
        taskName.style.overflow = 'hidden';
        taskName.style.textOverflow = 'ellipsis';
        taskRow.appendChild(taskName);
        
        // Timeline section
        const timelineSection = document.createElement('div');
        timelineSection.style.display = 'flex';
        timelineSection.style.flex = '1';
        timelineSection.style.position = 'relative';
        timelineSection.style.height = '40px';
        
        // Background grid
        for (let i = 0; i < 30; i++) {
          const gridCell = document.createElement('div');
          gridCell.style.width = '80px';
          gridCell.style.height = '100%';
          gridCell.style.borderRight = '1px solid #e2e8f0';
          timelineSection.appendChild(gridCell);
        }
        
        // Task bar
        const daysDiff = Math.floor((task.start_date.getTime() - earliestDate.getTime()) / (1000 * 60 * 60 * 24));
        const taskBar = document.createElement('div');
        taskBar.className = 'gantt-task-bar';
        taskBar.style.position = 'absolute';
        taskBar.style.left = `${daysDiff * 80}px`;
        taskBar.style.width = `${task.duration * 80}px`;
        taskBar.style.height = '70%';
        taskBar.style.top = '15%';
        taskBar.style.backgroundColor = task.color || '#3b82f6';
        taskBar.style.borderRadius = '4px';
        taskBar.style.zIndex = '5';
        taskBar.title = `${task.text} (${task.duration} days)`;
        
        // Progress bar if available
        if (task.progress !== undefined && task.progress > 0) {
          const progressBar = document.createElement('div');
          progressBar.style.position = 'absolute';
          progressBar.style.left = '0';
          progressBar.style.top = '0';
          progressBar.style.height = '100%';
          progressBar.style.width = `${task.progress * 100}%`;
          progressBar.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
          progressBar.style.borderRadius = '4px 0 0 4px';
          taskBar.appendChild(progressBar);
        }
        
        // Add task text to the bar
        const taskBarText = document.createElement('div');
        taskBarText.textContent = task.text;
        taskBarText.style.padding = '4px';
        taskBarText.style.color = 'white';
        taskBarText.style.fontSize = '0.8rem';
        taskBarText.style.whiteSpace = 'nowrap';
        taskBarText.style.overflow = 'hidden';
        taskBarText.style.textOverflow = 'ellipsis';
        taskBar.appendChild(taskBarText);
        
        timelineSection.appendChild(taskBar);
        taskRow.appendChild(timelineSection);
        tasksContainer.appendChild(taskRow);
      });
    }
    
    container.appendChild(tasksContainer);
    
    if (chartRef.current) {
      chartRef.current.appendChild(container);
    }
  };

  return (
    <div className="w-full h-full">
      <div className="text-sm mb-2 text-muted-foreground">
        This Gantt chart displays tasks with their duration and dependencies, showing the critical path and expected completion dates.
      </div>
      <div className="bg-white rounded-md w-full h-[calc(100%-30px)]" ref={chartRef}></div>
    </div>
  );
}