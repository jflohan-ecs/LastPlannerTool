import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ProcessFlowDiagram from "@/components/dashboard/ProcessFlowDiagram";
import { ProcessElement } from "@/components/dashboard/MakeReadyOverview";
import { Button } from "@/components/ui/button";
import { AITooltip } from "@/components/ui/ai-tooltip";
import { AITooltipPro } from "@/components/ui/ai-tooltip-pro";

export default function MakeReady() {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  
  // Sample data - in a real app, this would come from an API
  const [tasks] = useState([
    { id: "1", name: "MEP Rough-in (3rd Floor)", trade: "Mechanical" },
    { id: "2", name: "Concrete Pour (4th Floor)", trade: "Structural" },
    { id: "3", name: "Facade Panel Installation", trade: "Exterior" },
    { id: "4", name: "Interior Framing (2nd Floor)", trade: "Carpentry" },
  ]);
  
  const [processTypes] = useState([
    // Design & Planning related activities
    { id: "1", name: "Design Documentation", color: "#3b82f6", category: "design_planning", order: 1 },
    { id: "2", name: "Engineering", color: "#8b5cf6", category: "design_planning", order: 2 },
    { id: "3", name: "Permits", color: "#6366f1", category: "design_planning", order: 3 },
    { id: "4", name: "Safety Planning", color: "#ec4899", category: "design_planning", order: 4 },
    
    // Manufacturing & Construction related activities
    { id: "5", name: "Labour", color: "#10b981", category: "manufacturing_construction", order: 1 },
    { id: "6", name: "Materials", color: "#f59e0b", category: "manufacturing_construction", order: 2 },
    { id: "7", name: "Equipment", color: "#ef4444", category: "manufacturing_construction", order: 3 },
    { id: "8", name: "Predecessor Tasks", color: "#64748b", category: "manufacturing_construction", order: 4 },
    { id: "9", name: "Site Access", color: "#06b6d4", category: "manufacturing_construction", order: 5 },
    { id: "10", name: "Environmental Conditions", color: "#14b8a6", category: "manufacturing_construction", order: 6 },
  ]);
  
  // Sample workflow processes for the selected task
  const [processes] = useState<ProcessElement[]>([
    { id: "1", name: "Labour", status: "ready", completion: 100 },
    { id: "2", name: "Materials", status: "at-risk", completion: 75 },
    { id: "3", name: "Design", status: "ready", completion: 100 },
    { id: "4", name: "Permits", status: "at-risk", completion: 90 },
    { id: "5", name: "Predecessor", status: "not-ready", completion: 60 },
    { id: "6", name: "Task", status: "not-ready", completion: 0 },
  ]);
  
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div>
            <h1 className="text-2xl font-bold">Make-Ready Process Mapper</h1>
            <p className="text-gray-600">Define and track readiness criteria for each task</p>
          </div>
          <AITooltipPro 
            contextData={{
              context: "Make-ready process mapping for construction tasks",
              pageType: "make-ready",
              userAction: "viewing make-ready dashboard"
            }}
            iconOnly={true}
          />
        </div>
        <div>
          <AITooltip 
            contextKey="make-ready-process"
            triggerText="How to use this page"
          >
            This page helps you define clear prerequisites for each task and track their status. Select a task to map out its make-ready requirements.
          </AITooltip>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div 
                  key={task.id}
                  className={`
                    p-3 rounded-md cursor-pointer transition-colors
                    ${selectedTaskId === task.id ? 'bg-primary-100 border border-primary-200' : 'bg-gray-50 hover:bg-gray-100'}
                  `}
                  onClick={() => setSelectedTaskId(task.id)}
                >
                  <h3 className="font-medium text-sm">{task.name}</h3>
                  <p className="text-xs text-gray-500">{task.trade}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>
              {selectedTaskId 
                ? `Make-Ready Process: ${tasks.find(t => t.id === selectedTaskId)?.name}` 
                : 'Select a task to view its make-ready process'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedTaskId ? (
              <div className="text-center py-8 text-gray-500">
                <span className="material-icons text-4xl mb-2">account_tree</span>
                <p>Select a task from the list to view or create its make-ready process</p>
              </div>
            ) : (
              <Tabs defaultValue="visual">
                <TabsList className="mb-4">
                  <TabsTrigger value="visual">Visual Workflow</TabsTrigger>
                  <TabsTrigger value="matrix">Readiness Matrix</TabsTrigger>
                </TabsList>
                
                <TabsContent value="visual">
                  <div className="mb-4 relative">
                    <ProcessFlowDiagram processes={processes} />
                    <div className="absolute top-0 right-0">
                      <AITooltip
                        contextKey="make-ready-visual-workflow"
                        triggerText="Tips"
                        iconOnly={true}
                      >
                        This diagram shows the make-ready workflow for your task. Green indicates ready, yellow is at-risk, and red means not ready.
                      </AITooltip>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button variant="outline" className="mr-2">
                      <span className="material-icons text-sm mr-1">edit</span>
                      Edit Workflow
                    </Button>
                    <Button>
                      <span className="material-icons text-sm mr-1">save</span>
                      Save Changes
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="matrix">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium">Task Readiness Matrix</h3>
                    <AITooltip
                      contextKey="make-ready-matrix"
                      triggerText="Tips"
                      iconOnly={true}
                    >
                      Fill in requirements for each constraint type and assign them to team members. Update status as items progress from Not Ready to Ready.
                    </AITooltip>
                  </div>
                  <div className="border rounded-md">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Process Type</th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {/* Design & Planning Section */}
                        <tr className="bg-blue-50">
                          <td colSpan={4} className="px-3 py-2 font-medium text-blue-800">
                            Design & Planning Activities
                          </td>
                        </tr>
                        {processTypes
                          .filter(type => type.category === "design_planning")
                          .sort((a, b) => a.order - b.order)
                          .map((type) => (
                            <tr key={type.id}>
                              <td className="px-3 py-2">
                                <div className="flex items-center">
                                  <div 
                                    className="w-4 h-4 rounded-full mr-2"
                                    style={{ backgroundColor: type.color }}
                                  ></div>
                                  <span>{type.name}</span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-sm">
                                <input 
                                  type="text" 
                                  className="border-0 bg-transparent w-full focus:ring-1 focus:ring-primary-500 rounded"
                                  placeholder={`Enter ${type.name.toLowerCase()} requirements...`}
                                />
                              </td>
                              <td className="px-3 py-2">
                                <select className="text-sm border-0 bg-transparent focus:ring-1 focus:ring-primary-500 rounded">
                                  <option value="not_ready">Not Ready</option>
                                  <option value="at_risk">At Risk</option>
                                  <option value="ready">Ready</option>
                                </select>
                              </td>
                              <td className="px-3 py-2">
                                <input 
                                  type="text" 
                                  className="border-0 bg-transparent w-full focus:ring-1 focus:ring-primary-500 rounded text-sm"
                                  placeholder="Assign to..."
                                />
                              </td>
                            </tr>
                          ))
                        }

                        {/* Manufacturing & Construction Section */}
                        <tr className="bg-green-50">
                          <td colSpan={4} className="px-3 py-2 font-medium text-green-800">
                            Manufacturing & Construction Activities
                          </td>
                        </tr>
                        {processTypes
                          .filter(type => type.category === "manufacturing_construction")
                          .sort((a, b) => a.order - b.order)
                          .map((type) => (
                            <tr key={type.id}>
                              <td className="px-3 py-2">
                                <div className="flex items-center">
                                  <div 
                                    className="w-4 h-4 rounded-full mr-2"
                                    style={{ backgroundColor: type.color }}
                                  ></div>
                                  <span>{type.name}</span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-sm">
                                <input 
                                  type="text" 
                                  className="border-0 bg-transparent w-full focus:ring-1 focus:ring-primary-500 rounded"
                                  placeholder={`Enter ${type.name.toLowerCase()} requirements...`}
                                />
                              </td>
                              <td className="px-3 py-2">
                                <select className="text-sm border-0 bg-transparent focus:ring-1 focus:ring-primary-500 rounded">
                                  <option value="not_ready">Not Ready</option>
                                  <option value="at_risk">At Risk</option>
                                  <option value="ready">Ready</option>
                                </select>
                              </td>
                              <td className="px-3 py-2">
                                <input 
                                  type="text" 
                                  className="border-0 bg-transparent w-full focus:ring-1 focus:ring-primary-500 rounded text-sm"
                                  placeholder="Assign to..."
                                />
                              </td>
                            </tr>
                          ))
                        }
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <Button variant="outline" className="mr-2">
                      <span className="material-icons text-sm mr-1">refresh</span>
                      Reset
                    </Button>
                    <Button>
                      <span className="material-icons text-sm mr-1">save</span>
                      Save Changes
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
