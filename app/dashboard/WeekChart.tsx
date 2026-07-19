"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

type DayData = {
  date: string;
  total_sales: number;
  total_expenses: number;
};

const dayLabel = (dateStr: string) => {
  const d = new Date(dateStr + "T00:00:00Z");
  const labels = ["እሁ", "ሰኞ", "ማክ", "ረቡ", "ሐሙ", "አር", "ቅዳ"];
  return labels[d.getUTCDay()];
};

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div
      className="bg-white rounded-lg px-3 py-2 font-ledger text-xs"
      style={{ boxShadow: "0 8px 20px rgba(43,33,24,0.2)", border: "1px solid rgba(43,33,24,0.08)" }}
    >
      <p style={{ color: "var(--gold)" }}>ሽያጭ: {payload[0]?.value} ብር</p>
      <p style={{ color: "var(--brick)" }}>ወጪ: {payload[1]?.value} ብር</p>
    </div>
  );
}

export default function WeekChart() {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("gebeyabook_token");
    if (!token) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/week-breakdown`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((json) => {
        setData(json.days || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6" style={{ boxShadow: "0 10px 30px -10px rgba(43,33,24,0.2)" }}>
        <p className="font-amharic text-sm text-center" style={{ color: "rgba(43,33,24,0.4)" }}>
          በመጫን ላይ...
        </p>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    ...d,
    label: dayLabel(d.date),
  }));

  return (
    <div
      className="bg-white rounded-xl p-5"
      style={{ boxShadow: "0 10px 30px -10px rgba(43,33,24,0.2)" }}
    >
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--gold)" }} />
          <span className="font-amharic text-xs" style={{ color: "rgba(43,33,24,0.5)" }}>ሽያጭ</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--brick)" }} />
          <span className="font-amharic text-xs" style={{ color: "rgba(43,33,24,0.5)" }}>ወጪ</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(43,33,24,0.08)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "rgba(43,33,24,0.5)", fontFamily: "Noto Sans Ethiopic" }}
            axisLine={{ stroke: "rgba(43,33,24,0.1)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "rgba(43,33,24,0.35)" }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(43,33,24,0.04)" }} />
          <Bar dataKey="total_sales" fill="var(--gold)" radius={[4, 4, 0, 0]} maxBarSize={14} />
          <Bar dataKey="total_expenses" fill="var(--brick)" radius={[4, 4, 0, 0]} maxBarSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
