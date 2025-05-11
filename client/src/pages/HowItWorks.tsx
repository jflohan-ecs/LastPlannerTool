import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  CheckCircle2, 
  Clock, 
  CalendarDays, 
  ClipboardList, 
  BarChart3, 
  AlertTriangle, 
  ArrowRight, 
  Calendar, 
  Users, 
  CheckSquare,
  LayoutPanelLeft,
  AlertCircle,
  Workflow,
  Network,
  Columns
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Link } from 'wouter';

export default function HowItWorks() {
  return (
    <div className="container mx-auto max-w-4xl py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-3">How the Last Planner System Works</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Our application implements the Last Planner® System (LPS), a production planning and control system
          designed to improve workflow reliability and project outcomes in construction.
        </p>
      </div>

      {/* Introduction Section */}
      <section className="mb-12">
        <Card>
          <CardHeader>
            <CardTitle>What is the Last Planner System?</CardTitle>
            <CardDescription>
              A collaborative, commitment-based planning system for project production
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              The Last Planner System focuses on increasing work flow reliability and improving planning by involving those who will do the work
              (the "last planners") in the planning process.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
              <div className="bg-blue-50 p-4 rounded-lg flex flex-col items-center text-center">
                <Users className="h-8 w-8 text-blue-500 mb-2" />
                <h3 className="font-medium">Collaborative</h3>
                <p className="text-sm text-gray-600">Involves all stakeholders in the planning process</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg flex flex-col items-center text-center">
                <CheckSquare className="h-8 w-8 text-green-500 mb-2" />
                <h3 className="font-medium">Commitment-Based</h3>
                <p className="text-sm text-gray-600">Built on reliable promises between team members</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg flex flex-col items-center text-center">
                <Workflow className="h-8 w-8 text-purple-500 mb-2" />
                <h3 className="font-medium">Pull Planning</h3>
                <p className="text-sm text-gray-600">Work is released based on downstream demand</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* LPS Workflow */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6">The Last Planner System Workflow</h2>
        
        <div className="space-y-6">
          {/* Master Scheduling */}
          <Card>
            <CardHeader className="bg-blue-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2 text-blue-500" />
                    1. Master Scheduling (Should)
                  </CardTitle>
                  <CardDescription>Setting the overall project timeline and milestones</CardDescription>
                </div>
                <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Project Start</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                The master schedule establishes what SHOULD be done over the project lifecycle.
                It identifies major milestones and key deliverables.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-blue-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Create projects with clear start and end dates</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-blue-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Define project phases and major milestones</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Phase Planning */}
          <Card>
            <CardHeader className="bg-indigo-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <LayoutPanelLeft className="h-5 w-5 mr-2 text-indigo-500" />
                    2. Phase Planning (Can)
                  </CardTitle>
                  <CardDescription>Breaking down the project into manageable phases</CardDescription>
                </div>
                <span className="text-sm bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">Project Planning</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                Phase planning involves collaborative "pull planning" sessions where teams work backward from milestones
                to determine what CAN be done within the given constraints.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-indigo-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Create tasks and establish dependencies between them</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-indigo-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Assign trades and allocate resources</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-indigo-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Visualize task sequences using Gantt charts and network diagrams</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Lookahead Planning */}
          <Card>
            <CardHeader className="bg-purple-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <ClipboardList className="h-5 w-5 mr-2 text-purple-500" />
                    3. Lookahead Planning (Can)
                  </CardTitle>
                  <CardDescription>Detailing the 3-6 week lookahead window</CardDescription>
                </div>
                <span className="text-sm bg-purple-100 text-purple-800 px-2 py-1 rounded-full">Pre-Execution</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                Lookahead planning focuses on identifying and removing constraints for upcoming work (typically 
                in a 3-6 week window) to ensure tasks will be ready when scheduled.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-purple-500 mt-1 mr-2 flex-shrink-0" />
                    <span>View upcoming tasks in the Lookahead window</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-purple-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Identify constraints that might block tasks</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Constraint Management */}
          <Card>
            <CardHeader className="bg-amber-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2 text-amber-500" />
                    4. Constraint Management
                  </CardTitle>
                  <CardDescription>Identifying and removing impediments to the flow of work</CardDescription>
                </div>
                <span className="text-sm bg-amber-100 text-amber-800 px-2 py-1 rounded-full">Ongoing Process</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                Before work can be committed to, all constraints must be identified and resolved.
                Common constraints include materials, information, prerequisites, space, equipment, and labor.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-amber-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Track constraints by type (labor, materials, design, etc.)</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-amber-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Assign responsibility and monitor resolution status</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-amber-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Set up Make-Ready workflows to systematically address constraints</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Make-Ready Process */}
          <Card>
            <CardHeader className="bg-green-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <CheckCircle2 className="h-5 w-5 mr-2 text-green-500" />
                    5. Make-Ready Process
                  </CardTitle>
                  <CardDescription>Ensuring tasks are constraint-free before execution</CardDescription>
                </div>
                <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full">Pre-Commitment</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                The Make-Ready process ensures that all prerequisites for a task are in place before it is
                committed to the weekly work plan. This increases the reliability of weekly commitments.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Create Make-Ready checklists for tasks</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Track readiness percentage for upcoming work</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-green-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Visualize readiness status across the project</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Work Planning */}
          <Card>
            <CardHeader className="bg-blue-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <CalendarDays className="h-5 w-5 mr-2 text-blue-500" />
                    6. Weekly Work Planning (Will)
                  </CardTitle>
                  <CardDescription>Making commitments for the upcoming week</CardDescription>
                </div>
                <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Weekly Cycle</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                The Weekly Work Plan represents what WILL be done. It consists of commitments from 
                last planners who have confirmed that their prerequisites are in place and that they can
                reliably complete the work as promised.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-blue-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Create weekly commitments from tasks that are constraint-free</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-blue-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Track commitment status during the week</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Learning and Improvement */}
          <Card>
            <CardHeader className="bg-red-50">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2 text-red-500" />
                    7. Learning and Improvement (Did)
                  </CardTitle>
                  <CardDescription>Measuring performance and learning from variance</CardDescription>
                </div>
                <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded-full">Continuous</span>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4">
                The final step is to review what DID happen compared to what was promised. This includes calculating
                the Percent Plan Complete (PPC) and conducting variance analysis to identify root causes of plan failures.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">In our application:</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Log task completions and track PPC metrics</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Record reasons for variance when tasks aren't completed as planned</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Analyze trends and identify improvement opportunities</span>
                  </li>
                  <li className="flex items-start">
                    <ArrowRight className="h-4 w-4 text-red-500 mt-1 mr-2 flex-shrink-0" />
                    <span>Use visualization tools to compare planned vs. actual performance</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Visualization Tools Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Visualization Tools</h2>
        <Card>
          <CardHeader>
            <CardTitle>Task Visualization Features</CardTitle>
            <CardDescription>
              Advanced visualization tools to support each phase of the Last Planner System
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              Our application includes powerful visualization tools designed to support different aspects of the 
              Last Planner System workflow. Each visualization provides a unique perspective on your tasks and activities.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
              <div className="border rounded-md p-4">
                <div className="flex items-center mb-2">
                  <Calendar className="h-5 w-5 mr-2 text-blue-500" />
                  <h3 className="font-medium">Gantt Chart</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Displays tasks with their durations and dependencies on a timeline.
                </p>
                <div className="bg-gray-50 p-2 rounded text-xs">
                  <span className="font-medium">Supports:</span> Master scheduling, phase planning, and lookahead planning
                </div>
              </div>

              <div className="border rounded-md p-4">
                <div className="flex items-center mb-2">
                  <Network className="h-5 w-5 mr-2 text-purple-500" />
                  <h3 className="font-medium">Network Diagram</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Shows task relationships and dependencies in a node-based graph.
                </p>
                <div className="bg-gray-50 p-2 rounded text-xs">
                  <span className="font-medium">Supports:</span> Constraint identification, dependency analysis, and critical path management
                </div>
              </div>

              <div className="border rounded-md p-4">
                <div className="flex items-center mb-2">
                  <Columns className="h-5 w-5 mr-2 text-green-500" />
                  <h3 className="font-medium">Kanban Board</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  Organizes tasks by status in a columnar layout for workflow tracking.
                </p>
                <div className="bg-gray-50 p-2 rounded text-xs">
                  <span className="font-medium">Supports:</span> Weekly work planning, task status tracking, and daily planning
                </div>
              </div>
            </div>

            <div className="mt-4 bg-blue-50 p-4 rounded-md">
              <h4 className="font-medium mb-2 flex items-center">
                <ArrowRight className="h-4 w-4 mr-2" />
                Using Visualizations in the LPS Workflow
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start">
                  <span className="font-medium mr-2">•</span>
                  <span><strong>SHOULD Planning:</strong> Use the Gantt Chart to establish overall project timelines and create master schedules.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-medium mr-2">•</span>
                  <span><strong>CAN Planning:</strong> Use the Network Diagram to analyze dependencies and identify constraints that could impact task readiness.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-medium mr-2">•</span>
                  <span><strong>WILL Planning:</strong> Use the Kanban Board to track weekly commitments and monitor task status.</span>
                </li>
                <li className="flex items-start">
                  <span className="font-medium mr-2">•</span>
                  <span><strong>DID Analysis:</strong> Use all visualization tools with performance metrics to analyze completed work and identify improvement opportunities.</span>
                </li>
              </ul>
            </div>

            <div className="mt-4">
              <Link href="/projects/1/task-visualization">
                <Button variant="outline" className="text-sm">
                  Explore Visualization Tools
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Key Benefits Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Key Benefits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-blue-500" />
                Improved Productivity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                By ensuring that work is properly sequenced and resources are available when needed,
                the Last Planner System significantly reduces idle time and improves workflow reliability.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2 text-blue-500" />
                Reduced Project Duration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Proactive constraint removal and reliable commitments lead to fewer delays,
                helping projects finish on or ahead of schedule.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2 text-blue-500" />
                Decreased Variability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Through systematic planning and constraint management, work becomes more predictable,
                reducing the "firefighting" typically experienced on construction projects.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2 text-blue-500" />
                Enhanced Collaboration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                The system fosters better communication between trades, subcontractors, and managers,
                building trust and improving coordination across the project.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Getting Started Button */}
      <div className="text-center mb-12">
        <Link href="/projects">
          <Button size="lg" className="px-8">
            Get Started with Your First Project
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
      
      {/* References */}
      <section>
        <Separator className="mb-4" />
        <h2 className="text-xl font-semibold mb-3">References</h2>
        <ul className="text-sm text-gray-600 space-y-2">
          <li>
            Ballard, G. (2000). The Last Planner System of Production Control. Thesis, University of Birmingham.
          </li>
          <li>
            Lean Construction Institute. (n.d.). Last Planner® System. Retrieved from <a href="https://www.leanconstruction.org" className="text-blue-600 hover:underline">LeanConstruction.org</a>
          </li>
          <li>
            Mossman, A. (2013). Last Planner®: 5 + 1 crucial & collaborative conversations for predictable design & construction delivery. The Change Business Ltd.
          </li>
        </ul>
      </section>
    </div>
  );
}