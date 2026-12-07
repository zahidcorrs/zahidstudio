/* Real media (video / image) or an animated CSS placeholder. */
export function Placeholder({ p, motif = p.motif }) {
  const [a, b, c] = p.colors || ["#eee", "#111", "#888"];
  const word = p.word || "MOTION";
  let inner = null;
  switch (motif) {
    case "orbit":
      inner = (<><i className="ring r1" /><i className="ring r2" /><i className="ring r3" /><i className="core" /></>);
      break;
    case "bars":
      inner = <div className="bars">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>;
      break;
    case "type":
      inner = <div className="marq">{[0, 1, 2, 3].map(i => <span key={i}>{word}</span>)}</div>;
      break;
    case "blob":
      inner = (<><i className="bl b1" /><i className="bl b2" /><i className="bl b3" /></>);
      break;
    case "grid":
      inner = <div className="dots">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>;
      break;
    case "sun":
      inner = (<><i className="rays" /><b className="word">{word}</b></>);
      break;
    case "frame":
      inner = (<>{[1, 2, 3, 4].map(i => <i key={i} className="fr" style={{ "--i": i }} />)}<i className="play" /></>);
      break;
    default:
  }
  return <div className={`ph m-${motif}`} style={{ "--a": a, "--b": b, "--c": c }}>{inner}</div>;
}

export default function Media({ p, controls = false }) {
  if (p.video)
    return <video src={p.video} poster={p.image || undefined} muted autoPlay loop playsInline preload="metadata" controls={controls} />;
  if (p.image) return <img src={p.image} alt="" loading="lazy" decoding="async" />;
  return <Placeholder p={p} />;
}
