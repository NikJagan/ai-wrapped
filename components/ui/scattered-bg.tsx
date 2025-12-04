import { OpenAIMascot } from "@/components/ui/openai-mascot";
import { cn } from "@/lib/utils";

// Mascot colors for scattered background
const MASCOT_COLORS = [
  "#74AA9C", // ChatGPT teal
  "#FF6B6B", // Coral red
  "#4ECDC4", // Turquoise
  "#D4AC0D", // Deep Ochre
  "#95E1D3", // Mint
  "#F38181", // Salmon
  "#AA96DA", // Lavender
  "#FCBAD3", // Pink
  "#A8D8EA", // Sky blue
  "#FF9F43", // Orange
];

// Pre-defined grid positions for even distribution
const MASCOT_POSITIONS = [
  // Top row (5 mascots)
  { x: 5, y: 6, size: 18, rotation: -15, colorIndex: 0, opacity: 0.25 },
  { x: 28, y: 10, size: 15, rotation: 20, colorIndex: 1, opacity: 0.22 },
  { x: 50, y: 4, size: 17, rotation: -8, colorIndex: 2, opacity: 0.24 },
  { x: 72, y: 8, size: 20, rotation: 12, colorIndex: 3, opacity: 0.4 },
  { x: 93, y: 5, size: 16, rotation: -22, colorIndex: 4, opacity: 0.21 },

  // Middle row (2 mascots - on edges)
  { x: 3, y: 50, size: 19, rotation: 10, colorIndex: 5, opacity: 0.2 },
  { x: 95, y: 48, size: 17, rotation: -12, colorIndex: 6, opacity: 0.28 },

  // Bottom row (5 mascots)
  { x: 6, y: 92, size: 16, rotation: -10, colorIndex: 7, opacity: 0.2 },
  { x: 28, y: 88, size: 19, rotation: 18, colorIndex: 8, opacity: 0.3 },
  { x: 50, y: 94, size: 15, rotation: -5, colorIndex: 9, opacity: 0.26 },
  { x: 72, y: 90, size: 18, rotation: 15, colorIndex: 0, opacity: 0.2 },
  { x: 92, y: 93, size: 17, rotation: -20, colorIndex: 1, opacity: 0.2 },
];

interface ScatteredBgProps {
  className?: string;
}

export function ScatteredBg({ className }: ScatteredBgProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
      aria-hidden="true"
    >
      {MASCOT_POSITIONS.map((pos, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            transform: `rotate(${pos.rotation}deg)`,
            opacity: pos.opacity,
          }}
        >
          <OpenAIMascot
            width={pos.size}
            height={pos.size * 0.94}
            fillColor={MASCOT_COLORS[pos.colorIndex]}
          />
        </div>
      ))}
    </div>
  );
}
