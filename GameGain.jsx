import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#0a0a0f",
  surface: "#13131a",
  card: "#1a1a24",
  border: "#2a2a3a",
  accent: "#7c3aed",
  accentHover: "#6d28d9",
  gold: "#f59e0b",
  green: "#10b981",
  red: "#ef4444",
  text: "#f1f0ff",
  muted: "#6b7280",
  neon: "#a78bfa",
};

const GAMES = [
  { id: "snake", name: "Snake", emoji: "🐍", desc: "Mange, grandis, survive", color: "#10b981" },
  { id: "reflex", name: "Reflex", emoji: "⚡", desc: "Clique le plus vite", color: "#f59e0b" },
  { id: "memory", name: "Memory", emoji: "🧠", desc: "Retrouve les paires", color: "#7c3aed" },
];

function AdBanner({ onDone, seconds = 8 }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) { onDone(); return; }
    const t = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, onDone]);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.92)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 16, padding: "2rem", maxWidth: 480, width: "90%", textAlign: "center" }}>
        <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: 2, marginBottom: 16, textTransform: "uppercase" }}>Publicité</div>
        <div style={{ background: "#111827", borderRadius: 8, height: 200, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, border: `1px dashed ${COLORS.border}` }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📦</div>
            <div style={{ color: COLORS.muted, fontSize: 14 }}>Votre pub Google AdSense ici</div>
            <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 4 }}>728×90 ou 300×250</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ color: COLORS.muted, fontSize: 13 }}>Fermeture dans...</span>
          <div style={{ background: left > 3 ? COLORS.accent : COLORS.green, color: "#fff", borderRadius: 20, padding: "6px 18px", fontWeight: 700, fontSize: 18, transition: "background 0.3s" }}>
            {left > 0 ? left : "✓"}
          </div>
        </div>
      </div>
    </div>
  );
}

function SnakeGame({ onScore }) {
  const canvasRef = useRef(null);
  const gameRef = useRef({ snake: [{x:10,y:10}], dir: {x:1,y:0}, food: {x:15,y:15}, score: 0, running: true, interval: null });
  const [score, setScore] = useState(0);
  const [dead, setDead] = useState(false);
  const SIZE = 20, COLS = 20, ROWS = 20;

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0a0f0a"; ctx.fillRect(0,0,canvas.width,canvas.height);
    const g = gameRef.current;
    ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.arc(g.food.x*SIZE+10,g.food.y*SIZE+10,8,0,Math.PI*2); ctx.fill();
    g.snake.forEach((s,i) => {
      ctx.fillStyle = i===0 ? "#10b981" : `hsl(${140+i*2},70%,${40+i}%)`;
      ctx.beginPath(); ctx.roundRect(s.x*SIZE+1,s.y*SIZE+1,SIZE-2,SIZE-2,4); ctx.fill();
    });
  }, []);

  const step = useCallback(() => {
    const g = gameRef.current; if (!g.running) return;
    const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
    if (head.x<0||head.x>=COLS||head.y<0||head.y>=ROWS||g.snake.some(s=>s.x===head.x&&s.y===head.y)) {
      g.running = false; clearInterval(g.interval); setDead(true); onScore(g.score); return;
    }
    g.snake.unshift(head);
    if (head.x===g.food.x&&head.y===g.food.y) {
      g.score++; setScore(g.score);
      g.food = { x: Math.floor(Math.random()*COLS), y: Math.floor(Math.random()*ROWS) };
    } else g.snake.pop();
    draw();
  }, [draw, onScore]);

  useEffect(() => {
    const g = gameRef.current;
    g.interval = setInterval(step, 120);
    draw();
    const handler = (e) => {
      const map = {ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0}};
      if (map[e.key]) { e.preventDefault(); const d=map[e.key]; if(d.x!==-g.dir.x||d.y!==-g.dir.y) g.dir=d; }
    };
    window.addEventListener("keydown", handler);
    return () => { clearInterval(g.interval); window.removeEventListener("keydown", handler); };
  }, [step, draw]);

  const dirs = [{label:"↑",d:{x:0,y:-1}},{label:"←",d:{x:-1,y:0}},{label:"↓",d:{x:0,y:1}},{label:"→",d:{x:1,y:0}}];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.gold }}>Score: {score}</div>
      <canvas ref={canvasRef} width={400} height={400} style={{ borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,48px)", gap: 6 }}>
        {[null,dirs[0],null,dirs[1],dirs[2],dirs[3],null,null,null].map((d,i) => (
          <button key={i} onClick={() => { if(d) { const g=gameRef.current; if(d.d.x!==-g.dir.x||d.d.y!==-g.dir.y) g.dir=d.d; }}}
            style={{ height:48, borderRadius:8, border:`1px solid ${COLORS.border}`, background: d?COLORS.card:"transparent", color:COLORS.text, fontSize:20, cursor:d?"pointer":"default" }}>
            {d?.label}
          </button>
        ))}
      </div>
      {dead && <div style={{ color: COLORS.red, fontWeight: 700, fontSize: 18 }}>Game Over! Score: {score}</div>}
    </div>
  );
}

