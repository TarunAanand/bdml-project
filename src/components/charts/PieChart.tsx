import React from 'react';

interface PieChartProps {
  data: Array<{ label: string; value: number; color: string }>;
  title: string;
  size?: number;
}

export function PieChart({ data, title, size = 200 }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;

  const slices = data.map(item => {
    const startAngle = currentAngle;
    const sliceAngle = (item.value / total) * 360;
    currentAngle += sliceAngle;
    
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (currentAngle * Math.PI) / 180;
    
    const largeArcFlag = sliceAngle > 180 ? 1 : 0;
    
    const x1 = size/2 + (size/2 - 10) * Math.cos(startAngleRad);
    const y1 = size/2 + (size/2 - 10) * Math.sin(startAngleRad);
    const x2 = size/2 + (size/2 - 10) * Math.cos(endAngleRad);
    const y2 = size/2 + (size/2 - 10) * Math.sin(endAngleRad);
    
    const pathData = [
      `M ${size/2} ${size/2}`,
      `L ${x1} ${y1}`,
      `A ${size/2 - 10} ${size/2 - 10} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');
    
    return {
      ...item,
      pathData,
      percentage: ((item.value / total) * 100).toFixed(1)
    };
  });

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-xl font-bold text-white mb-6">{title}</h3>
      <div className="flex items-center justify-center space-x-8">
        <svg width={size} height={size} className="transform -rotate-90">
          {slices.map((slice, index) => (
            <path
              key={index}
              d={slice.pathData}
              fill={slice.color}
              className="hover:opacity-80 transition-opacity duration-200"
            />
          ))}
        </svg>
        <div className="space-y-2">
          {slices.map((slice, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-sm text-gray-300">
                {slice.label} ({slice.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}