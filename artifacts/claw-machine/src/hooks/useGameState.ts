import { useState, useEffect, useCallback, useRef } from "react";

export type PlushieDef = {
  id: number;
  name: string;
  src: string;
  color: string;
};

export const PLUSHIE_DEFS: PlushieDef[] = [
  { id: 1, name: "Splashy", src: "plushies/plushie-1.jpg", color: "bg-sky-200" },
  { id: 2, name: "Grinny", src: "plushies/plushie-2.jpg", color: "bg-pink-200" },
  { id: 3, name: "Grumpy", src: "plushies/plushie-3.jpg", color: "bg-rose-200" },
  { id: 4, name: "Sniffles", src: "plushies/plushie-4.jpg", color: "bg-indigo-200" },
  { id: 5, name: "Wink", src: "plushies/plushie-5.jpg", color: "bg-emerald-200" },
];

export type PlushieInstance = {
  instanceId: string;
  defId: number;
  x: number; // 0 to 100 percentage
  y: number; // 0 to 100 percentage, where 100 is bottom
  rotation: number;
};

export type GamePhase = "idle" | "moving" | "grabbing" | "returning" | "celebrating" | "failed";

const generatePlushies = (): PlushieInstance[] => {
  const instances: PlushieInstance[] = [];
  for (let i = 0; i < 12; i++) {
    const def = PLUSHIE_DEFS[Math.floor(Math.random() * PLUSHIE_DEFS.length)];
    instances.push({
      instanceId: `p-${Date.now()}-${i}`,
      defId: def.id,
      x: 10 + Math.random() * 80, // 10% to 90%
      y: 75 + Math.random() * 20, // 75% to 95% (bottom pile)
      rotation: (Math.random() - 0.5) * 60, // -30 to 30 deg
    });
  }
  return instances;
};

export function useGameState() {
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem("claw_coins");
    return saved !== null ? parseInt(saved, 10) : 5;
  });

  const [collection, setCollection] = useState<number[]>(() => {
    const saved = localStorage.getItem("claw_collection");
    return saved ? JSON.parse(saved) : [];
  });

  const [activePlushies, setActivePlushies] = useState<PlushieInstance[]>(generatePlushies());
  const [isMachineActive, setIsMachineActive] = useState(false);
  const [gamePhase, setGamePhase] = useState<GamePhase>("idle");
  const [clawX, setClawX] = useState(50); // 0 to 100
  const [wonPlushie, setWonPlushie] = useState<PlushieDef | null>(null);

  useEffect(() => {
    localStorage.setItem("claw_coins", coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem("claw_collection", JSON.stringify(collection));
  }, [collection]);

  const insertCoin = useCallback(() => {
    if (coins > 0 && !isMachineActive && gamePhase === "idle") {
      setCoins((c) => c - 1);
      setIsMachineActive(true);
      setGamePhase("moving");
      setClawX(50);
      setWonPlushie(null);
      return true;
    }
    return false;
  }, [coins, isMachineActive, gamePhase]);

  const addCoins = useCallback((amount: number) => {
    setCoins((c) => c + amount);
  }, []);

  const moveClaw = useCallback((dir: "left" | "right") => {
    if (gamePhase !== "moving") return;
    setClawX((prev) => {
      const step = 5;
      const next = dir === "left" ? prev - step : prev + step;
      return Math.max(5, Math.min(95, next));
    });
  }, [gamePhase]);

  const dropClaw = useCallback(() => {
    if (gamePhase !== "moving") return;
    setGamePhase("grabbing");
  }, [gamePhase]);

  const handleGrabResult = useCallback((success: boolean, grabbedInstance?: PlushieInstance) => {
    if (success && grabbedInstance) {
      setActivePlushies((prev) => prev.filter((p) => p.instanceId !== grabbedInstance.instanceId));
      const def = PLUSHIE_DEFS.find((d) => d.id === grabbedInstance.defId);
      if (def) {
        setWonPlushie(def);
        setCollection((prev) => [...prev, def.id]);
      }
      setGamePhase("celebrating");
    } else {
      setGamePhase("failed");
    }
    setIsMachineActive(false);
  }, []);

  const resetPhase = useCallback(() => {
    setGamePhase("idle");
    setWonPlushie(null);
    setClawX(50);
    if (activePlushies.length === 0) {
      setActivePlushies(generatePlushies());
    }
  }, [activePlushies.length]);

  return {
    coins,
    collection,
    activePlushies,
    isMachineActive,
    gamePhase,
    clawX,
    wonPlushie,
    insertCoin,
    addCoins,
    moveClaw,
    dropClaw,
    handleGrabResult,
    resetPhase,
    setGamePhase,
  };
}
