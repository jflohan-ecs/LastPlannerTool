import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { useParams, useLocation } from 'wouter';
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
import { format, parse } from 'date-fns';
import { CalendarIcon, Plus, Pencil, Trash2, Upload, Download, FileSpreadsheet, AlertCircle } from 'lucide-react';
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

export default function Milestones() {
  const [_, setLocation] = useLocation();
  const { projectId } = useParams<{ projectId: string }>();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [isBatchAddDialogOpen, setIsBatchAddDialogOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<any>(null);
  const [importType, setImportType] = useState<'excel' | 'csv'>('excel');
  const [importedData, setImportedData] = useState<any[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [templateData, setTemplateData] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
  
  // Handle file upload for imports
  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setImportErrors([]);
    
    if (importType === 'excel') {
      // Handle Excel file
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          
          processImportedData(jsonData);
        } catch (error) {
          setImportErrors(['Failed to parse Excel file. Please check the format.']);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      // Handle CSV file
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            setImportErrors(results.errors.map(err => `Line ${err.row}: ${err.message}`));
            return;
          }
          processImportedData(results.data);
        },
        error: (error) => {
          setImportErrors(['Failed to parse CSV file. Please check the format.']);
        }
      });
    }
  };
  
  // Process the imported data
  const processImportedData = (data: any[]) => {
    if (!data.length) {
      setImportErrors(['No data found in the file.']);
      return;
    }
    
    const errors: string[] = [];
    const processedData = data.map((row, index) => {
      try {
        // Convert date strings to date objects
        let date = new Date();
        if (row.date) {
          try {
            // Try different date formats
            if (typeof row.date === 'string') {
              date = parse(row.date, 'yyyy-MM-dd', new Date());
            } else if (typeof row.date === 'number') {
              // Excel date serial number
              date = new Date(Math.floor((row.date - 25569) * 86400 * 1000));
            }
          } catch (e) {
            errors.push(`Row ${index + 1}: Invalid date format`);
          }
        }
        
        // Validate status
        const status = row.status?.toLowerCase() || 'planned';
        const validStatuses = ['planned', 'in_progress', 'completed', 'delayed', 'at_risk'];
        if (!validStatuses.includes(status)) {
          errors.push(`Row ${index + 1}: Invalid status "${row.status}"`);
        }
        
        return {
          name: row.name || `Milestone ${index + 1}`,
          projectId: parseInt(projectId),
          date,
          status: validStatuses.includes(status) ? status : 'planned',
          description: row.description || '',
          color: row.color || '#4299e1',
          priority: parseInt(row.priority) || 1
        };
      } catch (e) {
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

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Project Selected</CardTitle>
            <CardDescription>Please select a project to view its milestones</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => setLocation('/projects')}>Go to Projects</Button>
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
            <Upload className="mr-2 h-4 w-4" /> Import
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
          ) : milestones && milestones.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {milestones.map((milestone: any) => (
                  <TableRow key={milestone.id}>
                    <TableCell className="font-medium">{milestone.name}</TableCell>
                    <TableCell>{milestone.date ? format(new Date(milestone.date), 'PPP') : 'Not set'}</TableCell>
                    <TableCell>
                      <MilestoneStatusBadge status={milestone.status} />
                    </TableCell>
                    <TableCell>{milestone.priority || 'Normal'}</TableCell>
                    <TableCell className="max-w-xs truncate">{milestone.description || 'No description'}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedMilestone(milestone);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedMilestone(milestone);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-4">
              No milestones found. Create your first milestone to start tracking your project progress.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Milestone Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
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
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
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
        <DialogContent className="sm:max-w-[525px]">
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
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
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
        <DialogContent className="sm:max-w-[425px]">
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
        <DialogContent className="sm:max-w-[600px]">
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
        <DialogContent className="sm:max-w-[700px]">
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
    </div>
  );
}