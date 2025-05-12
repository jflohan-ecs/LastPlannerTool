import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import * as xmlJs from 'xml-js';

/**
 * XER Parser for Primavera P6 files
 * 
 * XER files are typically text-based files with a specific format:
 * - They can be tab-delimited or XML
 * - They contain multiple tables with data
 * - Each table has a specific structure and relationships
 */

interface XERTask {
  id: string;
  name: string;
  startDate?: Date;
  finishDate?: Date;
  duration?: number;
  percentComplete?: number;
  // Add more fields as needed
}

interface XERMilestone {
  id: string;
  name: string;
  date?: Date;
  // Add more fields as needed
}

interface ParsedXER {
  tasks: XERTask[];
  milestones: XERMilestone[];
  // Add more entities as needed
}

const readFileAsync = promisify(fs.readFile);

/**
 * Parse XER file and extract relevant data
 */
export async function parseXERFile(filePath: string): Promise<ParsedXER> {
  const fileExtension = path.extname(filePath).toLowerCase();
  console.log("Starting to parse XER file:", filePath, "with extension:", fileExtension);
  
  // Check if file exists
  try {
    const fileStats = fs.statSync(filePath);
    console.log(`File exists. Size: ${fileStats.size} bytes`);
    
    if (fileStats.size === 0) {
      throw new Error("File is empty (0 bytes)");
    }
  } catch (error) {
    console.error("File does not exist or cannot be accessed:", filePath);
    if (error instanceof Error) {
      throw new Error(`File access error: ${error.message}`);
    } else {
      throw new Error("File access error: Unknown error");
    }
  }
  
  try {
    console.log("Reading file content...");
    const fileContent = await readFileAsync(filePath, 'utf8');
    console.log(`File content loaded. Content length: ${fileContent.length} characters`);
    
    // Preview the beginning of the file to help debug
    const previewLength = Math.min(200, fileContent.length);
    console.log(`File content preview: ${fileContent.substring(0, previewLength)}...`);
    
    // Determine if this is XER text format or XML format
    if (fileExtension === '.xml') {
      console.log("Processing as XML format");
      return parseXMLFormat(fileContent);
    } else {
      console.log("Processing as tab-delimited format");
      return parseTabDelimitedFormat(fileContent);
    }
  } catch (error: unknown) {
    console.error('Error parsing XER file:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to parse XER file: ${error.message}`);
    } else {
      throw new Error(`Failed to parse XER file: Unknown error`);
    }
  }
}

/**
 * Parse XML formatted P6 export
 */
function parseXMLFormat(content: string): ParsedXER {
  try {
    // Convert XML to JSON
    const options = { compact: true, spaces: 2, ignoreComment: true, alwaysChildren: true };
    const result = xmlJs.xml2js(content, options) as any;
    
    // Initialize output
    const tasks: XERTask[] = [];
    const milestones: XERMilestone[] = [];
    
    // Check for project structure in the XML
    if (result && result.Project) {
      // Extract tasks
      if (result.Project.Tasks && result.Project.Tasks.Task) {
        const tasksData = Array.isArray(result.Project.Tasks.Task) 
          ? result.Project.Tasks.Task 
          : [result.Project.Tasks.Task];
          
        tasksData.forEach((task: any) => {
          const taskData: XERTask = {
            id: task.ID?._text || '',
            name: task.Name?._text || '',
          };
          
          if (task.StartDate?._text) {
            taskData.startDate = new Date(task.StartDate._text);
          }
          
          if (task.FinishDate?._text) {
            taskData.finishDate = new Date(task.FinishDate._text);
          }
          
          if (task.Duration?._text) {
            taskData.duration = parseFloat(task.Duration._text);
          }
          
          if (task.PercentComplete?._text) {
            taskData.percentComplete = parseFloat(task.PercentComplete._text);
          }
          
          // Determine if this is a milestone
          const isMilestone = task.IsMilestone?._text === 'true' || false;
          
          if (isMilestone) {
            milestones.push({
              id: taskData.id,
              name: taskData.name,
              date: taskData.finishDate,
            });
          } else {
            tasks.push(taskData);
          }
        });
      }
    }
    
    return { tasks, milestones };
  } catch (error: unknown) {
    console.error('Error parsing XML format:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to parse XML format: ${error.message}`);
    } else {
      throw new Error(`Failed to parse XML format: Unknown error`);
    }
  }
}

