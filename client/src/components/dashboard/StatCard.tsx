interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string | number;
    isPositive: boolean;
    label: string;
  };
  icon: string;
  iconBgColor: string;
  iconColor: string;
}

export default function StatCard({
  title,
  value,
  change,
  icon,
  iconBgColor,
  iconColor
}: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <h3 className="text-2xl font-semibold mt-1">{value}</h3>
          {change && (
            <p className={`text-xs mt-1 flex items-center ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              <span className="material-icons text-xs mr-1">
                {change.isPositive ? 'arrow_upward' : 'arrow_downward'}
              </span>
              {change.value} {change.label}
            </p>
          )}
        </div>
        <div className={`${iconBgColor} p-2 rounded-lg`}>
          <span className={`material-icons ${iconColor}`}>{icon}</span>
        </div>
      </div>
    </div>
  );
}
