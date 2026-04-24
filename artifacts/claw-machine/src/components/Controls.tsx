import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ArrowDown } from "lucide-react";
import { motion } from "framer-motion";
import { audio } from "@/lib/audio";
import { GamePhase } from "@/hooks/useGameState";

interface ControlsProps {
  phase: GamePhase;
  isMachineActive: boolean;
  onMove: (dir: "left" | "right") => void;
  onDrop: () => void;
}

export function Controls({ phase, isMachineActive, onMove, onDrop }: ControlsProps) {
  const handleMove = (dir: "left" | "right") => {
    audio.playButtonPress();
    if (phase === "moving") {
      audio.playClawMove();
      onMove(dir);
    }
  };

  const handleDrop = () => {
    audio.playButtonPress();
    if (phase === "moving") {
      audio.playClawDescend();
      onDrop();
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 mt-8 p-6 bg-white/50 rounded-[2rem] border-4 border-white/60 shadow-xl backdrop-blur-sm relative overflow-hidden">
      <div className="absolute inset-0 candy-stripe opacity-10 pointer-events-none" />
      
      {/* Light strip */}
      <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-primary via-secondary to-accent opacity-50" />

      <div className="flex items-center gap-12 relative z-10">
        {/* Joystick area */}
        <div className="flex gap-4 p-4 rounded-full bg-muted/80 shadow-inner">
          <Button
            size="lg"
            variant="secondary"
            className="w-16 h-16 rounded-full shadow-[0_6px_0_hsl(var(--secondary-foreground)/0.2)] active:shadow-[0_2px_0_hsl(var(--secondary-foreground)/0.2)] active:translate-y-1 transition-all"
            disabled={!isMachineActive || phase !== "moving"}
            onClick={() => handleMove("left")}
          >
            <ArrowLeft className="w-8 h-8" />
          </Button>
          <div className="w-8 h-16 rounded-full bg-gray-300/50 shadow-inner" />
          <Button
            size="lg"
            variant="secondary"
            className="w-16 h-16 rounded-full shadow-[0_6px_0_hsl(var(--secondary-foreground)/0.2)] active:shadow-[0_2px_0_hsl(var(--secondary-foreground)/0.2)] active:translate-y-1 transition-all"
            disabled={!isMachineActive || phase !== "moving"}
            onClick={() => handleMove("right")}
          >
            <ArrowRight className="w-8 h-8" />
          </Button>
        </div>

        {/* Grab button */}
        <div className="flex flex-col items-center">
          <motion.button
            whileHover={isMachineActive && phase === "moving" ? { scale: 1.05 } : {}}
            whileTap={isMachineActive && phase === "moving" ? { scale: 0.95 } : {}}
            disabled={!isMachineActive || phase !== "moving"}
            onClick={handleDrop}
            className={`w-28 h-28 rounded-full flex items-center justify-center text-white font-bold text-2xl tracking-wider uppercase transition-all duration-200
              ${!isMachineActive || phase !== "moving" 
                ? "bg-gray-400 shadow-[0_8px_0_rgb(156,163,175)] cursor-not-allowed" 
                : "bg-primary shadow-[0_12px_0_hsl(var(--primary-foreground)/0.3)] hover:brightness-110 active:shadow-[0_2px_0_hsl(var(--primary-foreground)/0.3)] active:translate-y-2"}
            `}
          >
            <span className="drop-shadow-md">Grab!</span>
          </motion.button>
          <span className="mt-4 font-bold text-muted-foreground uppercase tracking-widest text-sm">
            Press Space
          </span>
        </div>
      </div>
    </div>
  );
}
