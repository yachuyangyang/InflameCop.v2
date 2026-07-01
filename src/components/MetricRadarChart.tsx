import React from "react";

interface MetricRadarChartProps {
  history: any[];
}

export const MetricRadarChart: React.FC<MetricRadarChartProps> = ({ history }) => {
  const chartData = [...history].reverse();
  const width = 500;
  const height = 140;
  const paddingX = 40;
  const paddingY = 20;

  if (chartData.length < 1) return null;

  const points = chartData.map((item, index) => {
    const v = item.verdict;
    const score = v ? 100 - v.anti_inflammatory_score : 50;
    const x =
      paddingX +
      (index * (width - paddingX * 2)) / (chartData.length === 1 ? 1 : chartData.length - 1);
    const y = height - paddingY - (score * (height - paddingY * 2)) / 100;
    return {
      x,
      y,
      score,
      name: v ? v.food_name_en || v.food_name_zh : "Unknown",
    };
  });

  let d = "";
  points.forEach((p, idx) => {
    if (idx === 0) d += `M ${p.x} ${p.y}`;
    else d += ` L ${p.x} ${p.y}`;
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
      <line
        x1={paddingX}
        y1={paddingY}
        x2={width - paddingX}
        y2={paddingY}
        stroke="#1f2937"
        strokeDasharray="3,3"
      />
      <line
        x1={paddingX}
        y1={height / 2}
        x2={width - paddingX}
        y2={height / 2}
        stroke="#1f2937"
        strokeDasharray="3,3"
      />
      <line
        x1={paddingX}
        y1={height - paddingY}
        x2={width - paddingX}
        y2={height - paddingY}
        stroke="#374151"
      />

      <text
        x={paddingX - 10}
        y={paddingY + 4}
        fill="#6b7280"
        fontSize="8"
        textAnchor="end"
        className="font-mono"
      >
        100
      </text>
      <text
        x={paddingX - 10}
        y={height / 2 + 3}
        fill="#6b7280"
        fontSize="8"
        textAnchor="end"
        className="font-mono"
      >
        50
      </text>
      <text
        x={paddingX - 10}
        y={height - paddingY + 3}
        fill="#6b7280"
        fontSize="8"
        textAnchor="end"
        className="font-mono"
      >
        0
      </text>

      {points.length > 1 && (
        <path
          d={d}
          fill="none"
          stroke="url(#line-grad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {points.map((p, idx) => (
        <g key={idx} className="group cursor-pointer">
          <circle
            cx={p.x}
            cy={p.y}
            r="4"
            fill={p.score >= 56 ? "#f87171" : p.score >= 21 ? "#fb923c" : "#34d399"}
            stroke="#09090b"
            strokeWidth="1.5"
          />
          <circle
            cx={p.x}
            cy={p.y}
            r="8"
            fill="transparent"
            className="hover:fill-zinc-400/20 transition-all"
          />
          <title>{`${p.name}: ${p.score} pts`}</title>
        </g>
      ))}

      {points.map((p, idx) => {
        const item = chartData[idx];
        const dObj = new Date(item.timestamp);
        const dateStr = `${dObj.getMonth() + 1}/${dObj.getDate()}`;
        return (
          <text
            key={idx}
            x={p.x}
            y={height - 4}
            fill="#9ca3af"
            fontSize="7"
            textAnchor="middle"
            className="font-mono"
          >
            {dateStr}
          </text>
        );
      })}

      <defs>
        <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="50%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
    </svg>
  );
};
