interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string | number;
    isPositive: boolean;
    label: string;
  };
  icon: string;
  color: 'blue' | 'green' | 'red' | 'amber' | 'purple' | 'indigo' | 'gray' | 'primary';
}

export default function StatCard({
  title,
  value,
  change,
  icon,
  color = 'primary'
}: StatCardProps) {
  // Color configuration for different card types
  const colorConfig = {
    blue: {
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-700',
      valueColor: 'text-blue-700',
      gradient: 'from-blue-500 to-blue-700'
    },
    green: {
      bg: 'bg-green-50',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-700',
      valueColor: 'text-green-700',
      gradient: 'from-green-500 to-green-700'
    },
    red: {
      bg: 'bg-red-50',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-700',
      valueColor: 'text-red-700',
      gradient: 'from-red-500 to-red-700'
    },
    amber: {
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-700',
      valueColor: 'text-amber-700',
      gradient: 'from-amber-500 to-amber-700'
    },
    purple: {
      bg: 'bg-purple-50',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-700',
      valueColor: 'text-purple-700',
      gradient: 'from-purple-500 to-purple-700'
    },
    indigo: {
      bg: 'bg-indigo-50',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-700',
      valueColor: 'text-indigo-700',
      gradient: 'from-indigo-500 to-indigo-700'
    },
    gray: {
      bg: 'bg-gray-50',
      iconBg: 'bg-gray-100',
      iconColor: 'text-gray-700',
      valueColor: 'text-gray-700',
      gradient: 'from-gray-500 to-gray-700'
    },
    primary: {
      bg: 'bg-primary-50',
      iconBg: 'bg-primary-100',
      iconColor: 'text-primary-700',
      valueColor: 'text-primary-700',
      gradient: 'from-primary-500 to-primary-700'
    }
  };
  
  const config = colorConfig[color];

  return (
    <div className={`rounded-lg shadow p-4 border border-gray-100 ${config.bg}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <h3 className={`text-2xl font-bold mt-1 ${config.valueColor}`}>{value}</h3>
          {change && (
            <p className={`text-xs mt-1 flex items-center ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              <span className="material-icons text-xs mr-1">
                {change.isPositive ? 'arrow_upward' : 'arrow_downward'}
              </span>
              {change.value} {change.label}
            </p>
          )}
        </div>
        <div className={`${config.iconBg} p-2 rounded-lg`}>
          <span className={`material-icons ${config.iconColor}`}>{icon}</span>
        </div>
      </div>
    </div>
  );
}
