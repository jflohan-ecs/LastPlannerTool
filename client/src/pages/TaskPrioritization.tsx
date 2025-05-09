import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SortableTasks } from "@/components/tasks/SortableTasks";

interface Project {
  id: number;
  name: string;
}

export default function TaskPrioritization() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  const { data: projects = [], isLoading: isLoadingProjects } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });

  const handleProjectChange = (value: string) => {
    setSelectedProjectId(parseInt(value));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Task Prioritization</h1>
          <p className="text-gray-600">Drag and drop tasks to set their priority order</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Project</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <div className="flex-1">
              <Select onValueChange={handleProjectChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a project" />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingProjects ? (
                    <SelectItem value="loading" disabled>Loading projects...</SelectItem>
                  ) : projects.length === 0 ? (
                    <SelectItem value="none" disabled>No projects found</SelectItem>
                  ) : (
                    projects.map((project: Project) => (
                      <SelectItem key={project.id} value={project.id.toString()}>
                        {project.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline">
              <span className="material-icons mr-2 text-sm">refresh</span>
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {selectedProjectId && (
        <SortableTasks projectId={selectedProjectId} />
      )}

      {!selectedProjectId && (
        <div className="text-center p-12 border border-dashed rounded-md bg-gray-50">
          <h3 className="text-lg font-medium mb-2">Select a Project</h3>
          <p className="text-gray-600 mb-4">
            Choose a project from the dropdown above to start prioritizing tasks.
          </p>
        </div>
      )}
    </div>
  );
}