function ReflexGame({ onScore }) {
  const [phase, setPhase] = useState("wait");
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("Prêt ?");
  const [best, setBest] = useState(0);
  const timerRef = useRef(null);
  const startRef = useRef(0);
  const rounds = useRef(0);

  const next = useCallback(() => {
    setPhase("wait"); setMsg("Attends...");
    const delay = 1500 + Math.random() * 2000;
    timerRef.current = setTimeout(() => { setPhase("go"); setMsg("CLIQUE !"); startRef.current = Date.now(); }, delay);
  }, []);

  useEffect(() => { next(); return () => clearTimeout(timerRef.current); }, [next]);

  const click = () => {
    if (phase === "wait") { clearTimeout(timerRef.current); setMsg("Trop tôt ! 😅"); setPhase("fail"); setTimeout(next, 1200); return; }
    if (phase === "go") {
      const rt = Date.now() - startRef.current;
      const pts = Math.max(0, Math.round(1000 - rt));
      const newScore = score + pts;
      setScore(newScore); setBest(b => Math.max(b, rt));
      rounds.current++;
      setMsg(`${rt}ms ! +${pts} pts`); setPhase("done");
      if (rounds.current >= 5) { setTimeout(() => onScore(newScore), 800); return; }
      setTimeout(next, 1000);
    }
  };

  const colors = { wait: COLORS.accent, go: COLORS.green, done: COLORS.gold, fail: COLORS.red };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ textAlign: "center" }}><div style={{ color: COLORS.muted, fontSize: 12 }}>SCORE</div><div style={{ color: COLORS.gold, fontSize: 28, fontWeight: 700 }}>{score}</div></div>
        <div style={{ textAlign: "center" }}><div style={{ color: COLORS.muted, fontSize: 12 }}>ROUNDS</div><div style={{ color: COLORS.neon, fontSize: 28, fontWeight: 700 }}>{rounds.current}/5</div></div>
      </div>
      <button onClick={click} style={{ width: 280, height: 280, borderRadius: "50%", border: "none", background: colors[phase] || COLORS.accent, cursor: "pointer", fontSize: 28, fontWeight: 800, color: "#fff", transition: "all 0.15s", transform: phase === "go" ? "scale(1.05)" : "scale(1)" }}>
        {msg}
      </button>
      <div style={{ color: COLORS.muted, fontSize: 13 }}>Clique quand c'est VERT · 5 rounds</div>
    </div>
  );
}

function MemoryGame({ onScore }) {
  const emojis = ["🎮","🏆","⚡","🔥","💎","🎯","🚀","🌟"];
  const [cards, setCards] = useState(() => [...emojis,...emojis].sort(()=>Math.random()-0.5).map((e,i)=>({id:i,emoji:e,flipped:false,matched:false})));
  const [selected, setSelected] = useState([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const flip = (id) => {
    if (selected.length === 2 || cards[id].flipped || cards[id].matched) return;
    const newCards = cards.map(c => c.id===id ? {...c, flipped:true} : c);
    const newSel = [...selected, id];
    setCards(newCards); setSelected(newSel);
    if (newSel.length === 2) {
      setMoves(m => m+1);
      const [a,b] = newSel;
      if (newCards[a].emoji === newCards[b].emoji) {
        setTimeout(() => {
          const matched = newCards.map(c => newSel.includes(c.id) ? {...c, matched:true} : c);
          setCards(matched); setSelected([]);
          const pts = score + Math.max(10, 50 - moves * 2);
          setScore(pts);
          if (matched.every(c=>c.matched)) { setDone(true); onScore(pts); }
        }, 400);
      } else {
        setTimeout(() => { setCards(newCards.map(c => newSel.includes(c.id) ? {...c, flipped:false} : c)); setSelected([]); }, 800);
      }
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ display: "flex", gap: 32 }}>
        <div style={{ textAlign: "center" }}><div style={{ color: COLORS.muted, fontSize: 12 }}>SCORE</div><div style={{ color: COLORS.gold, fontSize: 24, fontWeight: 700 }}>{score}</div></div>
        <div style={{ textAlign: "center" }}><div style={{ color: COLORS.muted, fontSize: 12 }}>MOUVEMENTS</div><div style={{ color: COLORS.neon, fontSize: 24, fontWeight: 700 }}>{moves}</div></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 80px)", gap: 10 }}>
        {cards.map(c => (
          <button key={c.id} onClick={() => flip(c.id)} style={{ width: 80, height: 80, borderRadius: 10, border: `2px solid ${c.matched ? COLORS.green : c.flipped ? COLORS.accent : COLORS.border}`, background: c.flipped||c.matched ? COLORS.card : COLORS.surface, fontSize: 28, cursor: "pointer", transition: "all 0.2s", opacity: c.matched ? 0.5 : 1 }}>
            {c.flipped || c.matched ? c.emoji : "❓"}
          </button>
        ))}
      </div>
      {done && <div style={{ color: COLORS.green, fontWeight: 700, fontSize: 18 }}>Parfait ! Score: {score} 🎉</div>}
    </div>
  );
}

