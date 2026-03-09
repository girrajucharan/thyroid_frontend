import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Box, Typography, Paper, Grid } from '@mui/material';

const ThyroidChart = ({ data, type = 'line' }) => {
  // Default normal ranges for thyroid levels
  const normalRanges = {
    TSH: { min: 0.4, max: 4.0, unit: 'mIU/L' },
    T3: { min: 80, max: 200, unit: 'ng/dL' },
    T4: { min: 4.5, max: 12.0, unit: 'μg/dL' },
    FreeT3: { min: 2.0, max: 4.4, unit: 'pg/mL' },
    FreeT4: { min: 0.8, max: 1.8, unit: 'ng/dL' },
  };

  // Parse data if it's a string format or structure it
  const parseThyroidData = (inputData) => {
    console.log('ThyroidChart received data:', inputData);
    
    if (!inputData) {
      console.warn('No data provided to ThyroidChart');
      return [];
    }
    
    // If data is already an array, return it
    if (Array.isArray(inputData)) {
      console.log('Data is array with length:', inputData.length);
      console.log('First data point:', inputData[0]);
      return inputData;
    }
    
    console.warn('Data is not an array, using fallback data');
    // Example data format for demonstration
    return [
      { date: 'Jan 2025', TSH: 2.5, T3: 120, T4: 8.0, FreeT3: 3.2, FreeT4: 1.2 },
      { date: 'Feb 2025', TSH: 3.0, T3: 130, T4: 8.5, FreeT3: 3.4, FreeT4: 1.3 },
      { date: 'Mar 2025', TSH: 2.8, T3: 125, T4: 8.2, FreeT3: 3.3, FreeT4: 1.25 },
    ];
  };

  const chartData = parseThyroidData(data);
  console.log('Parsed chartData for rendering:', chartData);
  console.log('Chart data length:', chartData.length);
  console.log('Chart data sample - TSH values:', chartData.map(d => d.TSH));
  console.log('Chart data sample - T3 values:', chartData.map(d => d.T3));
  console.log('Chart data sample - T4 values:', chartData.map(d => d.T4));
  console.log('First 3 data points:', JSON.stringify(chartData.slice(0, 3), null, 2));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, bgcolor: 'background.paper' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
            {label}
          </Typography>
          {payload.map((entry, index) => (
            <Typography key={index} variant="body2" sx={{ color: entry.color }}>
              {entry.name}: {entry.value.toFixed(2)} {normalRanges[entry.name]?.unit || ''}
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  const renderTSHChart = () => {
    console.log('Rendering TSH Chart with data:', chartData);
    return (
    <ResponsiveContainer width="100%" height={350}>
      {type === 'line' ? (
        <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="colorTSH" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2196f3" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#2196f3" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            label={{ value: 'TSH (mIU/L)', angle: -90, position: 'insideLeft' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <ReferenceLine 
            y={normalRanges.TSH.min} 
            stroke="#4caf50" 
            strokeDasharray="5 5" 
            label={{ value: 'Min Normal', position: 'right', fill: '#4caf50', fontSize: 11 }}
            strokeWidth={2}
          />
          <ReferenceLine 
            y={normalRanges.TSH.max} 
            stroke="#4caf50" 
            strokeDasharray="5 5" 
            label={{ value: 'Max Normal', position: 'right', fill: '#4caf50', fontSize: 11 }}
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            dataKey="TSH" 
            stroke="#2196f3" 
            strokeWidth={3} 
            fill="url(#colorTSH)"
            dot={{ r: 6, fill: '#2196f3', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
            name="TSH Level"
            connectNulls={true}
            isAnimationActive={true}
          />
        </AreaChart>
      ) : (
        <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            label={{ value: 'TSH (mIU/L)', angle: -90, position: 'insideLeft' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <ReferenceLine y={normalRanges.TSH.min} stroke="#4caf50" strokeDasharray="5 5" strokeWidth={2} />
          <ReferenceLine y={normalRanges.TSH.max} stroke="#4caf50" strokeDasharray="5 5" strokeWidth={2} />
          <Bar dataKey="TSH" fill="#2196f3" name="TSH Level" />
        </BarChart>
      )}
    </ResponsiveContainer>
    );
  };

  const renderT3T4Chart = () => {
    console.log('Rendering T3/T4 Chart with data:', chartData);
    return (
    <ResponsiveContainer width="100%" height={350}>
      {type === 'line' ? (
        <AreaChart data={chartData} margin={{ top: 5, right: 60, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="colorT3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4caf50" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#4caf50" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="colorT4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff9800" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ff9800" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            yAxisId="left" 
            label={{ value: 'T3 (ng/dL)', angle: -90, position: 'insideLeft' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            label={{ value: 'T4 (μg/dL)', angle: 90, position: 'insideRight' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Area 
            yAxisId="left" 
            type="monotone" 
            dataKey="T3" 
            stroke="#4caf50" 
            strokeWidth={3} 
            fill="url(#colorT3)"
            dot={{ r: 6, fill: '#4caf50', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
            name="T3 Level"
            connectNulls={true}
            isAnimationActive={true}
          />
          <Area 
            yAxisId="right" 
            type="monotone" 
            dataKey="T4" 
            stroke="#ff9800" 
            strokeWidth={3} 
            fill="url(#colorT4)"
            dot={{ r: 6, fill: '#ff9800', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
            name="T4 Level"
            connectNulls={true}
            isAnimationActive={true}
          />
        </AreaChart>
      ) : (
        <BarChart data={chartData} margin={{ top: 5, right: 60, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            yAxisId="left" 
            label={{ value: 'T3 (ng/dL)', angle: -90, position: 'insideLeft' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            label={{ value: 'T4 (μg/dL)', angle: 90, position: 'insideRight' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar yAxisId="left" dataKey="T3" fill="#4caf50" name="T3 Level" />
          <Bar yAxisId="right" dataKey="T4" fill="#ff9800" name="T4 Level" />
        </BarChart>
      )}
    </ResponsiveContainer>
    );
  };

  const renderFreeHormonesChart = () => {
    console.log('Rendering Free T3/T4 Chart with data:', chartData);
    return (
    <ResponsiveContainer width="100%" height={350}>
      {type === 'line' ? (
        <AreaChart data={chartData} margin={{ top: 5, right: 60, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="colorFreeT3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff7300" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ff7300" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="colorFreeT4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4caf50" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#4caf50" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            yAxisId="left" 
            label={{ value: 'Free T3 (pg/mL)', angle: -90, position: 'insideLeft' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            label={{ value: 'Free T4 (ng/dL)', angle: 90, position: 'insideRight' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Area 
            yAxisId="left" 
            type="monotone" 
            dataKey="FreeT3" 
            stroke="#ff7300" 
            strokeWidth={3} 
            fill="url(#colorFreeT3)"
            dot={{ r: 6, fill: '#ff7300', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
            name="Free T3 Level"
            connectNulls={true}
            isAnimationActive={true}
          />
          <Area 
            yAxisId="right" 
            type="monotone" 
            dataKey="FreeT4" 
            stroke="#4caf50" 
            strokeWidth={3} 
            fill="url(#colorFreeT4)"
            dot={{ r: 6, fill: '#4caf50', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
            name="Free T4 Level"
            connectNulls={true}
            isAnimationActive={true}
          />
        </AreaChart>
      ) : (
        <BarChart data={chartData} margin={{ top: 5, right: 60, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 11 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            yAxisId="left" 
            label={{ value: 'Free T3 (pg/mL)', angle: -90, position: 'insideLeft' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            label={{ value: 'Free T4 (ng/dL)', angle: 90, position: 'insideRight' }}
            domain={['auto', 'auto']}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar yAxisId="left" dataKey="FreeT3" fill="#ff7300" name="Free T3 Level" />
          <Bar yAxisId="right" dataKey="FreeT4" fill="#4caf50" name="Free T4 Level" />
        </BarChart>
      )}
    </ResponsiveContainer>
    );
  };

  return (
    <Box sx={{ width: '100%', mt: 3 }}>
      {chartData.length === 0 ? (
        <Paper sx={{ p: 3 }}>
          <Typography variant="body1" color="text.secondary" align="center">
            No chart data available. Please make sure your CSV file has been uploaded successfully.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
                TSH Levels Over Time
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                Normal Range: {normalRanges.TSH.min} - {normalRanges.TSH.max} {normalRanges.TSH.unit}
              </Typography>
              {renderTSHChart()}
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
                T3 & T4 Levels
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                T3: {normalRanges.T3.min}-{normalRanges.T3.max} {normalRanges.T3.unit} | 
                T4: {normalRanges.T4.min}-{normalRanges.T4.max} {normalRanges.T4.unit}
              </Typography>
            {renderT3T4Chart()}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              Free T3 & Free T4 Levels
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
              Free T3: {normalRanges.FreeT3.min}-{normalRanges.FreeT3.max} {normalRanges.FreeT3.unit} | 
              Free T4: {normalRanges.FreeT4.min}-{normalRanges.FreeT4.max} {normalRanges.FreeT4.unit}
            </Typography>
            {renderFreeHormonesChart()}
          </Paper>
        </Grid>
      </Grid>
      )}
    </Box>
  );
};

export default ThyroidChart;
