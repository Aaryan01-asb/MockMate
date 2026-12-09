import React from 'react';
import { AlertTriangle, CheckCircle2, MessageSquareWarning, PauseCircle } from 'lucide-react';

function formatTimestamp(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const EVENT_STYLES = {
  pause: {
    icon: PauseCircle,
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconColor: 'text-amber-400',
  },
  filler: {
    icon: MessageSquareWarning,
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    iconColor: 'text-orange-400',
  },
  strong: {
    icon: CheckCircle2,
    badge: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    iconColor: 'text-[#10B981]',
  },
  weak: {
    icon: AlertTriangle,
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    iconColor: 'text-rose-400',
  },
};

export default function Timeline({ events = [] }) {
  return (
    <div className="bg-[#111827] rounded-2xl border border-white/[0.08] p-6">
      <h2 className="text-base font-semibold text-[#F9FAFB] mb-1">Replay Timeline</h2>
      <p className="text-xs text-[#9CA3AF] mb-4">
        Key moments detected during your interview
      </p>

      {events.length === 0 ? (
        <p className="text-sm text-[#6B7280] italic">No notable timeline events recorded.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((ev, idx) => {
            const style = EVENT_STYLES[ev.type] || EVENT_STYLES.pause;
            const Icon = style.icon;
            return (
              <li
                key={`${ev.tSec}-${ev.type}-${idx}`}
                className="flex items-center gap-3 text-sm"
              >
                <span
                  className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-lg border shrink-0 ${style.badge}`}
                >
                  {formatTimestamp(ev.tSec)}
                </span>
                <Icon className={`w-4 h-4 shrink-0 ${style.iconColor}`} />
                <span className="text-[#F9FAFB]">{ev.label}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
