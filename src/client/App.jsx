import { useState, useRef, useEffect, useCallback } from "react";

const API = "/api";
const BASE = window.location.origin;
const HOST = window.location.host;

function ownerToken() {
  const KEY = "skinnk-owner";
  let token = localStorage.getItem(KEY);
  if (!token || !/^[A-Za-z0-9_-]{32,128}$/.test(token)) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(KEY, token);
  }
  return token;
}

const OWNER = ownerToken();

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", "x-skinnk-owner": OWNER, ...options.headers },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "something went wrong on the server side.");
  return data;
}

const Icon = {
  copy: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  check: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  open: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>,
  trash: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>,
  search: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
  list: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>,
  grid: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  sun: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>,
  moon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>,
  github: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z"/></svg>,
  arrow: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>,
};

function Logo() {
  return (
    <svg className="logo" width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <g stroke="var(--bg)" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path className="logo-line" pathLength="1" d="M10 16h12" />
        <path className="logo-l" pathLength="1" d="M13 11l-5 5 5 5" />
        <path className="logo-r" pathLength="1" d="M19 11l5 5-5 5" />
      </g>
    </svg>
  );
}

const STRANDS = [
  { ph: 0, k: 1, o: 0.85, w: 1.4 },
  { ph: 2.1, k: 0.8, o: 0.4, w: 1.1 },
  { ph: 4.2, k: 0.6, o: 0.22, w: 1 },
  { ph: 5.6, k: 0.45, o: 0.12, w: 1 },
];

function Strands({ energy, squeezing, burst }) {
  const svgRef = useRef(null);
  const paths = useRef([]);
  const s = useRef({ amp: 0.3, energy: 0.3, sq: 0, sqT: 0, mx: -1e5, my: -1e5, w: 1200, h: 320 });

  useEffect(() => { s.current.energy = energy; }, [energy]);
  useEffect(() => { s.current.sqT = squeezing ? 1 : 0; }, [squeezing]);

  useEffect(() => {
    const st = s.current;
    const svg = svgRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = 96;
    let raf;
    let visible = true;
    const t0 = performance.now();

    const draw = (t) => {
      const { w, h } = st;
      const cx = w / 2;
      const cy = h / 2;
      STRANDS.forEach((L, li) => {
        let d = "";
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const bx = -40 + u * (w + 80);
          const x = cx + (bx - cx) * (1 - 0.94 * st.sq);
          const env = 0.3 + 0.7 * Math.sin(Math.PI * u);
          let y = Math.sin(u * 9 + t * 0.9 * L.k + L.ph) * 0.55 + Math.sin(u * 4.3 - t * 0.6 + L.ph * 1.7) * 0.45;
          y *= h * 0.34 * st.amp * L.k * env * (1 - st.sq);
          const dx = x - st.mx;
          const dy = cy + y - st.my;
          const g = Math.exp(-(dx * dx) / 24000) * Math.exp(-(dy * dy) / 40000);
          y += (dy >= 0 ? 1 : -1) * g * 52 * (1 - st.sq);
          d += `${i ? "L" : "M"}${x.toFixed(1)},${(cy + y).toFixed(1)}`;
        }
        paths.current[li]?.setAttribute("d", d);
      });
    };

    const frame = (now) => {
      if (visible) {
        st.amp += (st.energy - st.amp) * 0.035;
        st.sq += (st.sqT - st.sq) * (st.sqT ? 0.12 : 0.05);
        draw((now - t0) / 1000);
      }
      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => {
      const r = svg.getBoundingClientRect();
      st.w = r.width;
      st.h = r.height;
      svg.setAttribute("viewBox", `0 0 ${st.w} ${st.h}`);
      if (reduce) draw(0);
    });
    ro.observe(svg);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(svg);
    const onMove = (e) => {
      const r = svg.getBoundingClientRect();
      st.mx = e.clientX - r.left;
      st.my = e.clientY - r.top;
    };
    const onLeave = () => { st.mx = st.my = -1e5; };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div className="strands" aria-hidden="true">
      <svg ref={svgRef} preserveAspectRatio="none">
        {STRANDS.map((L, i) => (
          <path key={i} ref={(el) => (paths.current[i] = el)} fill="none" stroke="var(--ink)" strokeOpacity={L.o} strokeWidth={L.w} strokeLinecap="round" />
        ))}
      </svg>
      </div>
      {burst > 0 && (
        <div className="sparks" key={burst}>
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} style={{ "--a": `${(i / 22) * 360 + (i % 3) * 7}deg`, "--r": `${90 + ((i * 37) % 120)}px`, "--d": `${(i % 5) * 30}ms` }} />
          ))}
          <b />
        </div>
      )}
    </>
  );
}

