import { motion } from "framer-motion";
import { PlushieInstance, PLUSHIE_DEFS, GamePhase } from "@/hooks/useGameState";

interface PlushieProps {
  instance: PlushieInstance;
  isGrabbed: boolean;
  phase: GamePhase;
  clawX?: number;
}

// Pastel color palettes per cat color name -> body & ear gradient stops
const PALETTES: Record<string, { body: string; ear: string; belly: string; outline: string; shadow: string }> = {
  "bg-sky-200": {
    body: "linear-gradient(160deg, #cfeafe 0%, #9ed4fb 55%, #6dbef6 100%)",
    ear: "linear-gradient(180deg, #b8defc 0%, #7cc4f7 100%)",
    belly: "radial-gradient(circle at 50% 60%, #ffffff 0%, #e8f5ff 60%, transparent 75%)",
    outline: "#5aa9e0",
    shadow: "rgba(60,120,180,0.35)",
  },
  "bg-pink-200": {
    body: "linear-gradient(160deg, #ffe1ec 0%, #ffb3cd 55%, #ff85ad 100%)",
    ear: "linear-gradient(180deg, #ffc6d8 0%, #ff8fb1 100%)",
    belly: "radial-gradient(circle at 50% 60%, #ffffff 0%, #fff0f6 60%, transparent 75%)",
    outline: "#e07099",
    shadow: "rgba(180,60,110,0.35)",
  },
  "bg-rose-200": {
    body: "linear-gradient(160deg, #ffd9d9 0%, #ffabab 55%, #ff7a7a 100%)",
    ear: "linear-gradient(180deg, #ffbcbc 0%, #ff8a8a 100%)",
    belly: "radial-gradient(circle at 50% 60%, #ffffff 0%, #fff0f0 60%, transparent 75%)",
    outline: "#d96868",
    shadow: "rgba(180,60,60,0.35)",
  },
  "bg-indigo-200": {
    body: "linear-gradient(160deg, #d9d9ff 0%, #aeacff 55%, #8581ff 100%)",
    ear: "linear-gradient(180deg, #c2c0ff 0%, #9591ff 100%)",
    belly: "radial-gradient(circle at 50% 60%, #ffffff 0%, #f0eeff 60%, transparent 75%)",
    outline: "#6f6ad8",
    shadow: "rgba(70,60,170,0.35)",
  },
  "bg-emerald-200": {
    body: "linear-gradient(160deg, #d1f5e1 0%, #95e3bb 55%, #5fcf95 100%)",
    ear: "linear-gradient(180deg, #b8ecd0 0%, #74d6a3 100%)",
    belly: "radial-gradient(circle at 50% 60%, #ffffff 0%, #ecfaf3 60%, transparent 75%)",
    outline: "#46aa78",
    shadow: "rgba(40,140,90,0.35)",
  },
};

export function Plushie({ instance, isGrabbed, phase, clawX }: PlushieProps) {
  const def = PLUSHIE_DEFS.find((d) => d.id === instance.defId);
  if (!def) return null;
  const p = PALETTES[def.color] ?? PALETTES["bg-pink-200"];

  // When grabbed, anchor to the claw X and ride up with the claw
  const targetLeft = isGrabbed && clawX !== undefined ? `${clawX}%` : `${instance.x}%`;
  const targetTop = isGrabbed
    ? phase === "returning"
      ? "22%"
      : phase === "grabbing"
        ? "62%"
        : phase === "celebrating"
          ? "100%"
          : "62%"
    : `${instance.y}%`;
  const targetRotation = isGrabbed ? -8 : instance.rotation;

  return (
    <motion.div
      className="absolute w-24 h-24 -ml-12 -mt-12 pointer-events-none"
      initial={{ left: `${instance.x}%`, top: `${instance.y}%`, rotate: instance.rotation }}
      animate={{
        left: targetLeft,
        top: targetTop,
        rotate: targetRotation,
      }}
      transition={
        isGrabbed
          ? { duration: 1.2, ease: "easeInOut" }
          : { type: "spring", stiffness: 90, damping: 14, mass: 0.8 }
      }
      style={{ zIndex: isGrabbed ? 25 : 10 }}
    >
      {/* Soft floor shadow */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-full blur-md"
        style={{
          width: "75%",
          height: "12%",
          bottom: "-6%",
          background: p.shadow,
          opacity: isGrabbed ? 0 : 0.55,
        }}
      />

      {/* Plushie body — squircle with ears */}
      <div className="relative w-full h-full">
        {/* Ears */}
        <div
          className="absolute"
          style={{
            top: "-10%",
            left: "8%",
            width: "26%",
            height: "32%",
            background: p.ear,
            borderRadius: "60% 8% 60% 60% / 70% 8% 60% 60%",
            transform: "rotate(-22deg)",
            boxShadow: `inset 0 -3px 4px ${p.shadow}, inset 0 2px 3px rgba(255,255,255,0.6)`,
            border: `1.5px solid ${p.outline}`,
          }}
        />
        <div
          className="absolute"
          style={{
            top: "-10%",
            right: "8%",
            width: "26%",
            height: "32%",
            background: p.ear,
            borderRadius: "8% 60% 60% 60% / 8% 70% 60% 60%",
            transform: "rotate(22deg)",
            boxShadow: `inset 0 -3px 4px ${p.shadow}, inset 0 2px 3px rgba(255,255,255,0.6)`,
            border: `1.5px solid ${p.outline}`,
          }}
        />

        {/* Body squircle */}
        <div
          className="absolute inset-0 rounded-[40%]"
          style={{
            background: p.body,
            border: `2px solid ${p.outline}`,
            boxShadow: `inset 0 -10px 18px ${p.shadow}, inset 0 6px 12px rgba(255,255,255,0.55), 0 4px 10px rgba(0,0,0,0.18)`,
          }}
        >
          {/* Belly highlight */}
          <div
            className="absolute inset-0 rounded-[40%]"
            style={{ background: p.belly }}
          />
          {/* Stitch line */}
          <div
            className="absolute left-1/2 top-[58%] -translate-x-1/2 w-[55%] h-[1.5px] opacity-30"
            style={{
              background: `repeating-linear-gradient(90deg, ${p.outline} 0 4px, transparent 4px 8px)`,
            }}
          />
          {/* Specular highlight */}
          <div
            className="absolute left-[14%] top-[12%] w-[28%] h-[18%] rounded-full opacity-70"
            style={{
              background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95) 0%, transparent 70%)",
              filter: "blur(2px)",
            }}
          />

          {/* Face image overlay */}
          <img
            src={`${import.meta.env.BASE_URL}${def.src}`}
            alt={def.name}
            className="absolute inset-0 w-full h-full object-contain p-[12%] mix-blend-multiply"
            style={{ filter: "contrast(1.05)" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
