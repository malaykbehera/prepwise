import { useId } from "react";

import { cn } from "@/lib/utils";

// Speech bubble with a voice waveform and an AI spark. Source: the PrepWise logo design project.
const BUBBLE =
  "M10 26A18 18 0 0 1 28 8H36A18 18 0 0 1 54 26A18 18 0 0 1 36 44H24V52A6 6 0 0 1 18 58H10Z";
const SPARK = "M42 19Q43 25 49 26Q43 27 42 33Q41 27 35 26Q41 25 42 19Z";

interface LogoMarkProps {
  size?: number;
  glow?: boolean;
  className?: string;
}

export const LogoMark = ({ size = 36, glow = true, className }: LogoMarkProps) => {
  // Unique ids so several logos on one page don't share gradients or masks.
  const id = useId().replace(/:/g, "");
  const grad = `pw-grad-${id}`;
  const sheen = `pw-sheen-${id}`;
  const mask = `pw-mask-${id}`;
  const blur = `pw-glow-${id}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
      className={cn("block shrink-0 overflow-visible", className)}
    >
      <defs>
        <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="10" y1="58" x2="54" y2="8">
          <stop offset="0" stopColor="#007BA7" />
          <stop offset="0.55" stopColor="#4DB8E0" />
          <stop offset="1" stopColor="#FF2D95" />
        </linearGradient>
        <linearGradient id={sheen} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="40">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.30" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id={mask} maskUnits="userSpaceOnUse" x="-10" y="-10" width="84" height="84">
          <path d={BUBBLE} fill="#FFFFFF" />
          <rect x="16.5" y="21" width="4" height="10" rx="2" fill="#000000" />
          <rect x="23" y="16" width="4" height="20" rx="2" fill="#000000" />
          <rect x="29.5" y="19.5" width="4" height="13" rx="2" fill="#000000" />
          <path d={SPARK} fill="#000000" />
        </mask>
        {glow && (
          <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        )}
      </defs>
      {glow && (
        <g opacity="0.32" filter={`url(#${blur})`}>
          <rect x="-10" y="-10" width="84" height="84" fill={`url(#${grad})`} mask={`url(#${mask})`} />
        </g>
      )}
      <rect x="-10" y="-10" width="84" height="84" fill={`url(#${grad})`} mask={`url(#${mask})`} />
      <rect x="-10" y="-10" width="84" height="84" fill={`url(#${sheen})`} mask={`url(#${mask})`} />
      <path d={BUBBLE} fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="0.5" />
    </svg>
  );
};

interface LogoProps {
  size?: number;
  className?: string;
}

// Primary lockup: mark plus the PrepWise wordmark.
const Logo = ({ size = 36, className }: LogoProps) => (
  <span className={cn("inline-flex items-center", className)} style={{ gap: size * 0.22 }}>
    <LogoMark size={size} />
    <span
      className="font-semibold leading-none text-[#F5F7FA]"
      style={{ fontSize: size * 0.8, letterSpacing: "-0.04em" }}
    >
      PrepWise
    </span>
  </span>
);

export default Logo;
