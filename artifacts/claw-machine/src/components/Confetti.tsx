import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const COLORS = ["#f43f5e", "#0ea5e9", "#eab308", "#10b981", "#a855f7"];

export function Confetti({ active }: { active: boolean }) {
  const [pieces, setPieces] = useState<{ id: number; x: number; color: string; delay: number }[]>([]);

  useEffect(() => {
    if (active) {
      const newPieces = Array.from({ length: 50 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.5,
      }));
      setPieces(newPieces);
    } else {
      setPieces([]);
    }
  }, [active]);

  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden rounded-[inherit]">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          initial={{ top: "-10%", left: `${p.x}%`, scale: 0, rotate: 0 }}
          animate={{
            top: "110%",
            left: `${p.x + (Math.random() * 20 - 10)}%`,
            scale: [0, 1, 1, 0.5],
            rotate: 360 * (Math.random() > 0.5 ? 1 : -1) * 3,
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: p.delay,
            ease: "easeOut",
          }}
          className="absolute w-3 h-3 rounded-sm"
          style={{ backgroundColor: p.color }}
        />
      ))}
    </div>
  );
}
