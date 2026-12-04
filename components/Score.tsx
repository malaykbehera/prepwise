import { cn } from "@/lib/utils";

export const scoreTone = (score: number) =>
  score >= 75
    ? { label: "Strong", color: "#4DB8E0" }
    : score >= 50
      ? { label: "Fair", color: "#007BA7" }
      : { label: "Needs work", color: "#FF2D95" };

export const ScoreRing = ({
  score,
  label,
  size = 140,
}: {
  score: number;
  label: string;
  size?: number;
}) => {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(score, 0), 100);
  const { color } = scoreTone(clamped);

  return (
    <div
      role="img"
      aria-label={`${label}: ${clamped} out of 100`}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white">{clamped}</span>
        <span className="text-xs text-light-400">/ 100</span>
      </div>
    </div>
  );
};

export const ScoreBar = ({
  score,
  label,
  className,
}: {
  score: number;
  label: string;
  className?: string;
}) => {
  const clamped = Math.min(Math.max(score, 0), 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-white/8", className)}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${clamped}%`, backgroundColor: scoreTone(clamped).color }}
      />
    </div>
  );
};
