import { CalendarCheck, Clock, Group, Package } from "lucide-react";

export default function ProjectSummaryCard() {
  return (
    <div className="bg-white rounded-lg p-6 space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-4">High-Rise Tower Project</h3>
        <p className="text-sm text-gray-500 mb-2">
          Commercial mixed-use building with 42 floors of residential and office space
        </p>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-blue-100 p-2 rounded-full mr-2">
              <CalendarCheck className="h-4 w-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium">Timeline</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Start Date</p>
            <p className="text-sm font-semibold">Mar 15, 2023</p>
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">End Date</p>
            <p className="text-sm font-semibold">Jan 30, 2025</p>
          </div>
        </div>
        
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-green-100 p-2 rounded-full mr-2">
              <Clock className="h-4 w-4 text-green-600" />
            </div>
            <span className="text-sm font-medium">Status</span>
          </div>
          <div className="flex items-center">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '42%' }}></div>
            </div>
            <span className="text-xs font-medium text-gray-500 ml-2">42%</span>
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">Current Phase</p>
            <p className="text-sm font-semibold">Structural Framework</p>
          </div>
        </div>
        
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-purple-100 p-2 rounded-full mr-2">
              <Group className="h-4 w-4 text-purple-600" />
            </div>
            <span className="text-sm font-medium">Team</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Project Manager</p>
            <p className="text-sm font-semibold">Sarah Johnson</p>
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">Team Size</p>
            <p className="text-sm font-semibold">48 members</p>
          </div>
        </div>
        
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-amber-100 p-2 rounded-full mr-2">
              <Package className="h-4 w-4 text-amber-600" />
            </div>
            <span className="text-sm font-medium">Budget</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Budget</p>
            <p className="text-sm font-semibold">$42.5M</p>
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">Current Spend</p>
            <p className="text-sm font-semibold">$18.7M (44%)</p>
          </div>
        </div>
      </div>
    </div>
  );
}