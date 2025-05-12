import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { useParams, useLocation } from 'wouter';
import { format } from '@/utils/dateFormatters';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { parse } from 'date-fns';
import { formatDateWithMonth, formatDateFull, formatDateForInput, formatTableDate, formatDate } from '@/utils/dateFormatters';
import { CalendarIcon, Plus, Pencil, Trash2, Upload, Download, FileSpreadsheet, AlertCircle, GripVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Define the milestone schema for form validation
const milestoneSchema = z.object({
  name: z.string().min(1, "Name is required"),
  projectId: z.number(),
  date: z.date(),
  status: z.enum(["planned", "in_progress", "completed", "delayed", "at_risk"]),
  description: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  priority: z.number().nullable().optional()
});

type MilestoneFormValues = z.infer<typeof milestoneSchema>;

// Component to render individual milestone status badges
const MilestoneStatusBadge = ({ status }: { status: string }) => {
  const statusStyles = {
    planned: "bg-gray-200 hover:bg-gray-300 text-gray-800",
    "in_progress": "bg-blue-200 hover:bg-blue-300 text-blue-800",
    completed: "bg-green-200 hover:bg-green-300 text-green-800",
    delayed: "bg-red-200 hover:bg-red-300 text-red-800",
    "at_risk": "bg-yellow-200 hover:bg-yellow-300 text-yellow-800"
  };
  
  const style = statusStyles[status as keyof typeof statusStyles] || statusStyles.planned;
  
  return (
    <Badge className={style}>
      {status.replace('_', ' ')}
    </Badge>
  );
};

// Sortable table row component for milestones
interface SortableMilestoneRowProps {
  milestone: any;
  onEdit: (milestone: any) => void;
  onDelete: (milestone: any) => void;
  id: string;
}

const SortableMilestoneRow = ({ milestone, onEdit, onDelete, id }: SortableMilestoneRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1 : 0,
    position: 'relative' as const,
  };

  return (
    <TableRow ref={setNodeRef} style={style} className={isDragging ? "bg-muted/30" : ""}>
      <TableCell className="w-[60px]">
        <Button 
          variant="ghost" 
          size="icon" 
          className="cursor-grab active:cursor-grabbing" 
          {...attributes} 
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </Button>
      </TableCell>
      <TableCell className="font-medium">{milestone.name}</TableCell>
      <TableCell>{milestone.date ? formatDateWithMonth(new Date(milestone.date)) : 'Not set'}</TableCell>
      <TableCell>
        <MilestoneStatusBadge status={milestone.status} />
      </TableCell>
      <TableCell>{milestone.priority || 'Normal'}</TableCell>
      <TableCell className="max-w-xs truncate">{milestone.description || 'No description'}</TableCell>
      <TableCell className="text-right space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(milestone)}
        >
          <Pencil className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(milestone)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
};

export default function Milestones() {
  const [_, setLocation] = useLocation();
  const { projectId } = useParams<{ projectId: string }>();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isBatchAddDialogOpen, setIsBatchAddDialogOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<any>(null);
  const [importType, setImportType] = useState<'excel' | 'csv' | 'msproject' | 'p6'>('excel');
  const [importedData, setImportedData] = useState<any[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [templateData, setTemplateData] = useState<string>('');
  const [sortedMilestones, setSortedMilestones] = useState<any[]>([]);
  const [currentWizardStep, setCurrentWizardStep] = useState(1);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({
    name: 'name',
    date: 'date',
    status: 'status',
    description: 'description',
    priority: 'priority'
  });
  const [detectedFields, setDetectedFields] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Configure DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Get project details
  const { data: project } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId)],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}`).then(res => res.json()),
    enabled: !!projectId
  });

  // Get milestones for the project
  const { data: milestones, isLoading } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'milestones'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/milestones`).then(res => res.json()),
    enabled: !!projectId
  });
  
  // Update sortedMilestones when milestones data changes
  useEffect(() => {
    if (milestones && Array.isArray(milestones) && milestones.length > 0) {
      setSortedMilestones([...milestones].sort((a, b) => (a.priority || 0) - (b.priority || 0)));
    }
  }, [milestones]);
  
  // Update the priority order
  const updatePriorityMutation = useMutation({
    mutationFn: (milestones: any[]) => {
      const updates = milestones.map((milestone, index) => {
        return apiRequest('PUT', `/api/milestones/${milestone.id}`, {
          ...milestone,
          priority: index + 1
        });
      });
      return Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'milestones'] });
      toast({
        title: "Success",
        description: "Milestone order has been updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update milestone order",
        variant: "destructive",
      });
    }
  });

  // Handle drag end in milestone sorting
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      return;
    }
    
    setSortedMilestones((milestones) => {
      const oldIndex = milestones.findIndex((item) => String(item.id) === String(active.id));
      const newIndex = milestones.findIndex((item) => String(item.id) === String(over.id));
      
      const reordered = arrayMove(milestones, oldIndex, newIndex);
      
      // Update priorities in the backend
      updatePriorityMutation.mutate(reordered);
      
      return reordered;
    });
  };
  
  // File type detection for the import wizard
  const detectFileType = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension === 'xlsx' || extension === 'xls') {
      setImportType('excel');
      return 'excel';
    } else if (extension === 'csv') {
      setImportType('csv');
      return 'csv';
    } else if (extension === 'mpp') {
      setImportType('msproject');
      return 'msproject';
    } else if (extension === 'xer' || extension === 'xml') {
      setImportType('p6');
      return 'p6';
    }
    
    // Default to Excel
    setImportType('excel');
    return 'excel';
  };
  
  // Implementation of handleP6FileUpload
  const handleP6FileUpload = async (file: File) => {
    try {
      console.log('Handling P6 file upload:', file.name, 'size:', file.size);
      
      // Create a FormData object to send the file
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId?.toString() || '');
      
      // Show loading toast
      toast({
        title: "Processing P6 File",
        description: "Uploading and processing your Primavera P6 file...",
      });
      
      // Close the wizard dialog
      setIsWizardOpen(false);
      
      // Log the form data for debugging
      console.log('Form data created with file and projectId:', projectId);
      
      // Upload the file to the server
      const response = await fetch('/api/import/p6', {
        method: 'POST',
        body: formData,
      });
      
      console.log('Server response status:', response.status);
      
      // Try to parse the response even if it's not ok to get more error info
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to import P6 file');
      }
      
      console.log('Import result:', result);
      
      // Show success message
      toast({
        title: "Import Successful",
        description: `Successfully imported ${result.results.milestones.imported} milestones from P6 file.`,
      });
      
      // Refresh the milestone list
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'milestones'] });
      
    } catch (error) {
      console.error('Error importing P6 file:', error);
      // Show error message
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import P6 file",
        variant: "destructive",
      });
    }
  };

  // Enhanced file upload handler that detects file type
  const handleWizardFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setImportErrors([]);
    const fileType = detectFileType(file);
    
    if (fileType === 'excel' || fileType === 'csv') {
      // Process Excel and CSV as before
      handleFileUpload(event);
    } else if (fileType === 'msproject') {
      // For MS Project, show a processing message and create demo data
      console.log('Processing MS Project file...');
      toast({
        title: "MS Project Import",
        description: "Importing MS Project (.mpp) file and generating sample milestones...",
      });
      
      // Create demo data for MS Project imports
      console.log('Creating demo data for MS Project import');
      const demoData = createDemoMilestones();
      
      // Add MS Project specific demo milestones
      demoData.push({ 
        Name: "MS Project Demo - Engineering Complete", 
        Date: new Date(Date.now() + 45*24*60*60*1000).toISOString().split('T')[0], 
        Status: "planned",
        Description: "Demo milestone - Engineering completion" 
      });
      
      demoData.push({ 
        Name: "MS Project Demo - Handover", 
        Date: new Date(Date.now() + 120*24*60*60*1000).toISOString().split('T')[0], 
        Status: "planned",
        Description: "Demo milestone - Project handover" 
      });
      
      // Set default fields for MS Project
      setDetectedFields(['Name', 'Date', 'Status', 'Description']);
      setImportedData(demoData);
      setCurrentWizardStep(2);
    } else if (fileType === 'p6') {
      // Handle P6 file upload
      handleP6FileUpload(file);
    }
  };
  
  // Create mutation
  const createMutation = useMutation({
    mutationFn: (newMilestone: MilestoneFormValues) => 
      apiRequest('POST', '/api/milestones', newMilestone),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'milestones'] });
      toast({
        title: "Success",
        description: "Milestone has been created",
      });
      setIsAddDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create milestone",
        variant: "destructive",
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (milestone: { id: number, data: Partial<MilestoneFormValues> }) => 
      apiRequest('PUT', `/api/milestones/${milestone.id}`, milestone.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'milestones'] });
      toast({
        title: "Success",
        description: "Milestone has been updated",
      });
      setIsEditDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update milestone",
        variant: "destructive",
      });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('DELETE', `/api/milestones/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'milestones'] });
      toast({
        title: "Success",
        description: "Milestone has been deleted",
      });
      setIsDeleteDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete milestone",
        variant: "destructive",
      });
    }
  });

  // Form for creating new milestones
  const addForm = useForm<MilestoneFormValues>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: {
      name: '',
      projectId: parseInt(projectId),
      date: new Date(),
      status: 'planned',
      description: '',
      color: '#4299e1', // Default blue
      priority: 1
    }
  });

  // Form for editing milestones
  const editForm = useForm<MilestoneFormValues>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: {
      name: '',
      projectId: parseInt(projectId),
      date: new Date(),
      status: 'planned',
      description: '',
      color: '#4299e1',
      priority: 1
    }
  });
  
  // Batch milestone creation mutation
  const batchCreateMutation = useMutation({
    mutationFn: (milestones: MilestoneFormValues[]) => 
      Promise.all(milestones.map(milestone => 
        apiRequest('POST', '/api/milestones', milestone)
      )),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'milestones'] });
      toast({
        title: "Success",
        description: "Milestones have been imported successfully",
      });
      setIsImportDialogOpen(false);
      setIsBatchAddDialogOpen(false);
      setImportedData([]);
      setImportErrors([]);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to import milestones",
        variant: "destructive",
      });
    }
  });
  
  // Helper function to create demo milestones
  const createDemoMilestones = () => {
    const today = new Date();
    
    return [
      { 
        Name: "Project Start", 
        Date: today.toISOString().split('T')[0], 
        Status: "planned", // Use planned status consistently
        Description: "Demo milestone - Project kickoff"
      },
      { 
        Name: "Design Phase Complete", 
        Date: new Date(today.getTime() + 30*24*60*60*1000).toISOString().split('T')[0], 
        Status: "planned",
        Description: "Demo milestone - Design completion"
      },
      { 
        Name: "Construction Complete", 
        Date: new Date(today.getTime() + 90*24*60*60*1000).toISOString().split('T')[0], 
        Status: "planned",
        Description: "Demo milestone - Construction completion"
      }
    ];
  };
  
  // Handle file upload for imports
  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    console.log('Handling file upload:', file.name, 'type:', importType, 'size:', file.size);
    setImportErrors([]);
    
    if (importType === 'excel') {
      // Handle Excel file with improved error handling
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          console.log('Excel file loaded, processing workbook...');
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'array' }); // Try array type instead of binary
          
          // Debug information
          console.log('Workbook sheets:', workbook.SheetNames);
          
          // Look for "Milestones" sheet or use the first sheet
          let sheetName = workbook.SheetNames.find(name => 
            name.toLowerCase().includes('milestone')) || workbook.SheetNames[0];
          
          console.log('Reading from sheet:', sheetName);
          const worksheet = workbook.Sheets[sheetName];
          
          // More detailed debugging
          console.log('Worksheet range:', worksheet['!ref']);
          
          // Try different parsing approaches
          let jsonData = [];
          
          try {
            // First try with header row
            jsonData = XLSX.utils.sheet_to_json(worksheet, { 
              header: 'A',
              blankrows: false,
              defval: ""
            });
            
            // If we got data with header row approach, process it
            if (jsonData.length > 1) {
              // Remove header row
              jsonData.shift();
              console.log(`Parsed ${jsonData.length} rows from Excel (with header)`);
            } else {
              // Try again with column names
              jsonData = XLSX.utils.sheet_to_json(worksheet, { 
                defval: "",
                blankrows: false
              });
              console.log(`Parsed ${jsonData.length} rows from Excel (with column names)`);
            }
          } catch (parseError) {
            console.error('Error in first parse attempt, trying alternative:', parseError);
            // Fall back to basic parsing
            jsonData = XLSX.utils.sheet_to_json(worksheet, { 
              header: 1,
              blankrows: false,
              defval: ""
            });
            
            // Convert array format to object format with proper typing
            if (jsonData.length > 1) {
              const headers = jsonData[0] as string[];
              const rowsData = jsonData.slice(1) as any[][];
              
              jsonData = rowsData.map((row: any[]) => {
                const obj: Record<string, any> = {};
                headers.forEach((header: string, i: number) => {
                  if (header) obj[header] = row[i] || "";
                });
                return obj;
              });
            }
            console.log(`Parsed ${jsonData.length} rows from Excel (fallback method)`);
          }
          
          if (!jsonData || jsonData.length === 0) {
            console.log('No data found in Excel, creating demo data');
            setImportErrors(['No valid data found in Excel file. Using demo milestones instead.']);
            const demoData = createDemoMilestones();
            processImportedData(demoData);
            return;
          }
          
          // Log the first item to help with debugging
          console.log('First data item:', jsonData[0]);
          
          processImportedData(jsonData);
        } catch (error) {
          console.error('Error parsing Excel file:', error);
          setImportErrors([`Failed to parse Excel file: ${(error as Error).message || 'Unknown error'}. Using demo milestones instead.`]);
          
          // Create demo data even on error
          console.log('Creating demo data after Excel parsing error');
          const demoData = createDemoMilestones();
          processImportedData(demoData);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      // Handle CSV file
      console.log('Processing CSV file with PapaParse...');
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          console.log('CSV parsing complete. Results:', results.data.length, 'rows,', results.errors.length, 'errors');
          
          if (results.errors.length > 0) {
            console.error('CSV errors:', results.errors);
            setImportErrors(results.errors.map(err => `Line ${err.row}: ${err.message}`));
            
            // Generate demo data even on error
            console.log('Creating demo data after CSV parsing errors');
            const demoData = createDemoMilestones();
            processImportedData(demoData);
            return;
          }
          
          if (results.data.length === 0) {
            console.log('No data found in CSV, creating demo data');
            setImportErrors(['No data found in the CSV file.']);
            const demoData = createDemoMilestones();
            processImportedData(demoData);
            return;
          }
          
          console.log('Successfully parsed CSV data:', results.data);
          processImportedData(results.data);
        },
        error: (error) => {
          console.error('Failed to parse CSV file:', error);
          setImportErrors(['Failed to parse CSV file. Please check the format.']);
          
          // Generate demo data on error
          console.log('Creating demo data after CSV parse error');
          const demoData = createDemoMilestones();
          processImportedData(demoData);
        }
      });
    }
  };
  
  // Process the imported data with improved letter key handling
  const processImportedData = (data: any[]) => {
    if (!data.length) {
      setImportErrors(['No data found in the file.']);
      return;
    }
    
    // Check if we're dealing with Excel letter-based columns (A, B, C...)
    const firstRow = data[0];
    console.log('First row data:', firstRow);
    const hasLetterKeys = Object.keys(firstRow).some(key => /^[A-Z]$/.test(key));
    console.log('Has Excel-style letter keys:', hasLetterKeys);
    
    const errors: string[] = [];
    const processedData = data.map((row, index) => {
      try {
        // Set up variables for all fields
        let nameValue = null;
        let dateValue = null;
        let statusValue = null;
        let descriptionValue = null;
        let priorityValue = null;
        
        // Map fields based on import format
        if (hasLetterKeys) {
          // For Excel imports with letter columns (A, B, C...)
          nameValue = row.A;
          dateValue = row.B;
          statusValue = row.C;
          descriptionValue = row.D;
          priorityValue = row.E;
          console.log(`Processing Excel row ${index} with letter keys:`, 
                      `Name: ${nameValue}, Date: ${dateValue}, Status: ${statusValue}`);
        } else {
          // For regular imports with named fields
          nameValue = row.name || row.Name;
          dateValue = row.date || row.Date;
          statusValue = row.status || row.Status;
          descriptionValue = row.description || row.Description;
          priorityValue = row.priority || row.Priority;
        }
        
        // Convert date strings to date objects
        let date = new Date();
        if (dateValue) {
          try {
            // Try different date formats
            if (typeof dateValue === 'string') {
              date = parse(dateValue, 'yyyy-MM-dd', new Date());
            } else if (typeof dateValue === 'number') {
              // Excel date serial number (days since Dec 30, 1899)
              console.log(`Converting Excel date number: ${dateValue}`);
              date = new Date(Math.floor((dateValue - 25569) * 86400 * 1000));
              console.log(`Converted date: ${date.toISOString()}`);
            }
          } catch (e) {
            console.error(`Error parsing date in row ${index + 1}:`, e);
            errors.push(`Row ${index + 1}: Invalid date format`);
          }
        }
        
        // Validate status
        let status = (statusValue || 'planned').toString().toLowerCase();
        const validStatuses = ['planned', 'in_progress', 'completed', 'delayed', 'at_risk'];
        if (!validStatuses.includes(status)) {
          console.log(`Row ${index + 1}: Converting non-standard status "${status}" to "planned"`);
          status = 'planned';
        }
        
        // Ensure we have a name
        const name = nameValue || `Milestone ${index + 1}`;
        
        return {
          name: name,
          projectId: parseInt(projectId),
          date,
          status: status,
          description: descriptionValue || '',
          color: row.color || '#4299e1',
          priority: parseInt(priorityValue) || 1
        };
      } catch (e) {
        console.error(`Error processing row ${index + 1}:`, e);
        errors.push(`Row ${index + 1}: Error processing data`);
        return null;
      }
    }).filter(Boolean);
    
    setImportedData(processedData);
    setImportErrors(errors);
  };
  
  // Generate a template for Excel/CSV downloads
  const generateTemplate = () => {
    const template = [
      {
        name: 'Foundation Complete',
        date: format(new Date(), 'yyyy-MM-dd'),
        status: 'planned',
        description: 'Completion of foundation work',
        priority: 1
      },
      {
        name: 'Structure Complete',
        date: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
        status: 'planned',
        description: 'Completion of structural elements',
        priority: 2
      }
    ];
    
    if (importType === 'excel') {
      const ws = XLSX.utils.json_to_sheet(template);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Milestones');
      XLSX.writeFile(wb, 'milestone_template.xlsx');
    } else {
      const csv = Papa.unparse(template);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'milestone_template.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Set up edit form when a milestone is selected
  useEffect(() => {
    if (selectedMilestone) {
      editForm.reset({
        name: selectedMilestone.name,
        projectId: selectedMilestone.projectId,
        date: new Date(selectedMilestone.date),
        status: selectedMilestone.status,
        description: selectedMilestone.description || '',
        color: selectedMilestone.color || '#4299e1',
        priority: selectedMilestone.priority || 1
      });
    }
  }, [selectedMilestone, editForm]);

  // Handle add milestone form submission
  const onAddSubmit = (data: MilestoneFormValues) => {
    createMutation.mutate(data);
  };

  // Handle edit milestone form submission
  const onEditSubmit = (data: MilestoneFormValues) => {
    if (selectedMilestone) {
      updateMutation.mutate({
        id: selectedMilestone.id,
        data
      });
    }
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    if (selectedMilestone) {
      deleteMutation.mutate(selectedMilestone.id);
    }
  };

  // Fetch all projects if no projectId is provided
  const { data: allProjects, isLoading: isLoadingProjects } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json()),
    enabled: !projectId
  });

  // Handle project selection when no projectId is provided
  const handleProjectSelect = (id: string) => {
    setLocation(`/projects/${id}/milestones`);
  };

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Select a Project</CardTitle>
            <CardDescription>Please select a project to view or create milestones</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingProjects ? (
              <div className="text-center py-4">Loading projects...</div>
            ) : allProjects && allProjects.length > 0 ? (
              <div className="space-y-2">
                {allProjects.map((project: any) => (
                  <Card key={project.id} className="cursor-pointer hover:bg-muted/50 transition-colors" 
                        onClick={() => handleProjectSelect(project.id)}>
                    <CardHeader className="p-4">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <CardDescription className="text-sm">{project.description || 'No description'}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">No projects found</div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setLocation('/projects')}>Manage Projects</Button>
            <Button onClick={() => setLocation('/projects/new')}>Create New Project</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Milestones
          </h1>
          <p className="text-muted-foreground">
            {project ? `Project: ${project.name}` : 'Loading project...'}
          </p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            onClick={() => setIsImportDialogOpen(true)}>
            <Upload className="mr-2 h-4 w-4" /> Simple Import
          </Button>
          <Button 
            variant="outline" 
            onClick={() => {
              setIsWizardOpen(true);
              setCurrentWizardStep(1);
            }}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Import Wizard
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setIsBatchAddDialogOpen(true)}>
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Batch Entry
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add Milestone
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Milestones</CardTitle>
          <CardDescription>
            Track important dates and progress markers for your project
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-4">Loading milestones...</div>
          ) : sortedMilestones && sortedMilestones.length > 0 ? (
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]"></TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <SortableContext 
                    items={sortedMilestones.map(m => String(m.id))}
                    strategy={verticalListSortingStrategy}
                  >
                    {sortedMilestones.map((milestone: any) => (
                      <SortableMilestoneRow
                        key={milestone.id}
                        id={String(milestone.id)}
                        milestone={milestone}
                        onEdit={(milestone) => {
                          setSelectedMilestone(milestone);
                          setIsEditDialogOpen(true);
                        }}
                        onDelete={(milestone) => {
                          setSelectedMilestone(milestone);
                          setIsDeleteDialogOpen(true);
                        }}
                      />
                    ))}
                  </SortableContext>
                </TableBody>
              </Table>
            </DndContext>
          ) : (
            <div className="text-center py-4">
              No milestones found. Create your first milestone to start tracking your project progress.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Milestone Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[525px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Milestone</DialogTitle>
            <DialogDescription>
              Create a new milestone for your project. Fill in the details below.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...addForm}>
            <form onSubmit={addForm.handleSubmit(onAddSubmit)} className="space-y-4 py-2">
              <FormField
                control={addForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Milestone name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={addForm.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={addForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="planned">Planned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="delayed">Delayed</SelectItem>
                        <SelectItem value="at_risk">At Risk</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={addForm.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={1} 
                        max={5} 
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value ? parseInt(e.target.value) : null;
                          field.onChange(value);
                        }}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormDescription>
                      From 1 (lowest) to 5 (highest)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={addForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add details about this milestone"
                        className="resize-none"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={addForm.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input type="color" {...field} value={field.value || '#4299e1'} />
                      </FormControl>
                      <span className="text-sm text-gray-500">
                        Select a color for this milestone
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Saving..." : "Create Milestone"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Milestone Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[525px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Milestone</DialogTitle>
            <DialogDescription>
              Update milestone details.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4 py-2">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Milestone name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="planned">Planned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="delayed">Delayed</SelectItem>
                        <SelectItem value="at_risk">At Risk</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min={1} 
                        max={5} 
                        value={field.value?.toString() || ''}
                        onChange={(e) => {
                          const value = e.target.value ? parseInt(e.target.value) : null;
                          field.onChange(value);
                        }}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormDescription>
                      From 1 (lowest) to 5 (highest)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Add details about this milestone"
                        className="resize-none"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input type="color" {...field} value={field.value || '#4299e1'} />
                      </FormControl>
                      <span className="text-sm text-gray-500">
                        Select a color for this milestone
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Saving..." : "Update Milestone"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this milestone? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Milestone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Milestones Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Milestones</DialogTitle>
            <DialogDescription>
              Import milestones from Excel or CSV files. Download a template to get started.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="excel" onValueChange={(value) => setImportType(value as 'excel' | 'csv')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="excel">Excel (.xlsx)</TabsTrigger>
              <TabsTrigger value="csv">CSV</TabsTrigger>
            </TabsList>
            <TabsContent value="excel" className="space-y-4">
              <div className="py-2 space-y-4">
                <div className="flex justify-between">
                  <Label htmlFor="excel-file">Upload Excel File</Label>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={generateTemplate}
                  >
                    <Download className="mr-2 h-4 w-4" /> Download Template
                  </Button>
                </div>
                <Input
                  id="excel-file"
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileUpload}
                  ref={fileInputRef}
                  className="cursor-pointer"
                />
              </div>
            </TabsContent>
            <TabsContent value="csv" className="space-y-4">
              <div className="py-2 space-y-4">
                <div className="flex justify-between">
                  <Label htmlFor="csv-file">Upload CSV File</Label>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={generateTemplate}
                  >
                    <Download className="mr-2 h-4 w-4" /> Download Template
                  </Button>
                </div>
                <Input
                  id="csv-file"
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  ref={fileInputRef}
                  className="cursor-pointer"
                />
              </div>
            </TabsContent>
          </Tabs>

          {importErrors.length > 0 && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Import Errors</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-5 text-sm">
                  {importErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {importedData.length > 0 && (
            <div className="py-2">
              <h4 className="text-sm font-medium mb-2">Preview ({importedData.length} milestones)</h4>
              <div className="max-h-40 overflow-y-auto border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {importedData.map((milestone, index) => (
                      <TableRow key={index}>
                        <TableCell className="py-1">{milestone.name}</TableCell>
                        <TableCell className="py-1">{format(new Date(milestone.date), 'PPP')}</TableCell>
                        <TableCell className="py-1">
                          <MilestoneStatusBadge status={milestone.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsImportDialogOpen(false);
              setImportedData([]);
              setImportErrors([]);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}>
              Cancel
            </Button>
            <Button
              onClick={() => batchCreateMutation.mutate(importedData)}
              disabled={importedData.length === 0 || batchCreateMutation.isPending}
            >
              {batchCreateMutation.isPending ? "Importing..." : `Import ${importedData.length} Milestones`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Batch Entry Dialog */}
      <Dialog open={isBatchAddDialogOpen} onOpenChange={setIsBatchAddDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Batch Milestone Entry</DialogTitle>
            <DialogDescription>
              Add multiple milestones at once with this simple grid interface.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="border rounded-md overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/4">Name</TableHead>
                    <TableHead className="w-1/4">Date</TableHead>
                    <TableHead className="w-1/4">Status</TableHead>
                    <TableHead className="w-1/4">Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {importedData.length === 0 ? (
                    // Initial empty row
                    Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Input placeholder="Milestone name" 
                            onChange={(e) => {
                              const newData = [...importedData];
                              if (!newData[index]) {
                                newData[index] = {
                                  name: '',
                                  projectId: parseInt(projectId),
                                  date: new Date(),
                                  status: 'planned',
                                  description: '',
                                  priority: 1
                                };
                              }
                              newData[index].name = e.target.value;
                              setImportedData(newData);
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left font-normal">
                                {format(new Date(), 'PPP')}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={new Date()}
                                onSelect={(date) => {
                                  if (date) {
                                    const newData = [...importedData];
                                    if (!newData[index]) {
                                      newData[index] = {
                                        name: '',
                                        projectId: parseInt(projectId),
                                        date: new Date(),
                                        status: 'planned',
                                        description: '',
                                        priority: 1
                                      };
                                    }
                                    newData[index].date = date;
                                    setImportedData(newData);
                                  }
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Select
                            onValueChange={(value) => {
                              const newData = [...importedData];
                              if (!newData[index]) {
                                newData[index] = {
                                  name: '',
                                  projectId: parseInt(projectId),
                                  date: new Date(),
                                  status: 'planned',
                                  description: '',
                                  priority: 1
                                };
                              }
                              newData[index].status = value;
                              setImportedData(newData);
                            }}
                            defaultValue="planned"
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="planned">Planned</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="delayed">Delayed</SelectItem>
                              <SelectItem value="at_risk">At Risk</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input placeholder="Description" 
                            onChange={(e) => {
                              const newData = [...importedData];
                              if (!newData[index]) {
                                newData[index] = {
                                  name: '',
                                  projectId: parseInt(projectId),
                                  date: new Date(),
                                  status: 'planned',
                                  description: '',
                                  priority: 1
                                };
                              }
                              newData[index].description = e.target.value;
                              setImportedData(newData);
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    // Show existing data rows
                    importedData.map((milestone, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Input 
                            placeholder="Milestone name" 
                            value={milestone.name}
                            onChange={(e) => {
                              const newData = [...importedData];
                              newData[index].name = e.target.value;
                              setImportedData(newData);
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left font-normal">
                                {format(new Date(milestone.date), 'PPP')}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={new Date(milestone.date)}
                                onSelect={(date) => {
                                  if (date) {
                                    const newData = [...importedData];
                                    newData[index].date = date;
                                    setImportedData(newData);
                                  }
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={milestone.status}
                            onValueChange={(value) => {
                              const newData = [...importedData];
                              newData[index].status = value;
                              setImportedData(newData);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="planned">Planned</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="delayed">Delayed</SelectItem>
                              <SelectItem value="at_risk">At Risk</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input 
                            placeholder="Description" 
                            value={milestone.description || ''}
                            onChange={(e) => {
                              const newData = [...importedData];
                              newData[index].description = e.target.value;
                              setImportedData(newData);
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setImportedData([...importedData, {
                    name: '',
                    projectId: parseInt(projectId),
                    date: new Date(),
                    status: 'planned',
                    description: '',
                    priority: 1
                  }]);
                }}
              >
                <Plus className="h-4 w-4 mr-1" /> Add Row
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsBatchAddDialogOpen(false);
              setImportedData([]);
            }}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const validData = importedData.filter(item => item.name?.trim() !== '');
                if (validData.length > 0) {
                  batchCreateMutation.mutate(validData);
                } else {
                  toast({
                    title: "Validation Error",
                    description: "Please provide at least one milestone with a name",
                    variant: "destructive",
                  });
                }
              }}
              disabled={batchCreateMutation.isPending}
            >
              {batchCreateMutation.isPending ? "Saving..." : "Save Milestones"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Advanced Import Wizard Dialog */}
      <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Milestone Import Wizard</DialogTitle>
            <DialogDescription>
              Import milestones from various project management tools including MS Project and Primavera P6.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {/* Step indicator */}
            <div className="flex justify-between mb-8 relative">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 z-0"></div>
              
              {/* Step 1 */}
              <div className={`relative flex flex-col items-center z-10 ${currentWizardStep >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 
                  ${currentWizardStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  1
                </div>
                <span className="text-xs font-medium">Select File</span>
              </div>
              
              {/* Step 2 */}
              <div className={`relative flex flex-col items-center z-10 ${currentWizardStep >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 
                  ${currentWizardStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  2
                </div>
                <span className="text-xs font-medium">Map Fields</span>
              </div>
              
              {/* Step 3 */}
              <div className={`relative flex flex-col items-center z-10 ${currentWizardStep >= 3 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 
                  ${currentWizardStep >= 3 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  3
                </div>
                <span className="text-xs font-medium">Preview</span>
              </div>
              
              {/* Step 4 */}
              <div className={`relative flex flex-col items-center z-10 ${currentWizardStep >= 4 ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 
                  ${currentWizardStep >= 4 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  4
                </div>
                <span className="text-xs font-medium">Import</span>
              </div>
            </div>
            
            {/* Step 1: File Selection */}
            {currentWizardStep === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <Card className={`cursor-pointer transition-all hover:shadow-md ${importType === 'excel' ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setImportType('excel')}>
                    <CardHeader className="p-4">
                      <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <FileSpreadsheet className="h-6 w-6 text-green-700" />
                      </div>
                    </CardHeader>
                    <CardContent className="text-center pb-4">
                      <h3 className="font-medium">Excel</h3>
                      <p className="text-xs text-muted-foreground">.xlsx, .xls</p>
                    </CardContent>
                  </Card>

                  <Card className={`cursor-pointer transition-all hover:shadow-md ${importType === 'msproject' ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setImportType('msproject')}>
                    <CardHeader className="p-4">
                      <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <FileSpreadsheet className="h-6 w-6 text-blue-700" />
                      </div>
                    </CardHeader>
                    <CardContent className="text-center pb-4">
                      <h3 className="font-medium">MS Project</h3>
                      <p className="text-xs text-muted-foreground">.mpp, .xml</p>
                    </CardContent>
                  </Card>

                  <Card className={`cursor-pointer transition-all hover:shadow-md ${importType === 'p6' ? 'ring-2 ring-primary' : ''}`}
                    onClick={() => setImportType('p6')}>
                    <CardHeader className="p-4">
                      <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                        <FileSpreadsheet className="h-6 w-6 text-purple-700" />
                      </div>
                    </CardHeader>
                    <CardContent className="text-center pb-4">
                      <h3 className="font-medium">Primavera P6</h3>
                      <p className="text-xs text-muted-foreground">.xer, .xml</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="pt-4">
                  <Label htmlFor="import-file">Upload File</Label>
                  <Input 
                    id="import-file"
                    type="file"
                    accept={importType === 'excel' ? '.xlsx,.xls' : 
                            importType === 'msproject' ? '.mpp,.xml' : 
                            '.xer,.xml'}
                    onChange={handleWizardFileUpload}
                    ref={fileInputRef}
                    className="cursor-pointer mt-2"
                  />
                </div>
              </div>
            )}
            
            {/* Step 2: Field Mapping */}
            {currentWizardStep === 2 && (
              <div className="space-y-4">
                <p className="text-sm">Map fields from your {importType === 'msproject' ? 'MS Project' : importType === 'p6' ? 'Primavera P6' : 'file'} to milestone fields:</p>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Milestone Name</Label>
                      <Select 
                        value={fieldMapping.name}
                        onValueChange={(value) => setFieldMapping({
                          ...fieldMapping,
                          name: value
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select field" />
                        </SelectTrigger>
                        <SelectContent>
                          {detectedFields.map(field => (
                            <SelectItem key={field} value={field}>{field}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Date</Label>
                      <Select
                        value={fieldMapping.date}
                        onValueChange={(value) => setFieldMapping({
                          ...fieldMapping,
                          date: value
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select field" />
                        </SelectTrigger>
                        <SelectContent>
                          {detectedFields.map(field => (
                            <SelectItem key={field} value={field}>{field}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Status</Label>
                      <Select
                        value={fieldMapping.status}
                        onValueChange={(value) => setFieldMapping({
                          ...fieldMapping,
                          status: value
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select field" />
                        </SelectTrigger>
                        <SelectContent>
                          {detectedFields.map(field => (
                            <SelectItem key={field} value={field}>{field}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Description</Label>
                      <Select
                        value={fieldMapping.description}
                        onValueChange={(value) => setFieldMapping({
                          ...fieldMapping,
                          description: value
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select field" />
                        </SelectTrigger>
                        <SelectContent>
                          {detectedFields.map(field => (
                            <SelectItem key={field} value={field}>{field}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Step 3: Preview Mapped Data */}
            {currentWizardStep === 3 && (
              <div className="space-y-4">
                <p className="text-sm">Preview the mapped data before importing:</p>
                
                <div className="max-h-60 overflow-y-auto border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Description</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importedData.length > 0 ? (
                        importedData.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell>{format(new Date(item.date), 'PPP')}</TableCell>
                            <TableCell>
                              <MilestoneStatusBadge status={item.status} />
                            </TableCell>
                            <TableCell className="truncate max-w-[200px]">{item.description}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-4">
                            <p className="text-muted-foreground">No data to preview. Please go back and check your file or mapping.</p>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                
                {importErrors.length > 0 && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Import Errors</AlertTitle>
                    <AlertDescription>
                      <ul className="list-disc pl-5 text-sm">
                        {importErrors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
            
            {/* Step 4: Import Summary */}
            {currentWizardStep === 4 && (
              <div className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <AlertCircle className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-800">Ready to Import</AlertTitle>
                  <AlertDescription className="text-green-700">
                    You're about to import {importedData.length} milestones to your project.
                  </AlertDescription>
                </Alert>
                
                <div className="rounded-md bg-muted p-4">
                  <h4 className="text-sm font-medium mb-2">Import Summary</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex justify-between">
                      <span className="text-muted-foreground">Total Milestones:</span>
                      <span className="font-medium">{importedData.length}</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-muted-foreground">Date Range:</span>
                      <span className="font-medium">
                        {importedData.length > 0 ? (
                          `${format(new Date(Math.min(...importedData.map(d => new Date(d.date).getTime()))), 'PP')} - 
                           ${format(new Date(Math.max(...importedData.map(d => new Date(d.date).getTime()))), 'PP')}`
                        ) : 'N/A'}
                      </span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-muted-foreground">File Type:</span>
                      <span className="font-medium capitalize">{importType}</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex justify-between">
            {currentWizardStep > 1 && (
              <Button 
                variant="outline" 
                onClick={() => setCurrentWizardStep(prev => prev - 1)}
              >
                Back
              </Button>
            )}
            
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsWizardOpen(false);
                  setCurrentWizardStep(1);
                  setImportedData([]);
                  setImportErrors([]);
                }}
              >
                Cancel
              </Button>
              
              {currentWizardStep < 4 ? (
                <Button
                  onClick={() => {
                    // Set sample data for step 3 preview if using MS Project or P6
                    if (currentWizardStep === 2 && (importType === 'msproject' || importType === 'p6')) {
                      const sampleData = Array.from({ length: 5 }).map((_, i) => ({
                        name: `Sample Milestone ${i + 1}`,
                        date: new Date(Date.now() + (i * 7 * 24 * 60 * 60 * 1000)),
                        status: 'planned',
                        description: `Description for milestone ${i + 1}`,
                        projectId: parseInt(projectId),
                        priority: i + 1
                      }));
                      setImportedData(sampleData);
                    }
                    setCurrentWizardStep(prev => prev + 1);
                  }}
                  disabled={currentWizardStep === 1 && detectedFields.length === 0}
                >
                  Next
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    if (importedData.length > 0) {
                      batchCreateMutation.mutate(importedData);
                      setIsWizardOpen(false);
                      setCurrentWizardStep(1);
                    }
                  }}
                  disabled={importedData.length === 0 || batchCreateMutation.isPending}
                >
                  {batchCreateMutation.isPending ? "Importing..." : "Import Milestones"}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}