import React from 'react';
import { Info, TrendingUp, TrendingDown, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function PerformanceMetrics() {
  // Mock data - in a real app, this would be fetched from API
  const metrics = {
    ppc: {
      current: 85,
      previous: 78,
      trend: 'up',
      info: 'Percent Plan Complete'
    },
    constraints: {
      current: 72,
      previous: 65,
      trend: 'up',
      info: 'Constraint Removal Rate'
    },
    variance: {
      current: 12,
      previous: 8,
      trend: 'down',
      info: 'Schedule Variance (days)'
    },
    readiness: {
      current: 68,
      previous: 72,
      trend: 'down',
      info: 'Make Ready Percentage'
    }
  };

  // Calculate trend icons and colors
  const getTrendData = (current: number, previous: number, trend: string) => {
    const difference = current - previous;
    const percentChange = previous ? Math.round((difference / previous) * 100) : 0;
    
    // For metrics where higher is better (like PPC)
    if (trend === 'up') {
      const isPositive = difference > 0;
      return {
        icon: isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />,
        indicator: isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />,
        color: isPositive ? 'text-green-500' : 'text-red-500',
        bgColor: isPositive ? 'bg-green-50' : 'bg-red-50',
        changeText: `${isPositive ? '+' : ''}${percentChange}%`
      };
    } 
    // For metrics where lower is better (like variance)
    else {
      const isPositive = difference < 0;
      return {
        icon: isPositive ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />,
        indicator: isPositive ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />,
        color: isPositive ? 'text-green-500' : 'text-red-500',
        bgColor: isPositive ? 'bg-green-50' : 'bg-red-50',
        changeText: `${isPositive ? '' : '+'}${Math.abs(percentChange)}%`
      };
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* PPC Metric */}
        {Object.entries(metrics).map(([key, data]) => {
          const trendData = getTrendData(data.current, data.previous, data.trend);
          
          return (
            <div key={key} className="border rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center">
                  <h4 className="text-sm font-medium">{key.charAt(0).toUpperCase() + key.slice(1)}</h4>
                  <div className="relative group ml-1">
                    <Info className="h-3.5 w-3.5 text-gray-400" />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity whitespace-nowrap">
                      {data.info}
                    </div>
                  </div>
                </div>
                <div className={`flex items-center text-xs ${trendData.color} ${trendData.bgColor} px-2 py-1 rounded-full`}>
                  {trendData.indicator}
                  <span className="ml-1">{trendData.changeText}</span>
                </div>
              </div>
              
              <div className="flex items-baseline">
                <div className="text-3xl font-bold">
                  {key === 'variance' ? data.current : `${data.current}%`}
                </div>
                <div className="text-sm text-gray-500 ml-2">
                  vs {key === 'variance' ? data.previous : `${data.previous}%`}
                </div>
              </div>
              
              <div className="mt-2 flex items-center text-xs text-gray-500">
                {trendData.icon}
                <span className="ml-1">
                  {key === 'variance' ? 
                    `${Math.abs(data.current - data.previous)} days ${data.current > data.previous ? 'increase' : 'decrease'}` : 
                    `${Math.abs(data.current - data.previous)}% ${data.current > data.previous ? 'increase' : 'decrease'}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Performance Alert */}
      <div className="border border-amber-200 rounded-lg p-3 bg-amber-50 flex items-center">
        <AlertCircle className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0" />
        <div className="text-sm text-amber-800">
          <span className="font-medium">Action required:</span> Make Ready percentage has decreased by 4% since last week. Consider reviewing upcoming tasks to improve readiness.
        </div>
      </div>
    </div>
  );
}