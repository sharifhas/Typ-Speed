/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WpmHistoryPoint } from '../types';

interface WpmChartProps {
  data: WpmHistoryPoint[];
}

export default function WpmChart({ data }: WpmChartProps) {
  if (data.length === 0) {
    // Elegant blank state
    return (
      <div className="flex h-56 w-full items-center justify-center rounded-xl bg-[#111111]/40 border border-[#222222]/50">
        <p className="text-xs text-[#666666] font-mono uppercase">Telemetry graph empty. Start typing to see records.</p>
      </div>
    );
  }

  // Format data point labels
  const chartData = data.map(point => ({
    time: `${point.time}s`,
    wpm: point.wpm,
    rawWpm: point.rawWpm,
    errors: point.errors
  }));

  // Custom tooltips styling for the minimalist Linear look
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-[#222222] bg-[#0A0A0A] p-3 text-xs font-mono shadow-2xl">
          <p className="mb-1 text-neutral-400 font-semibold uppercase">{payload[0].payload.time} elapsed</p>
          <div className="space-y-1">
            <p className="text-[#E2B714]">
              Net WPM: <span className="font-bold">{payload[0].value}</span>
            </p>
            <p className="text-[#7C5CFC]">
              Raw WPM: <span className="font-bold">{payload[1].value}</span>
            </p>
            <p className="text-[#CA4754]">
              Acc typos: <span className="font-bold">{payload[2]?.value || 0}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="session-telemetry-chart" className="h-64 sm:h-72 w-full pr-1">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -22, bottom: 0 }}
        >
          <defs>
            {/* Elegant glowing gradient accents */}
            <linearGradient id="colorWpm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#E2B714" stopOpacity={0.25}/>
              <stop offset="95%" stopColor="#E2B714" stopOpacity={0.0}/>
            </linearGradient>
            <linearGradient id="colorRaw" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7C5CFC" stopOpacity={0.15}/>
              <stop offset="95%" stopColor="#7C5CFC" stopOpacity={0.0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#161616" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#444444" 
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'monospace' }}
            axisLine={{ stroke: '#222222' }}
            tickLine={{ stroke: '#222222' }}
          />
          <YAxis 
            stroke="#444444"
            tick={{ fill: '#666666', fontSize: 10, fontFamily: 'monospace' }}
            axisLine={{ stroke: '#222222' }}
            tickLine={{ stroke: '#222222' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="wpm" 
            stroke="#E2B714" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorWpm)" 
            name="Net WPM"
          />
          <Area 
            type="monotone" 
            dataKey="rawWpm" 
            stroke="#7C5CFC" 
            strokeWidth={1.5}
            strokeDasharray="4 4"
            fillOpacity={1} 
            fill="url(#colorRaw)" 
            name="Raw WPM"
          />
          <Area 
            type="monotone" 
            dataKey="errors" 
            stroke="#CA4754" 
            strokeWidth={0}
            fill="transparent" 
            name="Errors"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
