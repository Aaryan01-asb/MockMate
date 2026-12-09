import React from 'react';
import { Activity, AlertCircle, MessageSquareWarning, PauseCircle } from 'lucide-react';

export default function ConfidenceGauge({ confidenceScore = 0, totals = {} }) {
  const words = Number(totals.words) || 0;
  const fillers = Number(totals.fillers) || 0;
  const avgWpm = Number(totals.avgWpm) || 0;
  const longPauses = Number(totals.longPauses) || 0;
  const insufficientData = words < 20;

  const clamped = Math.max(0, Math.min(100, Math.round(confidenceScore)));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-6 flex flex-col justify-between">
      <div>
        <h2 className="text-base font-semibold text-[#F9FAFB] mb-1">Delivery & Confidence</h2>
        <p className="text-xs text-[#9CA3AF] mb-5">
          Based on filler rate, speaking pace (110–160 WPM ideal), and long pauses
        </p>

        <div className="flex items-center gap-5 mb-6">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={insufficientData ? '#374151' : '#5B5BF6'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={insufficientData ? circumference : offset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[#F9FAFB]">
                {insufficientData ? '—' : clamped}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[#6B7280]">/ 100</span>
            </div>
          </div>

          <div>
            {insufficientData ? (
              <div className="inline-flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Not enough speech to score (under 20 words captured).</span>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-[#F9FAFB]">
                  {clamped >= 80
                    ? 'Strong, steady delivery'
                    : clamped >= 60
                    ? 'Good delivery with minor habits to polish'
                    : 'Delivery needs pacing & filler control'}
                </p>
                <p className="text-xs text-[#9CA3AF] mt-1">{words} total words spoken</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#0D1321] border border-white/10 p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] mb-1">
            <MessageSquareWarning className="w-3.5 h-3.5 text-[#A5B4FC]" />
            <span>Fillers</span>
          </div>
          <p className="text-lg font-bold text-[#F9FAFB]">{fillers}</p>
        </div>

        <div className="rounded-xl bg-[#0D1321] border border-white/10 p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] mb-1">
            <Activity className="w-3.5 h-3.5 text-[#A5B4FC]" />
            <span>Avg WPM</span>
          </div>
          <p className="text-lg font-bold text-[#F9FAFB]">{avgWpm}</p>
        </div>

        <div className="rounded-xl bg-[#0D1321] border border-white/10 p-3">
          <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] mb-1">
            <PauseCircle className="w-3.5 h-3.5 text-[#A5B4FC]" />
            <span>Long pauses</span>
          </div>
          <p className="text-lg font-bold text-[#F9FAFB]">{longPauses}</p>
        </div>
      </div>
    </div>
  );
}
