import { motion } from "framer-motion";
import { PLUSHIE_DEFS } from "@/hooks/useGameState";

export function TrophyShelf({ collection }: { collection: number[] }) {
  if (collection.length === 0) return null;

  return (
    <div className="fixed right-8 top-1/2 -translate-y-1/2 w-32 bg-white/80 backdrop-blur-md rounded-[2rem] border-4 border-white shadow-2xl p-4 flex flex-col gap-4 max-h-[80vh] overflow-y-auto no-scrollbar">
      <h3 className="text-center font-bold text-primary tracking-wider text-sm">
        PRIZES
      </h3>
      
      <div className="flex flex-col gap-4">
        {collection.map((id, index) => {
          const def = PLUSHIE_DEFS.find((d) => d.id === id);
          if (!def) return null;
          
          return (
            <motion.div 
              key={`${id}-${index}`}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              className="flex flex-col items-center gap-1"
            >
              <div className={`w-20 h-20 rounded-[30%] ${def.color} flex items-center justify-center p-2 shadow-sm border-2 border-white`}>
                <img 
                  src={`${import.meta.env.BASE_URL}${def.src}`}
                  alt={def.name}
                  className="w-full h-full object-contain plushie-blend mix-blend-multiply"
                />
              </div>
              <span className="text-xs font-bold text-muted-foreground">
                {def.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
