import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameState, PlushieInstance } from "@/hooks/useGameState";
import { Claw } from "@/components/Claw";
import { Plushie } from "@/components/Plushie";
import { Joystick } from "@/components/Joystick";
import { TrophyShelf } from "@/components/TrophyShelf";
import { Confetti } from "@/components/Confetti";
import { audio } from "@/lib/audio";
import { Coins, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Home() {
  const {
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
  } = useGameState();

  const [grabbedPlushie, setGrabbedPlushie] = useState<PlushieInstance | null>(null);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") moveClaw("left");
      if (e.code === "ArrowRight") moveClaw("right");
      if (e.code === "Space" && gamePhase === "moving") {
        e.preventDefault();
        dropClaw();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moveClaw, dropClaw, gamePhase]);

  const handleInsertCoin = () => {
    if (insertCoin()) {
      audio.playCoinInsert();
    }
  };

  const handleClawGrabComplete = () => {
    if (gamePhase !== "grabbing") return;

    // Easier catching: bigger grab range, pick the closest plushie
    const grabRange = 14; // ~14% width — generous

    const candidate = activePlushies
      .map((p) => ({ p, d: Math.abs(p.x - clawX) }))
      .filter(({ d }) => d <= grabRange)
      .sort((a, b) => a.d - b.d)[0]?.p;

    let actualGrabbed: PlushieInstance | null = null;

    if (candidate) {
      // High success rate when there's something nearby
      if (Math.random() < 0.88) {
        actualGrabbed = candidate;
      }
    }

    setGrabbedPlushie(actualGrabbed);
    setGamePhase("returning");
  };

  useEffect(() => {
    if (gamePhase !== "returning") return undefined;
    // Simulate return journey
    const timer = setTimeout(() => {
      if (grabbedPlushie) {
        audio.playWin();
        handleGrabResult(true, grabbedPlushie);
      } else {
        audio.playFail();
        handleGrabResult(false);
      }
      setGrabbedPlushie(null);
    }, 1500);
    return () => clearTimeout(timer);
  }, [gamePhase, grabbedPlushie, handleGrabResult]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/40 blur-xl animate-float"
            style={{
              width: Math.random() * 100 + 50 + "px",
              height: Math.random() * 100 + 50 + "px",
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%",
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 4 + 6}s`,
            }}
          />
        ))}
      </div>

      <Confetti active={gamePhase === "celebrating"} />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col items-center max-w-4xl w-full">
        
        {/* Header / Title */}
        <div className="mb-6 text-center relative">
          <h1 className="text-5xl md:text-7xl font-extrabold text-primary drop-shadow-[0_4px_0_hsl(var(--primary-foreground))] animate-pulse-glow tracking-wide">
            PURRFECT CATCH
          </h1>
          <div className="absolute -right-12 -top-4 text-accent rotate-12">
            <Sparkles className="w-12 h-12 animate-pulse" />
          </div>
        </div>

        {/* Machine & Side UI Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start w-full justify-center">
          
          {/* Left/Top Panel: Coins */}
          <div className="flex flex-col items-center gap-4 order-2 lg:order-1">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border-4 border-white shadow-xl w-48 flex flex-col items-center text-center">
              <div className="text-primary font-bold mb-2 uppercase tracking-widest text-sm">Your Coins</div>
              <div className="flex items-center gap-2 text-4xl font-extrabold text-gray-800">
                <Coins className="w-8 h-8 text-accent drop-shadow-sm" />
                <span>{coins}</span>
              </div>
              
              {coins === 0 && (
                <Button 
                  onClick={() => addCoins(5)}
                  className="mt-4 w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold shadow-[0_4px_0_hsl(var(--secondary-foreground)/0.2)] active:shadow-[0_0px_0_hsl(var(--secondary-foreground)/0.2)] active:translate-y-1"
                >
                  Get 5 Free Coins!
                </Button>
              )}
            </div>

          </div>

          {/* Center: The Machine */}
          <div className="order-1 lg:order-2 relative">
            <div className="cabinet-border rounded-t-3xl rounded-b-lg bg-white p-4 relative overflow-hidden w-[340px] h-[450px] sm:w-[400px] sm:h-[500px]">
              
              {/* Marquee Inner Top */}
              <div className="absolute top-0 inset-x-0 h-8 bg-black/10 overflow-hidden flex items-center">
                <div className="whitespace-nowrap animate-marquee flex gap-4 text-xs font-bold text-primary opacity-60 uppercase tracking-widest">
                  <span>Insert coin to play</span>
                  <span>•</span>
                  <span>Catch them all</span>
                  <span>•</span>
                  <span>Insert coin to play</span>
                  <span>•</span>
                  <span>Catch them all</span>
                </div>
              </div>

              {/* Glass Window */}
              <div className="cabinet-glass absolute top-12 left-4 right-4 bottom-24 rounded-xl border-4 border-white/50 overflow-hidden shadow-inner bg-gradient-to-b from-sky-50 to-pink-50">
                {/* Claw */}
                <Claw x={clawX} phase={gamePhase} onGrabComplete={handleClawGrabComplete} />

                {/* Plushies */}
                <div className="absolute inset-0 z-0">
                  {activePlushies.map((p) => (
                    <Plushie
                      key={p.instanceId}
                      instance={p}
                      isGrabbed={grabbedPlushie?.instanceId === p.instanceId}
                      phase={gamePhase}
                      clawX={clawX}
                    />
                  ))}
                </div>
                
                {/* Overlay: Insert Coin Prompt */}
                <AnimatePresence>
                  {!isMachineActive && gamePhase === "idle" && coins > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.2 }}
                      className="absolute inset-0 z-30 flex items-center justify-center bg-black/20 backdrop-blur-[2px]"
                    >
                      <button 
                        onClick={handleInsertCoin}
                        className="bg-accent text-accent-foreground font-extrabold text-2xl px-8 py-4 rounded-full shadow-[0_8px_0_hsl(20,80%,20%,0.2)] hover:scale-105 active:scale-95 active:shadow-[0_2px_0_hsl(20,80%,20%,0.2)] active:translate-y-2 transition-all animate-pulse-glow border-4 border-white"
                      >
                        INSERT COIN
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Overlay: Result Messages */}
                <AnimatePresence>
                  {gamePhase === "celebrating" && wonPlushie && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm"
                    >
                      <div className="text-4xl font-extrabold text-primary drop-shadow-md mb-4 text-center">
                        YOU WON<br/>{wonPlushie.name}!
                      </div>
                      <div className={`w-32 h-32 rounded-[30%] ${wonPlushie.color} p-4 shadow-xl border-4 border-white animate-bounce`}>
                        <img 
                          src={`${import.meta.env.BASE_URL}${wonPlushie.src}`} 
                          alt={wonPlushie.name}
                          className="w-full h-full object-contain plushie-blend mix-blend-multiply"
                        />
                      </div>
                      <Button 
                        onClick={resetPhase}
                        className="mt-6 font-bold text-lg px-8 rounded-full"
                        size="lg"
                      >
                        Play Again
                      </Button>
                    </motion.div>
                  )}
                  {gamePhase === "failed" && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm"
                    >
                      <div className="text-5xl font-extrabold text-white drop-shadow-lg mb-6 tracking-widest">
                        AWWW!
                      </div>
                      <div className="text-white text-lg font-medium bg-black/30 px-6 py-2 rounded-full mb-6 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        So close! Try again.
                      </div>
                      <Button 
                        onClick={resetPhase}
                        variant="secondary"
                        className="font-bold text-lg px-8 rounded-full shadow-[0_4px_0_hsl(var(--secondary-foreground)/0.2)]"
                        size="lg"
                      >
                        OK
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>

              {/* Prize Chute */}
              <div className="absolute bottom-4 left-4 right-4 h-16 bg-gray-200 rounded-xl border-4 border-gray-300 shadow-inner flex justify-between px-8">
                <div className="w-16 h-full bg-gray-300 rounded-b-xl shadow-inner opacity-50" />
                {/* Coin Slot */}
                <div 
                  className={`w-12 h-12 mt-2 rounded-full border-4 border-gray-300 flex items-center justify-center shadow-inner cursor-pointer transition-all ${isMachineActive ? 'bg-green-100' : 'bg-red-100 hover:bg-gray-100'}`}
                  onClick={() => !isMachineActive && handleInsertCoin()}
                >
                  <div className="w-2 h-6 bg-gray-400 rounded-full" />
                </div>
              </div>

            </div>

            {/* External Controls — joystick + grab */}
            <Joystick
              phase={gamePhase}
              isMachineActive={isMachineActive}
              onMove={moveClaw}
              onDrop={dropClaw}
            />

          </div>

          {/* Right Panel: Trophy shelf */}
          <div className="order-3 w-full lg:w-auto flex justify-center">
            <TrophyShelf collection={collection} />
          </div>

        </div>
      </div>
    </div>
  );
}
