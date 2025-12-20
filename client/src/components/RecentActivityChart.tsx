import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { Session } from '@shared/schema';

interface RecentActivityChartProps {
  sessions: Session[];
}

export function RecentActivityChart({ sessions }: RecentActivityChartProps) {
  // Process data for the chart - taking last 20 sessions
  const chartData = useMemo(() => {
    return sessions
      .slice(0, 30)
      .reverse()
      .map((session, index) => ({
        id: session.sessionId,
        result: session.result === 'T' ? 1 : 0, // 1 for Tài, 0 for Xỉu
        outcome: session.outcome === 'Win' ? 1 : 0,
        label: session.hour,
      }));
  }, [sessions]);

  return (
    <div className="w-full h-[200px] mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorOutcome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis 
            dataKey="label" 
            hide 
          />
          <YAxis hide domain={[0, 1]} />
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-popover border border-border p-3 rounded-lg shadow-xl text-xs">
                    <p className="text-muted-foreground mb-1">Session #{data.id}</p>
                    <p className="font-bold text-foreground">
                      Kết Quả: <span className={data.result === 1 ? "text-blue-400" : "text-purple-400"}>
                        {data.result === 1 ? "Tài" : "Xỉu"}
                      </span>
                    </p>
                    <p className="font-bold">
                      Kết Cục: <span className={data.outcome === 1 ? "text-green-500" : "text-red-500"}>
                        {data.outcome === 1 ? "Thắng" : "Thua"}
                      </span>
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Area 
            type="monotone" 
            dataKey="outcome" 
            stroke="hsl(var(--primary))" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorOutcome)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