function useCountUp(value) {
  const target = Number(value) || 0;
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const a = from.current;
    if (a === target) return;
    const start = performance.now();
    let raf;
    const step = (now) => {
      const p = Math.min((now - start) / 1100, 1);
      setN(a + (target - a) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = target; };
  }, [target]);
  return Number.isInteger(target) ? Math.round(n) : Math.round(n * 10) / 10;
}

function Stat({ label, value }) {
  const n = useCountUp(value);
  return (
    <div className="stat">
      <span className="label">{label}</span>
      <span className="stat-n">{n.toLocaleString()}</span>
    </div>
  );
}

function CheckBadge() {
  return (
    <svg className="check-badge" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" pathLength="1" fill="none" stroke="var(--alive)" strokeWidth="1.8" />
      <path d="M7.5 12.5l3 3 6-6.5" pathLength="1" fill="none" stroke="var(--alive)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrokenChain() {
  return (
    <svg className="chain" width="140" height="64" viewBox="0 0 140 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <g className="chain-l"><rect x="14" y="20" width="58" height="24" rx="12" /></g>
        <g className="chain-r"><rect x="68" y="20" width="58" height="24" rx="12" /></g>
        <g className="chain-spark">
          <path d="M70 8v6M70 50v6M60 12l3 4M80 12l-3 4M60 52l3-4M80 52l-3-4" />
        </g>
      </g>
    </svg>
  );
}

function MiniChart({ data, id }) {
  if (!data || data.length === 0) return <span className="muted mono">no data yet</span>;
  const max = Math.max(...data, 1);
  const w = 300;
  const h = 64;
  const pts = data.map((v, i) => [(i / Math.max(data.length - 1, 1)) * w, h - 4 - (v / max) * (h - 8)]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <svg className="chart" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ink)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="chart-area" d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#g-${id})`} />
      <path className="chart-line" pathLength="1" d={line} fill="none" stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [onDone]);
  return <div className="toast"><span className="dot alive" />{message}</div>;
}

const DEMOS = [
  ["https://www.amazon.com/Wireless-Noise-Cancelling-Headphones-Microphone/dp/B0CX23V2ZK?ref=sr_1_3&crid=2M1", "k9x2Qa"],
  ["https://docs.google.com/document/d/1aB3xYz_9KqLmNoPqRsTuVwXyZ0123456789/edit?usp=sharing", "q3-doc"],
  ["https://github.com/100martini/skinnk/blob/main/src/src/controllers/linkController.js#L42-L87", "gh-ctrl"],
];

function SquishDemo() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState("long");
  useEffect(() => {
    const steps = [["squish", 1800], ["short", 650], ["long", 2200]];
    let k = 0;
    let t;
    const run = () => {
      const [p, d] = steps[k % 3];
      t = setTimeout(() => {
        setPhase(p);
        if (p === "long") setI((n) => (n + 1) % DEMOS.length);
        k++;
        run();
      }, d);
    };
    run();
    return () => clearTimeout(t);
  }, []);
  const [long, slug] = DEMOS[i];
  return (
    <div className={`demo ${phase}`} aria-hidden="true">
      <span className="demo-long">{long}</span>
      <span className="demo-short"><span className="muted">{HOST}/</span>{slug}</span>
    </div>
  );
}