/**
 * Parse tab-delimited XER format
 */
function parseTabDelimitedFormat(content: string): ParsedXER {
  try {
    // Initialize output
    const tasks: XERTask[] = [];
    const milestones: XERMilestone[] = [];
    
    // Split content into lines
    const lines = content.split('\n');
    
    // Initialize table tracking
    let currentTable = '';
    let headers: string[] = [];
    
    // Process each line
    for (const line of lines) {
      // Skip empty lines
      if (!line.trim()) continue;
      
      // Check if this is a table header line
      if (line.startsWith('%T')) {
        currentTable = line.substring(3).trim();
        headers = [];
        continue;
      }
      
      // Check if this is a field header line
      if (line.startsWith('%F')) {
        headers = line.substring(3).trim().split('\t');
        continue;
      }
      
      // Process data rows
      if (currentTable && headers.length > 0 && !line.startsWith('%')) {
        const values = line.split('\t');
        const row: Record<string, string> = {};
        
        // Map values to headers
        headers.forEach((header, index) => {
          if (index < values.length) {
            row[header] = values[index];
          }
        });
        
        // Process TASK table
        if (currentTable === 'TASK') {
          const task: XERTask = {
            id: row['task_id'] || '',
            name: row['task_name'] || '',
          };
          
          if (row['start_date']) {
            task.startDate = parseXERDate(row['start_date']);
          }
          
          if (row['finish_date']) {
            task.finishDate = parseXERDate(row['finish_date']);
          }
          
          if (row['duration']) {
            task.duration = parseFloat(row['duration']);
          }
          
          if (row['percent_complete']) {
            task.percentComplete = parseFloat(row['percent_complete']);
          }
          
          // Check if this is a milestone
          const isMilestone = row['task_type'] === 'Milestone' || row['is_milestone'] === 'Y';
          
          if (isMilestone) {
            milestones.push({
              id: task.id,
              name: task.name,
              date: task.finishDate,
            });
          } else {
            tasks.push(task);
          }
        }
      }
    }
    
    return { tasks, milestones };
  } catch (error: unknown) {
    console.error('Error parsing tab-delimited format:', error);
    if (error instanceof Error) {
      throw new Error(`Failed to parse tab-delimited format: ${error.message}`);
    } else {
      throw new Error(`Failed to parse tab-delimited format: Unknown error`);
    }
  }
}

/**
 * Parse XER date format (can vary between P6 versions)
 */
function parseXERDate(dateStr: string): Date | undefined {
  if (!dateStr) return undefined;
  
  try {
    // Try standard date format
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date;
    }
    
    // Try XER specific format (YYYY-MM-DD HH:MM)
    const match = dateStr.match(/(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/);
    if (match) {
      const [_, year, month, day, hour, minute] = match;
      return new Date(
        parseInt(year), 
        parseInt(month) - 1, 
        parseInt(day), 
        parseInt(hour), 
        parseInt(minute)
      );
    }
    
    return undefined;
  } catch (error) {
    console.error('Error parsing date:', dateStr, error);
    return undefined;
  }
}

/**
 * Convert parsed XER data to our system's format
 */
export function convertXERToSystemFormat(xerData: ParsedXER, projectId: number) {
  // Convert milestones
  const milestones = xerData.milestones.map(milestone => ({
    name: milestone.name,
    date: milestone.date || new Date(),
    status: 'planned' as 'planned', // Type assertion to match the enum
    description: `Imported from Primavera P6 - ID: ${milestone.id}`,
    projectId,
    priority: 1
  }));
  
  // Convert tasks
  const tasks = xerData.tasks.map(task => ({
    projectId,
    phaseId: 0, // Need to be assigned based on WBS or other information
    name: task.name,
    description: `Imported from Primavera P6 - ID: ${task.id}`,
    startDate: task.startDate || new Date(),
    endDate: task.finishDate || new Date(),
    duration: task.duration || 1,
    status: 'planned',
    tradeId: 0, // Need to be mapped
    priority: 1,
    orderIndex: 0 // Will need to be determined later
  }));
  
  return { milestones, tasks };
}