import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import { soundFX } from '../../utils/audio';

interface GameProps {
  soundEnabled: boolean;
}

// ============================================================
// 1. Whack-a-Star
// ============================================================
export function WhackAStarGame({ soundEnabled }: GameProps) {
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [isTrap, setIsTrap] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem('vc-whack-best') || 0);
    } catch {
      return 0;
    }
  });
  const [timeLeft, setTimeLeft] = useState(30);
  const [playing, setPlaying] = useState(false);

  const start = () => {
    setScore(0);
    setTimeLeft(30);
    setPlaying(true);
    setActiveSlot(Math.floor(Math.random() * 9));
    setIsTrap(false);
    soundFX.choice(soundEnabled);
  };

  useEffect(() => {
    if (!playing) return;
    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPlaying(false);
          setActiveSlot(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(countdown);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const pop = window.setInterval(() => {
      setActiveSlot(Math.floor(Math.random() * 9));
      setIsTrap(Math.random() < 0.22);
    }, 760);
    return () => window.clearInterval(pop);
  }, [playing]);

  const hit = (idx: number) => {
    if (!playing || idx !== activeSlot) return;
    setActiveSlot(null);
    if (isTrap) {
      soundFX.wrong(soundEnabled);
      setScore((s) => Math.max(0, s - 5));
    } else {
      soundFX.hintChecked(soundEnabled);
      setScore((s) => {
        const next = s + 10;
        if (next > best) {
          setBest(next);
          try {
            window.localStorage.setItem('vc-whack-best', String(next));
          } catch {
            // ignore
          }
        }
        return next;
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs text-[#D4A96A]">Action &amp; Reflex · Kids Favorite</p>
        <h2 className="font-display text-3xl font-semibold text-[#F5ECE6]">Whack-a-Star</h2>
        <p className="text-sm text-[#C8B9B2] leading-relaxed">
          Tap the glowing golden stars as fast as you can in 30 seconds! Skip the crimson hearts
          marked with a warning tone or lose 5 points.
        </p>
        <div className="grid grid-cols-3 gap-4 border-y border-[#F5ECE6]/10 py-4 font-mono tabular-nums">
          <div>
            <p className="text-2xl text-[#F5ECE6]">{score}</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Score</p>
          </div>
          <div>
            <p className="text-2xl text-[#D4A96A]">{best}</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Best</p>
          </div>
          <div>
            <p className="text-2xl text-[#9AD0B3]">{timeLeft}s</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Time</p>
          </div>
        </div>
        <button
          type="button"
          onClick={start}
          className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
        >
          {playing ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{playing ? 'Restart' : 'Start Game'}</span>
        </button>
      </div>

      <div className="lg:col-span-7 flex justify-center">
        <div className="grid grid-cols-3 gap-3 w-full max-w-[390px] aspect-square border border-[#F5ECE6]/15 bg-[#1A1519] p-3">
          {Array.from({ length: 9 }).map((_, idx) => {
            const active = playing && activeSlot === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => hit(idx)}
                aria-label={active ? (isTrap ? 'Skip trap' : 'Tap star') : 'Empty hole'}
                className={`flex items-center justify-center rounded-sm border transition-all duration-100 cursor-pointer ${
                  active && !isTrap
                    ? 'border-[#D4A96A] bg-[#D4A96A]/25 scale-[1.03]'
                    : active && isTrap
                    ? 'border-[#C83E5B] bg-[#C83E5B]/25'
                    : 'border-[#F5ECE6]/10 bg-[#120F12]'
                }`}
              >
                {active && !isTrap && (
                  <Star className="h-10 w-10 text-[#D4A96A] fill-[#D4A96A]" />
                )}
                {active && isTrap && (
                  <span className="font-mono text-2xl font-bold text-[#E68FA2]">X</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 2. Catch the Falling Stars
// ============================================================
interface FallingItem {
  id: number;
  lane: number; // 0..4
  row: number; // 0..5
  kind: 'star' | 'heart' | 'drop';
}

export function CatchStarsGame({ soundEnabled }: GameProps) {
  const [basketLane, setBasketLane] = useState(2);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [playing, setPlaying] = useState(false);

  const start = () => {
    setBasketLane(2);
    setItems([]);
    setScore(0);
    setLives(3);
    setPlaying(true);
    soundFX.choice(soundEnabled);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!playing) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') setBasketLane((l) => Math.max(0, l - 1));
      if (e.key === 'ArrowRight' || e.key === 'd') setBasketLane((l) => Math.min(4, l + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    let nextId = 1;
    const tick = window.setInterval(() => {
      setItems((prev) => {
        const moved = prev.map((it) => ({ ...it, row: it.row + 1 }));
        const kept: FallingItem[] = [];
        for (const it of moved) {
          if (it.row >= 5) {
            if (it.lane === basketLane) {
              if (it.kind === 'drop') {
                soundFX.wrong(soundEnabled);
                setLives((lv) => {
                  const n = lv - 1;
                  if (n <= 0) setPlaying(false);
                  return n;
                });
              } else {
                soundFX.hintChecked(soundEnabled);
                setScore((s) => s + (it.kind === 'heart' ? 15 : 10));
              }
            }
          } else {
            kept.push(it);
          }
        }
        if (Math.random() < 0.72) {
          const r = Math.random();
          kept.push({
            id: Date.now() + nextId++,
            lane: Math.floor(Math.random() * 5),
            row: 0,
            kind: r < 0.24 ? 'drop' : r < 0.5 ? 'heart' : 'star',
          });
        }
        return kept;
      });
    }, 420);
    return () => window.clearInterval(tick);
  }, [playing, basketLane, soundEnabled]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs text-[#D4A96A]">Action &amp; Reflex · Touch or Arrow Keys</p>
        <h2 className="font-display text-3xl font-semibold text-[#F5ECE6]">
          Catch the Falling Stars
        </h2>
        <p className="text-sm text-[#C8B9B2] leading-relaxed">
          Slide the basket left and right to catch Stars (+10) and Hearts (+15). Dodge the dark
          raindrops (X) to keep all 3 lives!
        </p>
        <div className="grid grid-cols-2 gap-4 border-y border-[#F5ECE6]/10 py-4 font-mono tabular-nums">
          <div>
            <p className="text-2xl text-[#F5ECE6]">{score}</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Score</p>
          </div>
          <div>
            <p className="text-2xl text-[#E68FA2]">{lives}/3</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Lives</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
          >
            {playing ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{playing ? 'Restart' : lives === 0 ? 'Play Again' : 'Start Game'}</span>
          </button>
        </div>
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            aria-label="Move Basket Left"
            onClick={() => setBasketLane((l) => Math.max(0, l - 1))}
            className="flex h-12 w-24 items-center justify-center rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Move Basket Right"
            onClick={() => setBasketLane((l) => Math.min(4, l + 1))}
            className="flex h-12 w-24 items-center justify-center rounded-sm border border-[#F5ECE6]/15 bg-[#1A1519] text-[#F5ECE6] hover:border-[#D4A96A] cursor-pointer"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="lg:col-span-7 flex justify-center">
        <div className="w-full max-w-[400px] border border-[#F5ECE6]/15 bg-[#15121B] p-3">
          <div className="grid grid-cols-5 grid-rows-6 gap-2 h-[340px]">
            {Array.from({ length: 30 }).map((_, idx) => {
              const row = Math.floor(idx / 5);
              const lane = idx % 5;
              const item = items.find((i) => i.row === row && i.lane === lane);
              const isBasket = row === 5 && lane === basketLane;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setBasketLane(lane)}
                  aria-label={`Lane ${lane + 1}`}
                  className={`flex items-center justify-center rounded-sm border transition-colors ${
                    isBasket
                      ? 'border-[#D4A96A] bg-[#D4A96A]/25'
                      : 'border-[#F5ECE6]/6 bg-[#1A1620]'
                  }`}
                >
                  {item?.kind === 'star' && <Star className="h-6 w-6 text-[#D4A96A] fill-[#D4A96A]" />}
                  {item?.kind === 'heart' && <Heart className="h-6 w-6 text-[#E68FA2] fill-[#E68FA2]" />}
                  {item?.kind === 'drop' && <span className="font-mono text-base font-bold text-[#8E9AAE]">X</span>}
                  {isBasket && !item && <span className="h-2.5 w-10 rounded-full bg-[#D4A96A]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 3. Bubble Pop Rush
// ============================================================
interface Bubble {
  id: number;
  x: number; // %
  y: number; // %
  color: string;
}

const BUBBLE_COLORS = ['#E68FA2', '#D4A96A', '#67D49A', '#7AB6E6'];

export function BubblePopGame({ soundEnabled }: GameProps) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [playing, setPlaying] = useState(false);

  const spawn = (): Bubble => ({
    id: Math.random(),
    x: 10 + Math.random() * 76,
    y: 12 + Math.random() * 72,
    color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
  });

  const start = () => {
    setScore(0);
    setTimeLeft(25);
    setPlaying(true);
    setBubbles([spawn(), spawn(), spawn(), spawn(), spawn()]);
    soundFX.choice(soundEnabled);
  };

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPlaying(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const s = window.setInterval(() => {
      setBubbles((prev) => (prev.length < 7 ? [...prev, spawn()] : prev));
    }, 680);
    return () => window.clearInterval(s);
  }, [playing]);

  const pop = (id: number) => {
    if (!playing) return;
    soundFX.hintChecked(soundEnabled);
    setBubbles((prev) => [...prev.filter((b) => b.id !== id), spawn()]);
    setScore((s) => s + 1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs text-[#D4A96A]">Quick Kids Tap Game · Colorful &amp; Fun</p>
        <h2 className="font-display text-3xl font-semibold text-[#F5ECE6]">Bubble Pop Rush</h2>
        <p className="text-sm text-[#C8B9B2] leading-relaxed">
          Pop as many glowing bubbles as possible before the 25-second clock reaches zero!
        </p>
        <div className="grid grid-cols-2 gap-4 border-y border-[#F5ECE6]/10 py-4 font-mono tabular-nums">
          <div>
            <p className="text-2xl text-[#F5ECE6]">{score}</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Popped</p>
          </div>
          <div>
            <p className="text-2xl text-[#9AD0B3]">{timeLeft}s</p>
            <p className="font-sans text-xs text-[#B7A6A0]">Time Left</p>
          </div>
        </div>
        <button
          type="button"
          onClick={start}
          className="inline-flex items-center gap-2 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
        >
          {playing ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{playing ? 'Restart' : timeLeft === 0 ? 'Play Again' : 'Start Popping'}</span>
        </button>
      </div>

      <div className="lg:col-span-7">
        <div className="relative h-[340px] w-full overflow-hidden border border-[#F5ECE6]/15 bg-[#16141D]">
          {bubbles.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => pop(b.id)}
              aria-label="Pop bubble"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                backgroundColor: `${b.color}38`,
                borderColor: b.color,
              }}
              className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 flex items-center justify-center transition-transform hover:scale-110 active:scale-90 cursor-pointer"
            >
              <Sparkles className="h-5 w-5" style={{ color: b.color }} />
            </button>
          ))}
          {!playing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#110E11]/75 text-center px-6">
              <p className="font-display text-3xl text-[#F5ECE6]">
                {timeLeft === 0 ? `You popped ${score} bubbles!` : 'Ready to Pop?'}
              </p>
              <button
                type="button"
                onClick={start}
                className="mt-4 rounded-sm bg-[#C83E5B] px-6 py-2.5 text-sm font-medium text-[#F5ECE6] hover:bg-[#D84E6B] cursor-pointer"
              >
                {timeLeft === 0 ? 'Play Again' : 'Start Game'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
