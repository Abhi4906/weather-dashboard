import React, { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const ChartBlock = ({ title, data, dataKeys, type = 'line', xAxisKey = 'time', unit = '', colors = ['#667eea', '#48bb78', '#f6ad55'] }) => {
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleWheel = (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoomLevel(Math.max(0.5, Math.min(3, zoomLevel + delta)));
    }
  };

  // Filter out invalid data points
  const validData = data.filter(item => {
    if (Array.isArray(dataKeys)) {
      return dataKeys.some(key => item[key.name] !== null && item[key.name] !== undefined);
    }
    return item[dataKeys] !== null && item[dataKeys] !== undefined;
  });

  if (validData.length === 0) {
    return (
      <div className="chart-block">
        <h3 className="chart-title">{title}</h3>
        <p>No data available for this period</p>
      </div>
    );
  }

  const ChartComponent = type === 'bar' ? BarChart : LineChart;
  const ChartElement = type === 'bar' ? Bar : Line;

  return (
    <div className="chart-block" onWheel={handleWheel}>
      <h3 className="chart-title">{title}</h3>
      <div className="chart-controls">
        <button onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.2))}>🔍 Zoom Out</button>
        <button onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.2))}>🔍 Zoom In</button>
        <span>Zoom: {(zoomLevel * 100).toFixed(0)}%</span>
      </div>
      <div className="chart-container" style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'left center' }}>
        <ResponsiveContainer width="100%" height={400}>
          <ChartComponent
            data={validData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fontSize: 12 }}
              interval={Math.floor(validData.length / 10)}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              label={{ value: unit, angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'white', borderRadius: '8px', padding: '10px' }}
              labelStyle={{ fontWeight: 'bold' }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            {Array.isArray(dataKeys) ? (
              dataKeys.map((key, index) => (
                <ChartElement
                  key={key.name}
                  type="monotone"
                  dataKey={key.name}
                  stroke={colors[index % colors.length]}
                  fill={type === 'bar' ? colors[index % colors.length] : 'none'}
                  fillOpacity={0.3}
                  name={key.label}
                  dot={false}
                />
              ))
            ) : (
              <ChartElement
                type="monotone"
                dataKey={dataKeys}
                stroke={colors[0]}
                fill={type === 'bar' ? colors[0] : 'none'}
                fillOpacity={0.3}
                dot={false}
              />
            )}
          </ChartComponent>
        </ResponsiveContainer>
      </div>
      <div className="scroll-hint">💡 Tip: Hold Ctrl + Scroll to zoom, or use zoom buttons</div>
    </div>
  );
};

export default ChartBlock;