export default function GameGain() {
  const [screen, setScreen] = useState("home");
  const [activeGame, setActiveGame] = useState(null);
  const [showAd, setShowAd] = useState(false);
  const [pendingGame, setPendingGame] = useState(null);
  const [streak, setStreak] = useState(3);
  const [totalPoints, setTotalPoints] = useState(1240);
  const [leaderboard] = useState([
    { name: "SnakeKing_69", pts: 8420, avatar: "🐍" },
    { name: "RefleXPro", pts: 7350, avatar: "⚡" },
    { name: "M3moRyMast3r", pts: 6890, avatar: "🧠" },
    { name: "Toi", pts: 1240, avatar: "🎮", isMe: true },
    { name: "GameBoy2026", pts: 980, avatar: "🕹️" },
  ]);
  const [notification, setNotification] = useState(null);
  const [dailyDone, setDailyDone] = useState(false);

  const notify = (msg, color = COLORS.green) => {
    setNotification({ msg, color });
    setTimeout(() => setNotification(null), 2500);
  };

  const launchGame = (game) => {
    setPendingGame(game);
    setShowAd(true);
  };

  const onAdDone = () => {
    setShowAd(false);
    setActiveGame(pendingGame);
    setScreen("game");
  };

  const onGameScore = (pts) => {
    setTotalPoints(p => p + pts);
    notify(`+${pts} points gagnés ! 🏆`);
    if (!dailyDone) { setStreak(s => s + 1); setDailyDone(true); notify("🔥 Streak +1 ! Défi quotidien complété !"); }
    setTimeout(() => { setScreen("home"); setActiveGame(null); }, 1500);
  };

  const streakDays = Array.from({ length: 7 }, (_, i) => i < streak);

  return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, color: COLORS.text, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {showAd && <AdBanner onDone={onAdDone} />}

      {notification && (
        <div style={{ position: "fixed", top: 20, right: 20, background: notification.color, color: "#fff", padding: "12px 20px", borderRadius: 10, fontWeight: 700, zIndex: 200, animation: "slideIn 0.3s ease" }}>
          {notification.msg}
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(40px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.6; } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 8px ${COLORS.accent}40; } 50% { box-shadow: 0 0 20px ${COLORS.accent}80; } }
        button:hover { opacity: 0.9; transform: translateY(-1px); }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 16px" }}>
        {/* HEADER */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0 16px", borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 28 }}>🎮</span>
            <span style={{ fontSize: 22, fontWeight: 800, background: `linear-gradient(135deg, ${COLORS.neon}, ${COLORS.gold})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>GameGain</span>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: "6px 14px", fontSize: 14, display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ color: COLORS.gold }}>🏆</span>
              <span style={{ fontWeight: 700 }}>{totalPoints.toLocaleString()}</span>
            </div>
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 20, padding: "6px 14px", fontSize: 14, display: "flex", gap: 6, alignItems: "center" }}>
              <span>🔥</span>
              <span style={{ fontWeight: 700 }}>{streak} jours</span>
            </div>
          </div>
        </div>

        {screen === "home" && (
          <div style={{ paddingTop: 24, display: "flex", flexDirection: "column", gap: 24 }}>
            {/* STREAK */}
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>🔥 Streak quotidien</span>
                <span style={{ color: COLORS.gold, fontSize: 13, fontWeight: 600 }}>{streak}/7 jours</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {streakDays.map((done, i) => (
                  <div key={i} style={{ flex: 1, height: 36, borderRadius: 8, background: done ? COLORS.gold : COLORS.surface, border: `1px solid ${done ? COLORS.gold : COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, transition: "all 0.3s" }}>
                    {done ? "🔥" : "○"}
                  </div>
                ))}
              </div>
            </div>

            {/* DAILY CHALLENGE */}
            <div style={{ background: `linear-gradient(135deg, ${COLORS.accent}22, ${COLORS.card})`, border: `1px solid ${COLORS.accent}44`, borderRadius: 14, padding: "16px 20px", animation: "glow 2s infinite" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 12, color: COLORS.neon, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>⚡ Défi du jour</div>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>Score 50+ au Snake</div>
                  <div style={{ color: COLORS.muted, fontSize: 13, marginTop: 2 }}>Récompense : +500 pts bonus</div>
                </div>
                <button onClick={() => launchGame(GAMES[0])} style={{ background: dailyDone ? COLORS.muted : COLORS.accent, border: "none", color: "#fff", padding: "10px 20px", borderRadius: 10, fontWeight: 700, cursor: dailyDone ? "not-allowed" : "pointer", fontSize: 14 }}>
                  {dailyDone ? "✓ Fait" : "Jouer →"}
                </button>
              </div>
            </div>

            {/* GAMES GRID */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 14 }}>🕹️ Jeux</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                {GAMES.map(g => (
                  <div key={g.id} onClick={() => launchGame(g)} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "20px", cursor: "pointer", transition: "all 0.2s", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: -20, right: -20, fontSize: 80, opacity: 0.05 }}>{g.emoji}</div>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>{g.emoji}</div>
                    <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{g.name}</div>
                    <div style={{ color: COLORS.muted, fontSize: 13, marginBottom: 16 }}>{g.desc}</div>
                    <button style={{ background: g.color + "22", border: `1px solid ${g.color}44`, color: g.color, padding: "8px 16px", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 13, width: "100%" }}>
                      Jouer · Pub 8s
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* LEADERBOARD */}
            <div style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: "16px 20px", marginBottom: 24 }}>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 16 }}>🏆 Classement mondial</div>
              {leaderboard.map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < leaderboard.length-1 ? `1px solid ${COLORS.border}` : "none", background: p.isMe ? COLORS.accent + "11" : "transparent", borderRadius: p.isMe ? 8 : 0, paddingLeft: p.isMe ? 8 : 0 }}>
                  <span style={{ color: i===0 ? COLORS.gold : i===1?"#9ca3af":i===2?"#cd7c4e":COLORS.muted, fontWeight: 700, fontSize: 15, width: 24, textAlign: "center" }}>
                    {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                  </span>
                  <span style={{ fontSize: 22 }}>{p.avatar}</span>
                  <span style={{ flex: 1, fontWeight: p.isMe ? 700 : 400, color: p.isMe ? COLORS.neon : COLORS.text }}>{p.name} {p.isMe && "← toi"}</span>
                  <span style={{ color: COLORS.gold, fontWeight: 700 }}>{p.pts.toLocaleString()} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {screen === "game" && activeGame && (
          <div style={{ paddingTop: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <button onClick={() => { setScreen("home"); setActiveGame(null); }} style={{ background: COLORS.card, border: `1px solid ${COLORS.border}`, color: COLORS.text, padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>
                ← Retour
              </button>
              <span style={{ fontSize: 20 }}>{activeGame.emoji}</span>
              <span style={{ fontWeight: 700, fontSize: 20 }}>{activeGame.name}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              {activeGame.id === "snake" && <SnakeGame onScore={onGameScore} />}
              {activeGame.id === "reflex" && <ReflexGame onScore={onGameScore} />}
              {activeGame.id === "memory" && <MemoryGame onScore={onGameScore} />}
            </div>

            {/* mini ad banner */}
            <div style={{ background: COLORS.card, border: `1px dashed ${COLORS.border}`, borderRadius: 10, padding: "12px", textAlign: "center", color: COLORS.muted, fontSize: 13, marginTop: 24, marginBottom: 16 }}>
              📣 Bannière AdSense 728×90 — insère ton code ici
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
