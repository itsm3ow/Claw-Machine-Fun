import { motion } from "framer-motion";
import { GamePhase } from "@/hooks/useGameState";

interface ClawProps {
  x: number;
  phase: GamePhase;
  onGrabComplete: () => void;
}

export function Claw({ x, phase, onGrabComplete }: ClawProps) {
  // phase: idle, moving, grabbing, returning, celebrating, failed

  return (
    <motion.div
      className="absolute top-0 bottom-1/4 w-24 -ml-12 z-20 pointer-events-none"
      animate={{ left: `${x}%` }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
    >
      {/* Cable */}
      <motion.div 
        className="absolute top-0 left-1/2 -ml-0.5 w-1 bg-gray-400/80 shadow-sm"
        animate={{
          height: (phase === "grabbing" || phase === "returning") ? "70%" : "15%"
        }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        onAnimationComplete={() => {
          if (phase === "grabbing") {
            setTimeout(onGrabComplete, 500); // simulate grab dwell
          }
        }}
      />
      
      {/* Claw Body */}
      <motion.div
        className="absolute left-1/2 -ml-6 w-12 h-16 flex flex-col items-center"
        animate={{
          top: (phase === "grabbing" || phase === "returning") ? "70%" : "15%"
        }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      >
        <div className="w-8 h-8 rounded-full bg-primary border-4 border-white shadow-lg relative z-10" />
        
        {/* Prongs */}
        <div className="flex justify-between w-full mt-[-8px]">
          <motion.div 
            className="w-4 h-12 border-l-4 border-b-4 border-gray-300 rounded-bl-xl origin-top-right"
            animate={{ rotate: (phase === "grabbing" || phase === "idle" || phase === "moving") ? 30 : 0 }}
          />
          <motion.div 
            className="w-4 h-12 border-r-4 border-b-4 border-gray-300 rounded-br-xl origin-top-left"
            animate={{ rotate: (phase === "grabbing" || phase === "idle" || phase === "moving") ? -30 : 0 }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
