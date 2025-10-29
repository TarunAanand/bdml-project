import React from 'react';

interface ScatterPlotProps {
  data: Array<{ x: number; y: number; label: string; color: string }>;
  title: string;
  xLabel: string;
  yLabel: string;
  width?: number;
  height?: number;
}

export function ScatterPlot({ 
  data, 
  title, 
  xLabel, 
  yLabel, 
  width = 400, 
  height = 300 
}: ScatterPlotProps) {
  const padding = 60;
  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;
  
  const xMin = Math.min(...data.map(d => d.x));
  const xMax = Math.max(...data.map(d => d.x));
  const yMin = Math.min(...data.map(d => d.y));
  const yMax = Math.max(...data.map(d => d.y));
  
  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-xl font-bold text-white mb-6">{title}</h3>
      <div className="flex justify-center">
        <svg width={width} height={height}>
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="40" height="30" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 30" fill="none" stroke="#374151" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width={chartWidth} height={chartHeight} x={padding} y={padding} fill="url(#grid)" opacity="0.3"/>
          
          {/* Axes */}
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="#9CA3AF"
            strokeWidth="2"
          />
          <line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="#9CA3AF"
            strokeWidth="2"
          />
          
          {/* Data points */}
          {data.map((point, index) => {
            const x = padding + ((point.x - xMin) / xRange) * chartWidth;
            const y = height - padding - ((point.y - yMin) / yRange) * chartHeight;
            
            return (
              <g key={index}>
                <circle
                  cx={x}
                  cy={y}
                  r="6"
                  fill={point.color}
                  className="hover:r-8 transition-all duration-200 cursor-pointer"
                  opacity="0.8"
                />
                <title>{point.label}</title>
              </g>
            );
          })}
          
          {/* Labels */}
          <text
            x={width / 2}
            y={height - 10}
            textAnchor="middle"
            className="fill-gray-400 text-sm"
          >
            {xLabel}
          </text>
          <text
            x={20}
            y={height / 2}
            textAnchor="middle"
            className="fill-gray-400 text-sm"
            transform={`rotate(-90 20 ${height / 2})`}
          >
            {yLabel}
          </text>
        </svg>
      </div>
    </div>
  );
}