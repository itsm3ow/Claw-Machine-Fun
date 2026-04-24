import { motion } from "framer-motion";
import { PlushieInstance, PLUSHIE_DEFS, GamePhase } from "@/hooks/useGameState";

interface PlushieProps {
  instance: PlushieInstance;
  isGrabbed: boolean;
  phase: GamePhase;
}

export function Plushie({ instance, isGrabbed, phase }: PlushieProps) {
  const def = PLUSHIE_DEFS.find((d) => d.id === instance.defId);
  if (!def) return null;

  return (
    <motion.div
      className="absolute w-20 h-20 -ml-10 -mt-10"
      initial={{ left: `${instance.x}%`, top: `${instance.y}%`, rotate: instance.rotation }}
      animate={
        isGrabbed
          ? {
              left: "50%", // matches claw center roughly, but handled by claw mostly if we attach it. 
              // Wait, if it's grabbed, it should follow the claw.
              // We'll just position it at claw X and animate it up
              top: (phase === "returning") ? "70%" : (phase === "celebrating" ? "100%" : "70%"),
              // Better to handle grabbed state in the parent or use a simple hack.
            }
          : { left: `${instance.x}%`, top: `${instance.y}%`, rotate: instance.rotation }
      }
      transition={{ duration: 1.5, ease: "easeInOut" }}
    >
      <div className={`w-full h-full rounded-[30%] ${def.color} flex items-center justify-center shadow-sm p-1`}>
        <img 
          src={`${import.meta.env.BASE_URL}${def.src}`} 
          alt={def.name}
          className="w-full h-full object-contain plushie-blend mix-blend-multiply drop-shadow-sm" 
        />
      </div>
    </motion.div>
  );
}
