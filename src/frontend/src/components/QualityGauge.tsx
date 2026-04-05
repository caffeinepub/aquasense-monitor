interface QualityGaugeProps {
  score: number;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "#2FD06F";
  if (score >= 60) return "#F3B24A";
  return "#ef4444";
}

function getScoreLabel(score: number): string {
  if (score >= 90) return "EXCELLENT";
  if (score >= 80) return "GOOD";
  if (score >= 60) return "MODERATE";
  if (score >= 40) return "POOR";
  return "CRITICAL";
}

export function QualityGauge({ score }: QualityGaugeProps) {
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  const cx = 80;
  const cy = 80;
  const r = 60;
  const startAngle = -210;
  const endAngle = 30;
  const totalAngle = endAngle - startAngle;
  const scoreAngle = startAngle + (score / 100) * totalAngle;

  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const arcStart = {
    x: cx + r * Math.cos(toRad(startAngle)),
    y: cy + r * Math.sin(toRad(startAngle)),
  };
  const arcEnd = {
    x: cx + r * Math.cos(toRad(endAngle)),
    y: cy + r * Math.sin(toRad(endAngle)),
  };
  const scorePos = {
    x: cx + r * Math.cos(toRad(scoreAngle)),
    y: cy + r * Math.sin(toRad(scoreAngle)),
  };

  const bgArcPath = `M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 1 1 ${arcEnd.x} ${arcEnd.y}`;
  const progressAngleDeg = (score / 100) * totalAngle;
  const largeArcFlag = progressAngleDeg > 180 ? 1 : 0;
  const progressArcPath = `M ${arcStart.x} ${arcStart.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${scorePos.x} ${scorePos.y}`;

  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <svg
        width="160"
        height="130"
        viewBox="0 0 160 130"
        className="overflow-visible"
        aria-label={`Water quality score: ${score}/100 - ${label}`}
        role="img"
      >
        <title>Water Quality Score: {score}/100</title>
        <path
          d={bgArcPath}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={progressArcPath}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
        <text
          x="80"
          y="82"
          textAnchor="middle"
          fill="white"
          fontSize="22"
          fontWeight="700"
          fontFamily="DMSans, sans-serif"
        >
          {score}/100
        </text>
      </svg>

      <div
        className="px-3 py-0.5 rounded-full text-xs font-bold tracking-widest uppercase"
        style={{
          background: `${color}22`,
          color: color,
          border: `1px solid ${color}44`,
        }}
        data-ocid="gauge.success_state"
      >
        {label}
      </div>
    </div>
  );
}
