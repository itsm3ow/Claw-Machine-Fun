import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Sparkles } from "lucide-react";
import { PLUSHIE_DEFS } from "@/hooks/useGameState";

const PALETTES: Record<string, { body: string; outline: string }> = {
  "bg-sky-200": { body: "linear-gradient(160deg, #cfeafe 0%, #9ed4fb 60%, #6dbef6 100%)", outline: "#5aa9e0" },
  "bg-pink-200": { body: "linear-gradient(160deg, #ffe1ec 0%, #ffb3cd 60%, #ff85ad 100%)", outline: "#e07099" },
  "bg-rose-200": { body: "linear-gradient(160deg, #ffd9d9 0%, #ffabab 60%, #ff7a7a 100%)", outline: "#d96868" },
  "bg-indigo-200": { body: "linear-gradient(160deg, #d9d9ff 0%, #aeacff 60%, #8581ff 100%)", outline: "#6f6ad8" },
  "bg-emerald-200": { body: "linear-gradient(160deg, #d1f5e1 0%, #95e3bb 60%, #5fcf95 100%)", outline: "#46aa78" },
};

export function TrophyShelf({ collection }: { collection: number[] }) {
  // Group by plushie type
  const counts = collection.reduce<Record<number, number>>((acc, id) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  const total = collection.length;

  return (
    <div className="w-full lg:w-72 bg-gradient-to-b from-white via-pink-50 to-amber-50 border-4 border-white rounded-[2rem] shadow-[0_10px_0_hsl(330_85%_60%/0.18),_0_18px_30px_-6px_hsl(330_85%_60%/0.25)] overflow-hidden">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500 px-4 py-3 flex items-center justify-between">
        <div className="absolute inset-0 candy-stripe opacity-20 pointer-events-none" />
        <div className="flex items-center gap-2 text-white relative z-10">
          <Trophy className="w-5 h-5 drop-shadow" />
          <span className="font-extrabold uppercase tracking-widest text-sm drop-shadow">My Plushies</span>
        </div>
        <div className="relative z-10 flex items-center gap-1 bg-white/30 backdrop-blur rounded-full px-2.5 py-0.5 border border-white/50">
          <Sparkles className="w-3.5 h-3.5 text-white" />
          <span className="text-white font-extrabold text-sm">{total}</span>
        </div>
      </div>

      <div className="p-4">
        {total === 0 ? (
          <div className="text-center py-6">
            <div className="text-5xl mb-2 opacity-40 select-none">{"\u2728"}</div>
            <p className="font-bold text-rose-500/80 text-sm leading-snug">
              Your shelf is empty!
            </p>
            <p className="text-xs text-rose-400/80 mt-1">
              Catch a kitty to fill it up.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <AnimatePresence>
              {PLUSHIE_DEFS.map((def) => {
                const c = counts[def.id] || 0;
                if (c === 0) return null;
                const p = PALETTES[def.color];
                return (
                  <motion.div
                    key={def.id}
                    layout
                    initial={{ scale: 0, rotate: -25, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="relative flex flex-col items-center gap-1 bg-white/80 rounded-2xl p-2 border-2 border-white shadow-md"
                  >
                    {c > 1 && (
                      <span className="absolute -top-2 -right-2 bg-amber-400 text-amber-900 text-[10px] font-extrabold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow z-10">
                        x{c}
                      </span>
                    )}
                    <div
                      className="relative w-16 h-16"
                    >
                      {/* Ears */}
                      <div className="absolute" style={{ top: "-12%", left: "6%", width: "28%", height: "34%", background: p.body, borderRadius: "60% 8% 60% 60%", transform: "rotate(-22deg)", border: `1.5px solid ${p.outline}` }} />
                      <div className="absolute" style={{ top: "-12%", right: "6%", width: "28%", height: "34%", background: p.body, borderRadius: "8% 60% 60% 60%", transform: "rotate(22deg)", border: `1.5px solid ${p.outline}` }} />
                      <div className="absolute inset-0 rounded-[40%]" style={{ background: p.body, border: `2px solid ${p.outline}` }}>
                        <img
                          src={`${import.meta.env.BASE_URL}${def.src}`}
                          alt={def.name}
                          className="w-full h-full object-contain p-[12%] mix-blend-multiply"
                        />
                      </div>
                    </div>
                    <span className="text-[11px] font-extrabold text-rose-700/80 uppercase tracking-wider">
                      {def.name}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
