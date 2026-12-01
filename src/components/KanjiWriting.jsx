import { useEffect, useRef, useState } from "react";
import { strokeColor, writingPoint } from "../services/kanji.js";
export function KanjiDiagram({ card, step = card.strokes.length, ghost = false, colored = true, animate = false, showStart = false }) {
  const active = card.strokes[Math.max(0, step - 1)];
  const start = active?.match(/^M\s*([\d.-]+)[,\s]+([\d.-]+)/);
  return <svg className="kanji-diagram" viewBox="0 0 109 109" role="img" aria-label={`${card.kanji} · ${step} of ${card.strokes.length} strokes`}><g className="kanji-grid-lines" stroke="currentColor" strokeWidth=".25" strokeDasharray="2 2"><path d="M54.5 0V109M0 54.5H109M0 0L109 109M109 0L0 109" /></g>{ghost && <g fill="none" stroke="currentColor" className="kanji-ghost" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{card.strokes.map((d, i) => <path d={d} key={i} />)}</g>}<g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{card.strokes.slice(0, step).map((d, i) => <path key={i} d={d} stroke={colored ? strokeColor(card, i) : "currentColor"} pathLength="1" className={animate && i === step - 1 ? "kanji-stroke-draw" : ""} />)}</g>{showStart && start && step > 0 && <circle cx={start[1]} cy={start[2]} r="2.1" fill="#b04963" stroke="white" strokeWidth=".6" />}</svg>;
}
export function KanjiWriting({ card }) {
  const [mode, setMode] = useState("trace"), [guide, setGuide] = useState(true), [step, setStep] = useState(card.strokes.length), [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(850), [lines, setLines] = useState([]);
  const board = useRef(), current = useRef(null);
  useEffect(() => {
    if (!playing) return;
    if (step >= card.strokes.length) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setStep((n) => Math.min(card.strokes.length, n + 1)), speed);
    return () => clearTimeout(id);
  }, [playing, step, speed, card.strokes.length]);
  function start() {
    setMode("order");
    if (step >= card.strokes.length) setStep(1);
    setPlaying(true);
  }
  function point(e) {
    return writingPoint(board.current.getBoundingClientRect(), e.clientX, e.clientY);
  }
  function down(e) {
    if (mode === "order" || current.current || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    board.current.setPointerCapture(e.pointerId);
    current.current = { id: e.pointerId, points: [point(e)] };
    setLines((old) => [...old, current.current.points]);
  }
  function moveInk(e) {
    if (current.current?.id !== e.pointerId) return;
    e.preventDefault();
    const points = [...current.current.points, point(e)];
    current.current.points = points;
    setLines((old) => [...old.slice(0, -1), points]);
  }
  function up(e) {
    if (current.current?.id === e.pointerId) current.current = null;
  }
  function choose(value) {
    setMode(value);
    setPlaying(false);
    setStep(card.strokes.length);
    setLines([]);
    setGuide(value !== "memory");
    current.current = null;
  }
  return <section className="kanji-writing"><div className="kanji-section-label">WRITE & REMEMBER · ලියා මතක තබාගන්න</div><div className="kanji-writing-tabs">{[["order", "Stroke order"], ["trace", "Trace the shape"], ["memory", "Write from memory"]].map(([id, title]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => choose(id)}>{title}</button>)}</div><div className="kanji-writing-board" data-mode={mode} ref={board} role="application" aria-label={card.kanji + " handwriting practice board"} onPointerDown={down} onPointerMove={moveInk} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
 {mode === "order" ? <KanjiDiagram card={card} step={step} ghost animate showStart /> : mode === "trace" || guide ? <KanjiDiagram card={card} step={mode === "trace" || mode === "memory" && guide ? card.strokes.length : 0} ghost colored={false} /> : <KanjiDiagram card={card} step={0} />}
 {mode !== "order" && <svg viewBox="0 0 109 109" className="kanji-ink" aria-hidden="true"><g fill="none" stroke="#3f70bb" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">{lines.map((points, i) => points.length === 1 ? <circle key={i} cx={points[0].x} cy={points[0].y} r="1.3" fill="#3f70bb" /> : <polyline key={i} points={points.map((p) => p.x + "," + p.y).join(" ")} />)}</g></svg>}
 </div><p className="kanji-writing-status" role="status">{mode === "order" ? `${step} / ${card.strokes.length} strokes · රතු තිත රේඛාව පටන් ගන්නා තැනයි.` : `${lines.length} pen strokes · ${mode === "trace" ? "මඟපෙන්වන හැඩය මත ලියන්න." : guide ? "සසඳන්න; පසුව answer එක වසා නැවත ලියන්න." : "මතකයෙන් ලියා Compare answer කරන්න."}`}</p>
 {mode === "order" ? <div className="kanji-player-controls"><button type="button" onClick={() => playing ? setPlaying(false) : start()}>{playing ? "Pause" : "Play stroke order"}</button><button type="button" disabled={step === card.strokes.length} onClick={() => {
    setPlaying(false);
    setStep((n) => n + 1);
  }}>Next stroke</button><button type="button" onClick={() => {
    setPlaying(false);
    setStep(0);
  }}>Reset strokes</button><label>Speed<select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}><option value={1300}>Slow</option><option value={850}>Normal</option><option value={450}>Fast</option></select></label></div> : <><div className="kanji-player-controls"><button type="button" disabled={!lines.length} onClick={() => setLines((old) => old.slice(0, -1))}>Undo stroke</button><button type="button" disabled={!lines.length} onClick={() => setLines([])}>Clear writing</button>{mode === "memory" && <button type="button" aria-pressed={guide} onClick={() => setGuide(!guide)}>{guide ? "Hide answer" : "Compare answer"}</button>}</div><p className="notice">ඇඟිල්ලෙන් හෝ mouse එකෙන් ලියන්න. මෙය පුහුණු පුවරුවක්; අත්අකුරු නිවැරදි බවට automatic ලකුණු දෙන්නේ නැහැ.</p></>}
 </section>;
}
