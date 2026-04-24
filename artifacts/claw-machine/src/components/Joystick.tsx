import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useAnimationFrame, animate } from "framer-motion";
import { audio } from "@/lib/audio";
import { GamePhase } from "@/hooks/useGameState";

interface JoystickProps {
  phase: GamePhase;
  isMachineActive: boolean;
  onMove: (dir: "left" | "right") => void;
  onDrop: () => void;
}

const RADIUS = 52;
const KNOB = 76;
const DEADZONE = 8;

export function Joystick({ phase, isMachineActive, onMove, onDrop }: JoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const lastMoveAt = useRef(0);
  const lastClickAt = useRef(0);
  const enabled = isMachineActive && phase === "moving";

  useAnimationFrame((t) => {
    if (!dragging || !enabled) return;
    const dx = x.get();
    if (Math.abs(dx) < DEADZONE) return;
    const speed = Math.min(1, Math.abs(dx) / RADIUS);
    const interval = 110 - speed * 80;
    if (t - lastMoveAt.current >= interval) {
      lastMoveAt.current = t;
      onMove(dx < 0 ? "left" : "right");
      audio.playClawMove();
    }
  });

  useEffect(() => {
    if (!enabled) {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 24 });
      animate(y, 0, { type: "spring", stiffness: 400, damping: 24 });
    }
  }, [enabled, x, y]);

  const handleDrop = () => {
    const now = Date.now();
    if (now - lastClickAt.current < 300) return;
    lastClickAt.current = now;
    audio.playButtonPress();
    if (enabled) {
      audio.playClawDescend();
      onDrop();
    }
  };

  return (
    <div className="flex items-center justify-center gap-10 mt-8 px-6 py-6 rounded-[2.5rem] bg-gradient-to-b from-rose-100 via-pink-50 to-amber-50 border-4 border-white shadow-[0_10px_0_hsl(330_85%_60%/0.18),_0_18px_30px_-6px_hsl(330_85%_60%/0.25)] relative overflow-hidden">
      <div className="absolute inset-0 candy-stripe opacity-15 pointer-events-none" />
      <div className="absolute -top-6 -left-6 w-16 h-16 rounded-full bg-yellow-300/60 blur-xl" />
      <div className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-pink-300/60 blur-xl" />

      {/* Joystick */}
      <div className="relative z-10 flex flex-col items-center select-none">
        <div
          ref={baseRef}
          className="relative rounded-full"
          style={{ width: RADIUS * 2 + KNOB, height: RADIUS * 2 + KNOB }}
        >
          {/* Base disc */}
          <div
            className="absolute inset-0 rounded-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 shadow-[inset_0_8px_18px_rgba(0,0,0,0.55),_0_8px_0_rgba(0,0,0,0.3)] border-[6px] border-slate-200"
          />
          {/* Compass marks */}
          <div className="absolute inset-0 flex items-center justify-between px-3 text-white/40 font-extrabold text-xs tracking-widest pointer-events-none">
            <span>L</span>
            <span>R</span>
          </div>

          {/* Center socket */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 shadow-inner pointer-events-none" />

          {/* Knob */}
          <motion.div
            drag={enabled}
            dragConstraints={{ left: -RADIUS, right: RADIUS, top: -RADIUS, bottom: RADIUS }}
            dragElastic={0.05}
            dragMomentum={false}
            onDragStart={() => setDragging(true)}
            onDragEnd={() => {
              setDragging(false);
              animate(x, 0, { type: "spring", stiffness: 500, damping: 22 });
              animate(y, 0, { type: "spring", stiffness: 500, damping: 22 });
            }}
            style={{
              x,
              y,
              width: KNOB,
              height: KNOB,
              left: `calc(50% - ${KNOB / 2}px)`,
              top: `calc(50% - ${KNOB / 2}px)`,
            }}
            whileTap={enabled ? { scale: 0.96 } : {}}
            className={`absolute rounded-full touch-none cursor-grab active:cursor-grabbing
              ${enabled
                ? "bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-600 shadow-[0_8px_0_rgba(120,20,80,0.35),_inset_0_-6px_10px_rgba(0,0,0,0.25),_inset_0_8px_12px_rgba(255,255,255,0.35)]"
                : "bg-gradient-to-br from-gray-300 to-gray-500 shadow-[0_6px_0_rgba(0,0,0,0.2),_inset_0_-4px_8px_rgba(0,0,0,0.2)]"}
              border-4 border-white/80
            `}
          >
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/70 shadow-inner" />
            <div className="absolute left-3 top-3 w-4 h-2 rounded-full bg-white/70 blur-[1px]" />
          </motion.div>
        </div>
        <span className="mt-4 font-extrabold text-rose-600/80 uppercase tracking-widest text-xs">
          Push to move
        </span>
      </div>

      {/* Grab Button */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.button
          whileHover={enabled ? { scale: 1.05 } : {}}
          whileTap={enabled ? { scale: 0.92, y: 4 } : {}}
          disabled={!enabled}
          onClick={handleDrop}
          className={`relative w-32 h-32 rounded-full flex items-center justify-center text-white font-extrabold text-2xl tracking-wider uppercase select-none
            ${!enabled
              ? "bg-gradient-to-b from-gray-300 to-gray-500 shadow-[0_8px_0_rgb(120,120,120),_inset_0_-4px_10px_rgba(0,0,0,0.2)] cursor-not-allowed"
              : "bg-gradient-to-b from-red-400 via-red-500 to-red-700 shadow-[0_12px_0_rgb(140,20,20),_inset_0_-6px_14px_rgba(0,0,0,0.25),_inset_0_8px_14px_rgba(255,255,255,0.35)] active:shadow-[0_3px_0_rgb(140,20,20),_inset_0_-6px_14px_rgba(0,0,0,0.25)]"}
            border-[6px] border-white
          `}
        >
          <span className="drop-shadow-[0_2px_0_rgba(0,0,0,0.35)]">GRAB</span>
          {enabled && (
            <span className="absolute -top-1 left-6 w-10 h-3 rounded-full bg-white/60 blur-[2px]" />
          )}
        </motion.button>
        <span className="mt-3 font-extrabold text-red-600/80 uppercase tracking-widest text-xs">
          Tap or Space
        </span>
      </div>
    </div>
  );
}