function expiryInfo(expiresAt) {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return { label: "expired lol", tone: "dead" };
  const days = Math.floor(diff / 86400000);
  const tone = days <= 3 ? "warn" : "alive";
  if (days === 0) {
    const hours = Math.floor(diff / 3600000);
    return { label: hours <= 1 ? "< 1h left" : `${hours}h left`, tone };
  }
  return { label: days === 1 ? "1 day left" : `${days}d left`, tone };
}

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = (text) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1300);
  };
  return [copied, copy];
}

function LinkRow({ data, isSelected, onSelect, onDelete, expanded, onExpand }) {
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [copied, copy] = useCopy();
  const shortUrl = `${BASE}/${data.slug}`;
  const exp = expiryInfo(data.expiresAt);

  useEffect(() => {
    if (expanded && !stats && !loadingStats) {
      setLoadingStats(true);
      api(`/links/${data.slug}/stats`)
        .then(setStats)
        .catch(() => setStats(null))
        .finally(() => setLoadingStats(false));
    }
  }, [expanded, data.slug, stats, loadingStats]);

  const dailyData = stats?.dailyBreakdown?.map((d) => d.clicks) || [];
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };

  return (
    <div className={`row ${expanded ? "open" : ""} ${isSelected ? "selected" : ""}`}>
      <div className="row-main" onClick={onExpand}>
        <label className="check" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={isSelected} onChange={onSelect} />
          <span />
        </label>
        <div className="row-info">
          <span className="slug mono"><span className="muted">/</span>{data.slug}</span>
          <span className="orig">{data.original}</span>
        </div>
        <span className={`pill ${exp.tone}`}><span className={`dot ${exp.tone}`} />{exp.label}</span>
        <span className="clicks mono">{data.clicks.toLocaleString()}<span className="muted"> {data.clicks === 1 ? "click" : "clicks"}</span></span>
        <div className="row-actions">
          <button className={`icon-btn ${copied ? "ok" : ""}`} onClick={stop(() => copy(shortUrl))} title="copy" aria-label="copy">{copied ? Icon.check : Icon.copy}</button>
          <button className="icon-btn" onClick={stop(() => window.open(shortUrl, "_blank", "noopener"))} title="visit" aria-label="visit">{Icon.open}</button>
          <button className="icon-btn danger" onClick={stop(onDelete)} title="delete" aria-label="delete">{Icon.trash}</button>
        </div>
      </div>

      {expanded && (
        <div className="row-detail">
          {loadingStats ? (
            <div className="skeleton" />
          ) : (
            <div className="detail-grid">
              <div className="panel">
                <div className="panel-head">
                  <span className="label">Last 7 days</span>
                  <span className="mono big">{stats?.last7Days ?? 0}</span>
                </div>
                <MiniChart data={dailyData} id={data.slug} />
              </div>
              <a className="panel qr" href={`${API}/links/${data.slug}/qr?format=png&size=400`} target="_blank" rel="noreferrer" title="download qr">
                <img src={`${API}/links/${data.slug}/qr?format=png&size=105`} width="96" height="96" alt="qr code" />
                <span className="label">Download QR</span>
              </a>
              <dl className="panel facts">
                <div><dt>Created</dt><dd>{new Date(data.createdAt).toLocaleDateString()}</dd></div>
                <div><dt>Expires</dt><dd>{new Date(data.expiresAt).toLocaleDateString()}</dd></div>
                <div><dt>Total clicks</dt><dd>{stats?.totalClicks ?? data.clicks}</dd></div>
                {stats?.topReferrers?.length > 0 && <div><dt>Top source</dt><dd>{stats.topReferrers[0].source}</dd></div>}
              </dl>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

function LinkTile({ data, index, isSelected, onSelect, onDelete, onOpen }) {
  const [copied, copy] = useCopy();
  const shortUrl = `${BASE}/${data.slug}`;
  const exp = expiryInfo(data.expiresAt);
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  return (
    <div className={`tile ${isSelected ? "selected" : ""}`} style={{ "--i": index }} onClick={onOpen} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onOpen()}>
      <div className="tile-top">
        <label className="check" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={isSelected} onChange={onSelect} aria-label={`select ${data.slug}`} />
          <span />
        </label>
        <span className={`pill ${exp.tone}`}><span className={`dot ${exp.tone}`} />{exp.label}</span>
      </div>
      <div className="tile-qr">
        <img src={`${API}/links/${data.slug}/qr?format=png&size=240`} width="120" height="120" alt={`qr code for ${data.slug}`} loading="lazy" />
      </div>
      <div className="tile-info">
        <span className="slug mono"><span className="muted">/</span>{data.slug}</span>
        <span className="orig">{hostOf(data.original)}</span>
      </div>
      <div className="tile-foot">
        <span className="mono small"><b>{data.clicks.toLocaleString()}</b> <span className="muted">{data.clicks === 1 ? "click" : "clicks"}</span></span>
        <div className="tile-actions">
          <button className={`icon-btn ${copied ? "ok" : ""}`} onClick={stop(() => copy(shortUrl))} aria-label="copy">{copied ? Icon.check : Icon.copy}</button>
          <button className="icon-btn" onClick={stop(() => window.open(shortUrl, "_blank", "noopener"))} aria-label="visit">{Icon.open}</button>
          <button className="icon-btn danger" onClick={stop(onDelete)} aria-label="delete">{Icon.trash}</button>
        </div>
      </div>
    </div>
  );
}

function validateUrl(garbage) {
  const trimmed = garbage.trim();
  if (!trimmed) return "you forgot the url. the one thing we need.";
  if (trimmed.length < 4) return "that's not a url, that's a typo.";
  if (/\s/.test(trimmed)) return "urls don't have spaces. nice try though.";
  const dressed = trimmed.match(/^https?:\/\//) ? trimmed : `https://${trimmed}`;
  try {
    const attempt = new URL(dressed);
    if (!attempt.hostname.includes(".")) return "a url without a dot is just a word.";
    if (attempt.hostname.split(".").some(p => p.length === 0)) return "those dots are doing nothing useful.";
    const tld = attempt.hostname.split(".").pop();
    if (tld.length < 2) return "that tld is suspiciously short.";
    if (/^[0-9]+$/.test(attempt.hostname.replace(/\./g, ""))) return "that's just numbers with ambition.";
    return null;
  } catch {
    return "that's not a url. that's keyboard spam.";
  }
}

function validateAlias(slug) {
  if (!slug) return null;
  if (slug.length < 2) return "slug needs at least 2 characters. have some standards.";
  if (slug.length > 20) return "keep it under 20 chars. we're shortening, remember?";
  if (/^-|-$/.test(slug)) return "slugs can't start or end with a dash. it's the law.";
  if (/--/.test(slug)) return "double dashes? what is this, morse code?";
  return null;
}

const EXPIRIES = [["1", "1d"], ["7", "7d"], ["30", "30d"], ["90", "90d"]];

const ROASTS = [
  "the void stares back.",
  "baby steps.",
  "getting warmer.",
  "okay you're cooking now.",
  "link dealer energy.",
  "this is a lifestyle at this point.",
  "they should study you.",
  "url menace to society.",
];

function initialTheme() {
  const saved = localStorage.getItem("skinnk-theme");
  if (saved) return saved === "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export default function Skinnk() {
  const [links, setLinks] = useState([]);
  const [globalStats, setGlobalStats] = useState({ totalLinks: 0, activeLinks: 0, totalClicks: 0, avgClicksPerLink: 0 });
  const [victim, setVictim] = useState("");
  const [alias, setAlias] = useState("");
  const [expiry, setExpiry] = useState("7");
  const [isSquishing, setIsSquishing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [expandedId, setExpandedId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [view, setView] = useState("list");
  const [urlError, setUrlError] = useState(null);
  const [aliasError, setAliasError] = useState(null);
  const [touched, setTouched] = useState({ url: false, alias: false });
  const [loading, setLoading] = useState(true);
  const [apiDown, setApiDown] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [isDark, setIsDark] = useState(initialTheme);
  const [fresh, setFresh] = useState(null);
  const [burst, setBurst] = useState(0);
  const [freshCopied, copyFresh] = useCopy();
  const toastCounter = useRef(0);
  const searchRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        urlRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("skinnk-theme", next ? "dark" : "light");
      return next;
    });
  };

  const pushToast = useCallback((msg) => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev, { id, msg }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchLinks = useCallback(async (p = 1, search = "") => {
    try {
      const params = new URLSearchParams({ page: p, limit: 20 });
      if (search) params.set("search", search);
      const res = await api(`/links?${params}`);
      setLinks(res.data);
      setPagination(res.pagination);
      setApiDown(false);
    } catch {
      setApiDown(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGlobalStats = useCallback(async () => {
    try {
      const res = await api("/stats");
      setGlobalStats(res);
    } catch {}
  }, []);

  useEffect(() => {
    fetchLinks(1);
    fetchGlobalStats();
  }, [fetchLinks, fetchGlobalStats]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      setPage(1);
      fetchLinks(1, searchQuery);
    }, 400);
    return () => clearTimeout(debounce);
  }, [searchQuery, fetchLinks]);

  const handleShrink = async (e) => {
    e?.preventDefault();
    const ue = validateUrl(victim);
    const ae = validateAlias(alias.trim());
    setUrlError(ue);
    setAliasError(ae);
    setTouched({ url: true, alias: true });
    if (ue || ae) return;

    setIsSquishing(true);
    try {
      const body = { url: victim.trim(), expiresInDays: parseInt(expiry) || 7 };
      if (alias.trim()) body.slug = alias.trim();
      const [created] = await Promise.all([
        api("/links", { method: "POST", body: JSON.stringify(body) }),
        new Promise((r) => setTimeout(r, 650)),
      ]);

      setLinks((prev) => [{
        id: created.id,
        slug: created.slug,
        shortUrl: created.shortUrl,
        original: created.original,
        clicks: 0,
        createdAt: created.createdAt,
        expiresAt: created.expiresAt,
        active: true,
      }, ...prev]);

      setFresh({ slug: created.slug, original: created.original });
      setBurst((b) => b + 1);
      setVictim("");
      setAlias("");
      setUrlError(null);
      setAliasError(null);
      setTouched({ url: false, alias: false });
      fetchGlobalStats();
      pushToast(`${created.slug} is alive. go share it.`);
    } catch (err) {
      pushToast(err.message);
    } finally {
      setIsSquishing(false);
    }
  };

  const deleteLink = async (slug) => {
    try {
      await api(`/links/${slug}`, { method: "DELETE" });
      setLinks((prev) => prev.filter((l) => l.slug !== slug));
      setSelected((prev) => { const n = new Set(prev); n.delete(slug); return n; });
      if (fresh?.slug === slug) setFresh(null);
      fetchGlobalStats();
      pushToast("link eliminated. it had a good run.");
    } catch (err) {
      pushToast(err.message);
    }
  };

  const bulkDelete = async () => {
    const slugs = [...selected];
    try {
      const res = await api("/links/bulk-delete", { method: "POST", body: JSON.stringify({ slugs }) });
      setLinks((prev) => prev.filter((l) => !selected.has(l.slug)));
      if (fresh && selected.has(fresh.slug)) setFresh(null);
      setSelected(new Set());
      fetchGlobalStats();
      pushToast(res.message);
    } catch (err) {
      pushToast(err.message);
    }
  };

  const selectAll = () => {
    if (selected.size === links.length) setSelected(new Set());
    else setSelected(new Set(links.map((l) => l.slug)));
  };

  const goPage = (p) => {
    setPage(p);
    fetchLinks(p, searchQuery);
  };

  const roast = ROASTS[Math.min(globalStats.totalLinks, ROASTS.length - 1)];
  const canShrink = victim.trim() && !isSquishing && !(touched.url && urlError) && !(touched.alias && aliasError);

  const energy = victim.trim() ? Math.min(0.45 + victim.trim().length / 90, 1.15) : 0.3;

  const STATS = [
    ["Total links", globalStats.totalLinks],
    ["Still alive", globalStats.activeLinks],
    ["Total clicks", globalStats.totalClicks],
    ["Avg per link", globalStats.avgClicksPerLink],
  ];

  return (
    <div className="app">
      <div className="backdrop" aria-hidden="true" />

      <header className="nav">
        <div className="nav-inner">
          <a className="brand" href="/"><Logo /><span>skinnk</span></a>
          <span className="tag mono">v3</span>
          {apiDown && <span className="pill dead"><span className="dot dead" />api offline</span>}
          <div className="nav-right">
            <a className="icon-btn ghost" href="https://github.com/100martini" target="_blank" rel="noreferrer" aria-label="github">{Icon.github}</a>
            <button className="icon-btn ghost" onClick={toggleTheme} aria-label={isDark ? "light mode" : "dark mode"}>{isDark ? Icon.sun : Icon.moon}</button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>Long links,<br /><span className="thin">made skinny.</span></h1>
          <p className="lede">Get one you'd actually send to someone.</p>

          <div className="stage">
          <Strands energy={energy} squeezing={isSquishing} burst={burst} />
          <form className={`composer ${isSquishing ? "busy" : ""}`} onSubmit={handleShrink}>
            <div className={`bar ${touched.url && urlError ? "err" : ""}`}>
              <input
                ref={urlRef}
                id="url"
                className="url-input"
                value={victim}
                autoComplete="off"
                spellCheck="false"
                onChange={(e) => { setVictim(e.target.value); if (touched.url) setUrlError(validateUrl(e.target.value)); }}
                onBlur={() => { if (victim.trim()) { setTouched(p => ({ ...p, url: true })); setUrlError(validateUrl(victim)); } }}
                placeholder="https://drop-the-bloated-url.here/…"
              />
              <button className="btn-primary" type="submit" disabled={!canShrink}>
                {isSquishing ? <span className="spinner" /> : <>Shrink {Icon.arrow}</>}
              </button>
            </div>
            <div className="options">
              <label className={`slug-field ${touched.alias && aliasError ? "err" : ""}`}>
                <span className="mono muted">{HOST}/</span>
                <input
                  id="alias"
                  value={alias}
                  autoComplete="off"
                  spellCheck="false"
                  onChange={(e) => { const c = e.target.value.replace(/[^a-z0-9-]/gi, "").toLowerCase(); setAlias(c); if (touched.alias) setAliasError(validateAlias(c)); }}
                  onBlur={() => { if (alias.trim()) { setTouched(p => ({ ...p, alias: true })); setAliasError(validateAlias(alias.trim())); } }}
                  placeholder="custom-slug"
                />
              </label>
              <div className="segmented" role="radiogroup" aria-label="expires in">
                {EXPIRIES.map(([v, l]) => (
                  <button type="button" key={v} role="radio" aria-checked={expiry === v} className={expiry === v ? "on" : ""} onClick={() => setExpiry(v)}>{l}</button>
                ))}
              </div>
            </div>
            {((touched.url && urlError) || (touched.alias && aliasError)) && (
              <p className="hint">{(touched.url && urlError) || aliasError}</p>
            )}
          </form>
          </div>

          {fresh ? (
            <div className="result" key={fresh.slug}>
              <CheckBadge />
              <a className="mono result-link" href={`${BASE}/${fresh.slug}`} target="_blank" rel="noreferrer">
                <span className="muted">{HOST}/</span>{fresh.slug}
              </a>
              <button className={`btn-secondary ${freshCopied ? "ok" : ""}`} onClick={() => copyFresh(`${BASE}/${fresh.slug}`)}>
                {freshCopied ? <>{Icon.check} Copied</> : <>{Icon.copy} Copy</>}
              </button>
            </div>
          ) : (
            <SquishDemo />
          )}
        </section>

        <section className="stats">
          {STATS.map(([label, n]) => <Stat key={label} label={label} value={n} />)}
        </section>

        <section className="links">
          <div className="links-head">
            <div>
              <h2>Your links</h2>
              <p className="muted small">{roast}</p>
            </div>
            <div className="view-toggle" role="radiogroup" aria-label="view">
              <button className={view === "list" ? "on" : ""} onClick={() => setView("list")} aria-label="list view">{Icon.list}</button>
              <button className={view === "grid" ? "on" : ""} onClick={() => setView("grid")} aria-label="grid view">{Icon.grid}</button>
            </div>
          </div>

          <div className="card">
            <div className="toolbar">
              <label className="check">
                <input type="checkbox" checked={links.length > 0 && selected.size === links.length} onChange={selectAll} aria-label="select all" />
                <span />
              </label>
              <div className="search">
                {Icon.search}
                <input id="search" ref={searchRef} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search links…" />
                <kbd>⌘K</kbd>
              </div>
              {selected.size > 0 && (
                <button className="btn-danger" onClick={bulkDelete}>
                  Delete {selected.size}
                </button>
              )}
            </div>

            {loading ? (
              <div className="list">{[0, 1, 2].map((i) => <div className="row" key={i}><div className="row-main"><div className="skeleton line" /></div></div>)}</div>
            ) : apiDown ? (
              <div className="empty">
                <div className="empty-face mono">X_X</div>
                <p>api is not responding.</p>
                <p className="muted small">make sure the backend is running on port 3001</p>
                <button className="btn-secondary" onClick={() => { setLoading(true); fetchLinks(1); fetchGlobalStats(); }}>Try again</button>
              </div>
            ) : links.length === 0 ? (
              <div className="empty">
                <BrokenChain />
                <p>{searchQuery ? "nothing matches. try harder." : "no links. just vibes."}</p>
                {!searchQuery && <p className="muted small">press <kbd>/</kbd> to start shrinking</p>}
              </div>
            ) : view === "list" ? (
              <div className="list">
                {links.map((link) => (
                  <LinkRow
                    key={link.id}
                    data={link}
                    isSelected={selected.has(link.slug)}
                    onSelect={() => setSelected((prev) => {
                      const n = new Set(prev);
                      n.has(link.slug) ? n.delete(link.slug) : n.add(link.slug);
                      return n;
                    })}
                    onDelete={() => deleteLink(link.slug)}
                    expanded={expandedId === link.id}
                    onExpand={() => setExpandedId(expandedId === link.id ? null : link.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="tiles">
                {links.map((link, i) => (
                  <LinkTile
                    key={link.id}
                    data={link}
                    index={i}
                    isSelected={selected.has(link.slug)}
                    onSelect={() => setSelected((prev) => {
                      const n = new Set(prev);
                      n.has(link.slug) ? n.delete(link.slug) : n.add(link.slug);
                      return n;
                    })}
                    onDelete={() => deleteLink(link.slug)}
                    onOpen={() => { setView("list"); setExpandedId(link.id); }}
                  />
                ))}
              </div>
            )}

            {pagination.pages > 1 && (
              <div className="pager">
                <button className="btn-secondary" disabled={page <= 1} onClick={() => goPage(page - 1)}>Previous</button>
                <span className="mono muted small">{page} / {pagination.pages}</span>
                <button className="btn-secondary" disabled={page >= pagination.pages} onClick={() => goPage(page + 1)}>Next</button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="foot-inner">
          <span className="brand small"><Logo /> skinnk</span>
          <span className="muted">Does size really matter?</span>
          <a className="muted" href="https://github.com/100martini" target="_blank" rel="noreferrer">© Martini</a>
        </div>
      </footer>

      <div className="toasts">
        {toasts.map((t) => (
          <Toast key={t.id} message={t.msg} onDone={() => dismissToast(t.id)} />
        ))}
      </div>
    </div>
  );
}
