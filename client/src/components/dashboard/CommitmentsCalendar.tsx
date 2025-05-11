import React, { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, CheckCircle2, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import { addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { formatMonthDay, formatWeekRange, formatWeekdayShort } from '@/utils/dateFormatters';

interface Commitment {
  id: string;
  taskName: string;
  trade: string;
  status: 'planned' | 'ready' | 'in_progress' | 'completed' | 'delayed';
  date: Date;
  owner: string;
}

export default function CommitmentsCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Mock data - in a real app, this would be fetched from API
  const mockCommitments: Commitment[] = [
    {
      id: '1',
      taskName: 'Install electrical conduits on 5th floor',
      trade: 'Electrical',
      status: 'completed',
      date: addDays(currentDate, 0),
      owner: 'John Doe'
    },
    {
      id: '2',
      taskName: 'Pour concrete slab on 6th floor',
      trade: 'Concrete',
      status: 'ready',
      date: addDays(currentDate, 0),
      owner: 'Mike Smith'
    },
    {
      id: '3',
      taskName: 'Install HVAC ducts in east wing',
      trade: 'Mechanical',
      status: 'in_progress',
      date: addDays(currentDate, 1),
      owner: 'Sarah Johnson'
    },
    {
      id: '4',
      taskName: 'Frame interior walls on 4th floor',
      trade: 'Carpentry',
      status: 'planned',
      date: addDays(currentDate, 2),
      owner: 'Tom Wilson'
    },
    {
      id: '5',
      taskName: 'Install plumbing fixtures in west bathrooms',
      trade: 'Plumbing',
      status: 'delayed',
      date: addDays(currentDate, 2),
      owner: 'Lisa Miller'
    },
    {
      id: '6',
      taskName: 'Complete drywall on 3rd floor',
      trade: 'Drywall',
      status: 'ready',
      date: addDays(currentDate, 3),
      owner: 'David Brown'
    },
    {
      id: '7',
      taskName: 'Install window glazing on north facade',
      trade: 'Glazing',
      status: 'planned',
      date: addDays(currentDate, 4),
      owner: 'Emma Taylor'
    }
  ];

  // Get current week days
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Start on Monday
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Navigate to next/previous week
  const goToPreviousWeek = () => setCurrentDate(addDays(currentDate, -7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));
  
  // Get commitments for a specific day
  const getCommitmentsForDay = (date: Date) => {
    return mockCommitments.filter(c => isSameDay(c.date, date));
  };

  // Status indicators
  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'completed': 
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'ready': 
      case 'in_progress': 
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'planned': 
        return <Clock className="h-4 w-4 text-gray-500" />;
      case 'delayed': 
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: 
        return null;
    }
  };

  // Status styles
  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'completed': 
        return 'border-green-200 bg-green-50';
      case 'ready': 
        return 'border-blue-200 bg-blue-50';
      case 'in_progress': 
        return 'border-cyan-200 bg-cyan-50';
      case 'planned': 
        return 'border-gray-200 bg-gray-50';
      case 'delayed': 
        return 'border-red-200 bg-red-50';
      default: 
        return 'border-gray-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Calendar header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <CalendarDays className="h-5 w-5 text-blue-500 mr-2" />
          <h3 className="text-sm font-medium">Week of {formatWeekRange(weekStart, weekEnd)}</h3>
        </div>
        <div className="flex space-x-1">
          <button 
            onClick={goToPreviousWeek}
            className="p-1 rounded hover:bg-gray-100"
          >
            <ChevronLeft className="h-5 w-5 text-gray-500" />
          </button>
          <button 
            onClick={goToNextWeek}
            className="p-1 rounded hover:bg-gray-100"
          >
            <ChevronRight className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Calendar days */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weekDays.map((day) => {
          const dayCommitments = getCommitmentsForDay(day);
          const isToday = isSameDay(day, new Date());
          
          return (
            <div 
              key={day.toString()} 
              className={`border rounded-lg ${isToday ? 'border-blue-300 bg-blue-50' : 'border-gray-200'}`}
            >
              <div className={`text-center py-1 px-2 text-sm font-medium border-b ${isToday ? 'bg-blue-100 border-blue-300 text-blue-800' : 'bg-gray-50 border-gray-200 text-gray-800'}`}>
                {formatWeekdayShort(day)}
              </div>
              
              <div className="p-2 space-y-2 max-h-48 overflow-y-auto">
                {dayCommitments.length === 0 ? (
                  <div className="text-center text-xs text-gray-500 py-4">No commitments</div>
                ) : (
                  dayCommitments.map((commitment) => (
                    <div 
                      key={commitment.id}
                      className={`text-xs p-2 rounded border ${getStatusStyles(commitment.status)}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium truncate">{commitment.trade}</span>
                        {getStatusIndicator(commitment.status)}
                      </div>
                      <div className="truncate mb-1">{commitment.taskName}</div>
                      <div className="text-gray-500">{commitment.owner}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Summary - could be expanded in a real app */}
      <div className="flex flex-wrap justify-between items-center py-2 border-t">
        <div className="flex space-x-4">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
            <span className="text-xs">Completed: 1</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-blue-500 mr-1"></div>
            <span className="text-xs">In Progress: 3</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-red-500 mr-1"></div>
            <span className="text-xs">Delayed: 1</span>
          </div>
        </div>
        
        <a 
          href="/commitments" 
          className="text-xs text-blue-500 hover:text-blue-700 flex items-center mt-2 sm:mt-0"
        >
          View all commitments <ArrowRight className="h-3 w-3 ml-1" />
        </a>
      </div>
    </div>
  );
}