import React from 'react';

interface BarChartProps {
  data: Array<{ label: string; value: number; color?: string }>;
  title: string;
  height?: number;
  showValues?: boolean;
}

export function BarChart({ data, title, height = 300, showValues = true }: BarChartProps) {
  const maxValue = Math.max(...data.map(item => item.value));
  const barWidth = Math.max(30, Math.min(60, (500 - (data.length - 1) * 8) / data.length));

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-xl font-bold text-white mb-6">{title}</h3>
      <div className="relative" style={{ height }}>
        <div className="flex items-end justify-center space-x-1 h-full overflow-x-auto">
          {data.map((item, index) => {
            const barHeight = (item.value / maxValue) * (height - 60);
            return (
              <div key={index} className="flex flex-col items-center">
                <div
                  className="relative rounded-t-md transition-all duration-500 hover:opacity-80 bg-gradient-to-t from-purple-600 to-purple-400"
                  style={{ 
                    backgroundColor: item.color,
                    backgroundImage: item.color ? 'none' : undefined,
                    height: barHeight,
                    width: barWidth,
                    minHeight: '4px'
                  }}
                >
                  {showValues && (
                    <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-white font-semibold">
                      {item.value}
                    </div>
                  )}
                </div>
                <div className="mt-2 text-xs text-gray-400 text-center" style={{ maxWidth: barWidth, fontSize: '10px' }} title={item.label}>
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
