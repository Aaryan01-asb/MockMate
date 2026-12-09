import React from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

export default function ScoreRadar({ radar = {} }) {
  const data = [
    { axis: 'Relevance', score: Number(radar.relevance) || 0 },
    { axis: 'Technical', score: Number(radar.technical) || 0 },
    { axis: 'Clarity', score: Number(radar.clarity) || 0 },
    { axis: 'Communication', score: Number(radar.communication) || 0 },
  ];

  return (
    <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-6">
      <h2 className="text-base font-semibold text-[#F9FAFB] mb-1">Answer Quality Breakdown</h2>
      <p className="text-xs text-[#9CA3AF] mb-4">Average scores across evaluated answers (0–10)</p>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{ fill: '#D1D5DB', fontSize: 12, fontWeight: 500 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 10]}
              tickCount={6}
              tick={{ fill: '#6B7280', fontSize: 10 }}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#5B5BF6"
              fill="#5B5BF6"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Tooltip
              formatter={(value) => [`${value} / 10`, 'Score']}
              contentStyle={{
                backgroundColor: '#0D1321',
                borderRadius: '0.75rem',
                borderColor: 'rgba(255,255,255,0.1)',
                color: '#F9FAFB',
                fontSize: '12px',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
