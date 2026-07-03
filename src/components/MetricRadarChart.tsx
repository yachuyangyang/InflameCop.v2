import React from "react";

interface MetricRadarChartProps {
  history: any[];
  trendDays: number;
}

export const MetricRadarChart: React.FC<MetricRadarChartProps> = ({ history, trendDays }) => {
  const chartData = [...(history || [])].sort((a, b) => {
    const tA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    const tB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    return tA - tB;
  });
  const width = 500;
  const height = 220;
  const paddingX = 40;
  const paddingY = 25;

  const endTime = new Date().getTime();
  let startTime = endTime - trendDays * 24 * 60 * 60 * 1000;
  if (trendDays === 365 && chartData.length > 0) {
    const earliestTime = Math.min(...chartData.map(item => new Date(item.timestamp).getTime()));
    startTime = Math.min(earliestTime, endTime - 30 * 24 * 60 * 60 * 1000); // at least 30 days
  }

  // Calculate coordinates
  const points = chartData.map((item) => {
    const v = item.verdict;
    const score = v ? 100 - v.anti_inflammatory_score : 50;
    const itemTime = new Date(item.timestamp).getTime();
    
    let ratio = (itemTime - startTime) / (endTime - startTime);
    if (isNaN(ratio)) ratio = 0.5;
    ratio = Math.max(0, Math.min(1, ratio)); // Clamp between 0 and 1
    
    const x = paddingX + ratio * (width - paddingX * 2);
    const y = height - paddingY - (score * (height - paddingY * 2)) / 100;
    
    return {
      x,
      y,
      score,
      name: v ? v.food_name_en || v.food_name_zh : "Unknown",
    };
  });

  // Calculate smooth curves & area paths
  let curvePath = "";
  let areaPath = "";

  if (points.length >= 2) {
    curvePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      // Use Horizontal-Tangent Bezier segments (Monotone Spline approximation)
      const cp1x = p0.x + (p1.x - p0.x) * 0.45;
      const cp1y = p0.y;
      const cp2x = p1.x - (p1.x - p0.x) * 0.45;
      const cp2y = p1.y;
      curvePath += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
    }
    
    areaPath = `${curvePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
  }

  // Generate 4 clean date tick marks along the X-axis timeline
  const ticks = [];
  for (let i = 0; i < 4; i++) {
    const tickTime = startTime + (i / 3) * (endTime - startTime);
    const dObj = new Date(tickTime);
    const dateStr = `${dObj.getMonth() + 1}/${dObj.getDate()}`;
    const x = paddingX + (i / 3) * (width - paddingX * 2);
    ticks.push({ x, label: dateStr });
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
      {/* Background Grids */}
      <line
        x1={paddingX}
        y1={paddingY}
        x2={width - paddingX}
        y2={paddingY}
        stroke="#18181b"
        strokeDasharray="4,4"
      />
      <line
        x1={paddingX}
        y1={height / 2}
        x2={width - paddingX}
        y2={height / 2}
        stroke="#18181b"
        strokeDasharray="4,4"
      />
      <line
        x1={paddingX}
        y1={height - paddingY}
        x2={width - paddingX}
        y2={height - paddingY}
        stroke="#27272a"
        strokeWidth="1.5"
      />

      {/* Y-axis labels: Increased font size and contrast for maximum clarity */}
      <text
        x={paddingX - 10}
        y={paddingY + 4}
        fill="#a1a1aa"
        fontSize="11"
        textAnchor="end"
        className="font-mono font-semibold"
      >
        100
      </text>
      <text
        x={paddingX - 10}
        y={height / 2 + 4}
        fill="#a1a1aa"
        fontSize="11"
        textAnchor="end"
        className="font-mono font-semibold"
      >
        50
      </text>
      <text
        x={paddingX - 10}
        y={height - paddingY + 4}
        fill="#a1a1aa"
        fontSize="11"
        textAnchor="end"
        className="font-mono font-semibold"
      >
        0
      </text>

      {/* Timeline X-axis Tick Marks: Enhanced sizing and readability */}
      {ticks.map((tick, i) => (
        <g key={i}>
          <line
            x1={tick.x}
            y1={height - paddingY}
            x2={tick.x}
            y2={height - paddingY + 4}
            stroke="#27272a"
            strokeWidth="1"
          />
          <text
            x={tick.x}
            y={height - 5}
            fill="#a1a1aa"
            fontSize="11"
            textAnchor="middle"
            className="font-mono font-semibold"
          >
            {tick.label}
          </text>
        </g>
      ))}

      {/* Render Curve and Filled Wave Area */}
      {points.length >= 2 ? (
        <>
          {/* Wave Area Fill */}
          <path
            d={areaPath}
            fill="url(#area-grad)"
          />
          {/* Smooth Bezier Curve Line */}
          <path
            d={curvePath}
            fill="none"
            stroke="url(#line-grad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : points.length === 1 ? (
        // Render a flat segment or indicator if only 1 point is present
        <g>
          <line
            x1={paddingX}
            y1={points[0].y}
            x2={width - paddingX}
            y2={points[0].y}
            stroke="url(#line-grad)"
            strokeWidth="2"
            strokeDasharray="4,4"
            opacity="0.5"
          />
          <circle
            cx={points[0].x}
            cy={points[0].y}
            r="5"
            fill={points[0].score >= 56 ? "#f87171" : points[0].score >= 21 ? "#fb923c" : "#34d399"}
            stroke="#09090b"
            strokeWidth="2"
          />
        </g>
      ) : (
        // Empty State visual within the chart
        <g>
          <text
            x={width / 2}
            y={height / 2 + 5}
            fill="#3f3f46"
            fontSize="10"
            textAnchor="middle"
            className="font-sans font-medium tracking-wider uppercase"
          >
            ⚡ No cellular stress logs in this interval
          </text>
        </g>
      )}

      {/* Interactive Node Circles for multiple points */}
      {points.length >= 2 && points.map((p, idx) => (
        <g key={idx} className="group cursor-pointer">
          <circle
            cx={p.x}
            cy={p.y}
            r="4.5"
            fill={p.score >= 56 ? "#f87171" : p.score >= 21 ? "#fb923c" : "#34d399"}
            stroke="#09090b"
            strokeWidth="1.5"
          />
          <circle
            cx={p.x}
            cy={p.y}
            r="10"
            fill="transparent"
            className="hover:fill-zinc-500/10 transition-colors"
          />
          <title>{`${p.name}: ${p.score} pts`}</title>
        </g>
      ))}

      {/* Definitions of Gradients */}
      <defs>
        {/* 
          Vertical Line Gradient: Top of the chart is high inflammation (score 100 -> red-orange),
          middle is moderate inflammation (score 50 -> warm orange/yellow),
          and the bottom of the chart is low inflammation/healthy (score 0 -> emerald green).
          By turning this vertical (x1=0, y1=0, x2=0, y2=1), the line color maps directly to the Y coordinate,
          which mathematically aligns with physiological intuition: high-peaks look red/danger, while valleys look green/safe.
        */}
        <linearGradient id="line-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="10%" stopColor="#f43f5e" /> {/* Danger / High Inflammation Zone */}
          <stop offset="50%" stopColor="#fb923c" /> {/* Warning / Moderate Inflammation Zone */}
          <stop offset="90%" stopColor="#10b981" /> {/* Safe / Low Inflammation Zone */}
        </linearGradient>

        {/* Vertical Wave Fading Area Gradient matching the high-inflammation-to-low aesthetic */}
        <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="10%" stopColor="#f43f5e" stopOpacity="0.18" />
          <stop offset="50%" stopColor="#fb923c" stopOpacity="0.08" />
          <stop offset="95%" stopColor="#10b981" stopOpacity="0.01" />
        </linearGradient>
      </defs>
    </svg>
  );
};
