import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Dumbbell, Plus, Trophy, Calendar, Weight,
  LogOut, TrendingUp, TrendingDown, Minus, Send, Zap, Crown
} from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const getDiaActual = () => {
  const n = new Date().getDay();
  if (n === 1 || n === 4) return { id: 'pecho', texto: 'Pecho, Hombros y Tríceps' };
  if (n === 2 || n === 5) return { id: 'espalda', texto: 'Espalda y Bíceps' };
  if (n === 3 || n === 6) return { id: 'pierna', texto: 'Pierna y Abdomen' };
  return { id: 'descanso', texto: 'Día de Descanso 😴' };
};

// ── Animated counter hook ──────────────────────────────────────────────────
function useCounter(target, duration = 800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(+(target * p).toFixed(1));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

// ── Shared CSS injected once ───────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #080A0E;
    --surface: #0F1318;
    --card:    #141920;
    --border:  #1E2530;
    --border2: #252E3A;
    --red:     #C8102E;
    --red-dim: #8B0B1F;
    --orange:  #FF6B00;
    --gold:    #D4AF37;
    --gold-dim:#8F7420;
    --text:    #F0F4F8;
    --muted:   #5A6677;
    --muted2:  #3A4552;
  }

  body { background: var(--bg); color: var(--text);
    font-family: 'Barlow', sans-serif; -webkit-font-smoothing: antialiased; }

  .gb-root { min-height: 100vh; background: var(--bg); }

  /* ── Header ── */
  .gb-header {
    position: sticky; top: 0; z-index: 50;
    background: rgba(8,10,14,0.92);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border);
    padding: 0 1rem;
    height: 56px;
    display: flex; align-items: center;
  }
  .gb-header-inner {
    max-width: 680px; width: 100%; margin: 0 auto;
    display: flex; align-items: center; justify-content: space-between;
  }
  .gb-logo {
    display: flex; align-items: center; gap: 8px;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 900; font-size: 1.35rem; letter-spacing: .08em;
    text-transform: uppercase; color: var(--text);
  }
  .gb-logo svg { color: var(--red); }
  .gb-user-name {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: .85rem; letter-spacing: .1em;
    text-transform: uppercase; color: var(--red);
  }
  .gb-logout {
    display: flex; align-items: center; gap: 4px;
    background: none; border: none; cursor: pointer;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 700; font-size: .75rem; letter-spacing: .08em;
    text-transform: uppercase; color: var(--muted);
    transition: color .2s;
  }
  .gb-logout:hover { color: var(--red); }

  /* ── Main ── */
  .gb-main { max-width: 680px; margin: 0 auto; padding: 1.25rem 1rem 5rem; }

  /* ── Day Banner ── */
  .gb-day-banner {
    position: relative; overflow: hidden;
    border-radius: 14px; border: 1px solid var(--border2);
    background: var(--surface);
    padding: 1rem 1.25rem;
    display: flex; align-items: center; gap: 12px;
    margin-bottom: 1rem;
  }
  .gb-day-banner.active {
    background: linear-gradient(135deg, #1A060E 0%, #0F1318 60%);
    border-color: var(--red-dim);
  }
  .gb-day-banner::before {
    content: '';
    position: absolute; right: -30px; top: -30px;
    width: 120px; height: 120px; border-radius: 50%;
    background: radial-gradient(circle, rgba(200,16,46,.12) 0%, transparent 70%);
    pointer-events: none;
  }
  .gb-day-label {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 700; font-size: .65rem; letter-spacing: .18em;
    text-transform: uppercase; color: var(--muted); margin-bottom: 2px;
  }
  .gb-day-text {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: 1.1rem; letter-spacing: .04em;
    text-transform: uppercase;
  }
  .gb-day-text.active { color: var(--text); }
  .gb-day-text.rest { color: var(--muted); }

  /* ── Tabs ── */
  .gb-tabs { display: flex; gap: 6px; margin-bottom: 1.25rem; }
  .gb-tab {
    flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
    padding: 10px 0; border-radius: 10px; border: 1px solid var(--border);
    background: var(--surface); cursor: pointer;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: .8rem; letter-spacing: .1em; text-transform: uppercase;
    color: var(--muted); transition: all .18s;
  }
  .gb-tab:hover { color: var(--text); border-color: var(--border2); }
  .gb-tab.active {
    background: var(--red); border-color: var(--red);
    color: #fff;
    box-shadow: 0 0 18px rgba(200,16,46,.35);
  }

  /* ── Cards ── */
  .gb-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 14px; padding: 1.25rem;
    margin-bottom: 1rem;
  }
  .gb-card-title {
    display: flex; align-items: center; gap: 7px;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: .7rem; letter-spacing: .18em;
    text-transform: uppercase; color: var(--muted);
    margin-bottom: 1rem;
  }
  .gb-card-title svg { color: var(--red); }

  /* ── Form elements ── */
  .gb-label {
    display: block;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 700; font-size: .65rem; letter-spacing: .18em;
    text-transform: uppercase; color: var(--muted); margin-bottom: 6px;
  }
  .gb-select, .gb-input {
    width: 100%; background: var(--card); border: 1px solid var(--border2);
    border-radius: 10px; padding: 12px 14px; color: var(--text);
    font-family: 'Barlow', sans-serif; font-weight: 600; font-size: .95rem;
    outline: none; transition: border-color .18s, box-shadow .18s;
    appearance: none;
  }
  .gb-select:focus, .gb-input:focus {
    border-color: var(--red); box-shadow: 0 0 0 3px rgba(200,16,46,.15);
  }
  .gb-input-big {
    text-align: center;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 900; font-size: 2.2rem; letter-spacing: .02em;
  }
  .gb-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  /* ── Hint box ── */
  .gb-hint {
    display: flex; align-items: center; gap: 10px;
    background: var(--card); border: 1px solid #2A2010;
    border-radius: 10px; padding: 10px 14px;
  }
  .gb-hint svg { color: var(--gold); flex-shrink: 0; }
  .gb-hint-text { font-size: .8rem; color: var(--muted); line-height: 1.4; }
  .gb-hint-text strong { color: #F0CF70; font-weight: 700; }

  /* ── Primary button ── */
  .gb-btn {
    width: 100%; background: var(--red); border: none; border-radius: 10px;
    color: #fff; cursor: pointer; padding: 14px;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 900; font-size: .9rem; letter-spacing: .14em; text-transform: uppercase;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    transition: background .18s, transform .1s, box-shadow .18s;
    box-shadow: 0 4px 20px rgba(200,16,46,.28);
  }
  .gb-btn:hover:not(:disabled) {
    background: #E0122F; transform: translateY(-1px);
    box-shadow: 0 6px 24px rgba(200,16,46,.42);
  }
  .gb-btn:active:not(:disabled) { transform: translateY(0); }
  .gb-btn:disabled { opacity: .35; cursor: not-allowed; box-shadow: none; }

  /* ── History rows ── */
  .gb-row {
    display: flex; align-items: center; justify-content: space-between;
    background: var(--card); border-radius: 10px; padding: 11px 14px;
    transition: background .15s;
  }
  .gb-row:hover { background: #191F28; }
  .gb-row-name { font-weight: 600; font-size: .9rem; color: var(--text); }
  .gb-row-sub { font-size: .75rem; color: var(--muted); margin-top: 1px; }
  .gb-row-weight {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 900; font-size: 1.2rem; color: var(--red);
  }
  .gb-row-reps { font-size: .82rem; color: var(--muted); }

  /* ── Competition ── */
  .gb-legend { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 0; }
  .gb-legend-pill {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: .75rem; letter-spacing: .08em; text-transform: uppercase;
    padding: 4px 12px; border-radius: 20px;
    background: var(--card); border: 1px solid var(--border2);
  }

  .gb-group-header {
    padding: 10px 16px; border-bottom: 1px solid var(--border);
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: .7rem; letter-spacing: .18em; text-transform: uppercase;
    color: var(--muted);
  }

  .gb-exercise-row { padding: 16px; }
  .gb-exercise-name {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: 1rem; letter-spacing: .04em; text-transform: uppercase;
    color: var(--text); margin-bottom: 10px;
  }

  /* ── PR Bar cards ── */
  .gb-pr-grid { display: flex; flex-direction: column; gap: 8px; }

  .gb-pr-user {
    display: flex; align-items: center; gap: 0;
    background: var(--card); border: 1px solid var(--border);
    border-radius: 10px; overflow: hidden; position: relative;
    transition: border-color .2s;
  }
  .gb-pr-user.leader { border-color: var(--gold-dim); }

  .gb-pr-user-label {
    width: 100px; flex-shrink: 0; padding: 10px 12px;
    display: flex; align-items: center; gap: 6px;
    border-right: 1px solid var(--border);
  }
  .gb-pr-user-name {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: .82rem; letter-spacing: .06em; text-transform: uppercase;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  .gb-pr-bar-wrap {
    flex: 1; padding: 10px 12px; position: relative; display: flex; align-items: center; gap: 10px;
  }
  .gb-pr-track {
    flex: 1; height: 6px; background: var(--border); border-radius: 3px; overflow: hidden;
  }
  .gb-pr-fill {
    height: 100%; border-radius: 3px;
    transition: width .9s cubic-bezier(.16,1,.3,1);
  }
  .gb-pr-value {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 900; font-size: 1rem; min-width: 54px; text-align: right;
  }
  .gb-pr-reps { font-size: .72rem; color: var(--muted); margin-top: 1px; white-space: nowrap; }

  .gb-crown-icon { color: var(--gold); flex-shrink: 0; }
  .gb-empty { text-align: center; padding: 2.5rem 1rem; }
  .gb-empty-emoji { font-size: 2.5rem; margin-bottom: .75rem; }
  .gb-empty-text { font-size: .88rem; color: var(--muted); line-height: 1.5; }

  /* ── Login / Setup ── */
  .gb-auth { min-height: 100vh; background: var(--bg); display: flex; align-items: center; justify-content: center; padding: 1rem; }
  .gb-auth-box { width: 100%; max-width: 360px; }
  .gb-auth-logo {
    text-align: center; margin-bottom: 2.5rem;
  }
  .gb-auth-icon {
    display: inline-flex; align-items: center; justify-content: center;
    width: 80px; height: 80px; border-radius: 20px;
    background: var(--surface); border: 1px solid var(--border2);
    margin-bottom: 1rem;
    box-shadow: 0 0 32px rgba(200,16,46,.15);
  }
  .gb-auth-icon svg { color: var(--red); }
  .gb-auth-title {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 900; font-size: 2rem; letter-spacing: .1em; text-transform: uppercase;
    color: var(--text);
  }
  .gb-auth-sub { font-size: .85rem; color: var(--muted); margin-top: 4px; }
  .gb-auth-sent {
    background: var(--surface); border: 1px solid #1A3A1A; border-radius: 14px;
    padding: 1.5rem; text-align: center;
  }
  .gb-auth-sent-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 900; font-size: 1.2rem; color: var(--text); margin-bottom: .5rem; }
  .gb-auth-sent-text { font-size: .85rem; color: var(--muted); line-height: 1.5; }

  /* ── Divider list ── */
  .gb-divide > * + * { border-top: 1px solid rgba(30,37,48,.7); }

  /* ── Spinner ── */
  .gb-spin {
    min-height: 100vh; background: var(--bg);
    display: flex; align-items: center; justify-content: center;
  }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
  .gb-spin svg { color: var(--red); animation: pulse 1.2s ease-in-out infinite; }

  /* ── Series today counter badge ── */
  .gb-series-badge {
    display: inline-flex; align-items: center; justify-content: center;
    width: 20px; height: 20px; border-radius: 50%;
    background: var(--red); font-size: .65rem; font-weight: 900; color: #fff;
    font-family: 'Barlow Condensed', sans-serif; letter-spacing: 0;
  }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }

  @media (max-width: 480px) {
    .gb-pr-user-label { width: 80px; }
    .gb-tabs .gb-tab span { display: none; }
  }
`;

function InjectStyles() {
  useEffect(() => {
    const id = 'gb-styles';
    if (!document.getElementById(id)) {
      const el = document.createElement('style');
      el.id = id; el.textContent = GLOBAL_CSS;
      document.head.appendChild(el);
    }
  }, []);
  return null;
}

// ── User color system ──────────────────────────────────────────────────────
const USER_COLORS = [
  { text: '#C8102E', bar: '#C8102E', barBg: 'rgba(200,16,46,.18)' },
  { text: '#4A9EFF', bar: '#4A9EFF', barBg: 'rgba(74,158,255,.18)' },
  { text: '#38D68A', bar: '#38D68A', barBg: 'rgba(56,214,138,.18)' },
  { text: '#FF8C00', bar: '#FF8C00', barBg: 'rgba(255,140,0,.18)' },
];

// ── PRBar component ────────────────────────────────────────────────────────
function PRBar({ nombre, record, maxPeso, color, isLeader, isSelf }) {
  const pct = record ? (record.peso / maxPeso) * 100 : 0;
  const animatedPeso = useCounter(record ? record.peso : 0, 900);
  return (
    <div className={`gb-pr-user${isLeader ? ' leader' : ''}`}>
      <div className="gb-pr-user-label">
        {isLeader && <Crown size={12} className="gb-crown-icon" />}
        <span className="gb-pr-user-name" style={{ color: color.text }}>
          {nombre}{isSelf ? ' ★' : ''}
        </span>
      </div>
      <div className="gb-pr-bar-wrap">
        {record ? (
          <>
            <div className="gb-pr-track">
              <div className="gb-pr-fill" style={{ width: `${pct}%`, background: isLeader ? 'var(--gold)' : color.bar }} />
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="gb-pr-value" style={{ color: isLeader ? 'var(--gold)' : color.text }}>
                {animatedPeso}kg
              </div>
              <div className="gb-pr-reps">× {record.reps} reps</div>
            </div>
          </>
        ) : (
          <>
            <div className="gb-pr-track">
              <div className="gb-pr-fill" style={{ width: '0%', background: color.bar }} />
            </div>
            <div className="gb-pr-value" style={{ color: '#3A4552' }}>—</div>
          </>
        )}
      </div>
    </div>
  );
}

// ── LoginScreen ────────────────────────────────────────────────────────────
function LoginScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin }
    });
    setLoading(false);
    if (error) { alert('Error: ' + error.message); return; }
    setSent(true);
  };

  return (
    <div className="gb-auth">
      <div className="gb-auth-box">
        <div className="gb-auth-logo">
          <div className="gb-auth-icon"><Dumbbell size={38} /></div>
          <div className="gb-auth-title">Gymbro</div>
          <div className="gb-auth-sub">Tracker de la manada 🐺</div>
        </div>
        {!sent ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="gb-label">Tu correo</label>
              <input
                className="gb-select" type="email" placeholder="tucorreo@gmail.com"
                value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin(e)}
                style={{ fontFamily: 'Barlow, sans-serif' }}
              />
            </div>
            <button className="gb-btn" disabled={loading} onClick={handleLogin}>
              {loading ? 'Enviando...' : <><Send size={16} /> Entrar con Magic Link</>}
            </button>
            <p style={{ textAlign: 'center', fontSize: '.75rem', color: 'var(--muted)', marginTop: 4 }}>
              Sin contraseña — te mandamos un link al correo.
            </p>
          </div>
        ) : (
          <div className="gb-auth-sent">
            <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>📬</div>
            <div className="gb-auth-sent-title">Revisa tu correo</div>
            <p className="gb-auth-sent-text">
              Mandamos un link a <strong style={{ color: 'var(--red)' }}>{email}</strong>.<br />Haz clic en él para entrar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── SetupNombre ────────────────────────────────────────────────────────────
function SetupNombre({ userId, onDone }) {
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setLoading(true);
    const { error } = await supabase.from('perfiles').insert([{ id: userId, nombre: nombre.trim() }]);
    setLoading(false);
    if (error) { alert('Error: ' + error.message); return; }
    onDone(nombre.trim());
  };

  return (
    <div className="gb-auth">
      <div className="gb-auth-box">
        <div className="gb-auth-logo">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💪</div>
          <div className="gb-auth-title">Primera vez aquí</div>
          <div className="gb-auth-sub">¿Cómo te va a conocer la manada?</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            className="gb-select" type="text" placeholder="Tu nombre o apodo"
            value={nombre} onChange={e => setNombre(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit(e)}
            maxLength={20} autoFocus
            style={{ textAlign: 'center', fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: '1.4rem', letterSpacing: '.04em', textTransform: 'uppercase' }}
          />
          <button className="gb-btn" disabled={loading} onClick={handleSubmit}>
            {loading ? 'Guardando...' : 'Entrar a la manada 🐺'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [session, setSession] = useState(undefined);
  const [perfil, setPerfil] = useState(null);
  const [activeTab, setActiveTab] = useState('rutina');
  const [ejercicios, setEjercicios] = useState([]);
  const [selectedEjercicio, setSelectedEjercicio] = useState('');
  const [peso, setPeso] = useState('');
  const [reps, setReps] = useState('');
  const [historial, setHistorial] = useState([]);
  const [perfiles, setPerfiles] = useState({});
  const [competencia, setCompetencia] = useState([]);

  const diaDeHoy = getDiaActual();

  // ── All original logic — untouched ──────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchPerfil();
      fetchEjercicios();
      fetchHistorial();
      fetchTodosPerfiles();
    }
  }, [session]);

  useEffect(() => {
    if (historial.length > 0 && Object.keys(perfiles).length > 0) calcularCompetencia();
  }, [historial, perfiles]);

  const fetchPerfil = async () => {
    const { data } = await supabase.from('perfiles').select('*').eq('id', session.user.id).single();
    setPerfil(data || false);
  };

  const fetchTodosPerfiles = async () => {
    const { data } = await supabase.from('perfiles').select('*');
    if (data) {
      const map = {};
      data.forEach(p => { map[p.id] = p.nombre; });
      setPerfiles(map);
    }
  };

  const fetchEjercicios = async () => {
    const { data } = await supabase.from('ejercicios').select('*');
    if (data) {
      setEjercicios(data);
      const filtrados = data.filter(e => e.group_muscular === diaDeHoy.id);
      if (filtrados.length > 0) setSelectedEjercicio(filtrados[0].id);
    }
  };

  const fetchHistorial = async () => {
    const { data } = await supabase
      .from('historial_pesos')
      .select('id, peso, repeticiones, creado_en, user_id, ejercicio_id, ejercicios(id, nombre, group_muscular)')
      .order('creado_en', { ascending: false });
    if (data) setHistorial(data);
  };

  const calcularCompetencia = () => {
    const porEjercicio = {};
    historial.forEach(row => {
      const nombre = row.ejercicios?.nombre;
      const grupo = row.ejercicios?.group_muscular;
      if (!nombre) return;
      if (!porEjercicio[nombre]) porEjercicio[nombre] = { grupo, records: {} };
      const actual = porEjercicio[nombre].records[row.user_id];
      if (!actual || row.peso > actual.peso) {
        porEjercicio[nombre].records[row.user_id] = { peso: row.peso, reps: row.repeticiones };
      }
    });
    setCompetencia(Object.entries(porEjercicio));
  };

  const handleGuardarSerie = async (e) => {
    e.preventDefault();
    if (!selectedEjercicio || !peso || !reps) { alert('Completa todos los campos.'); return; }
    const { error } = await supabase.from('historial_pesos').insert([{
      ejercicio_id: parseInt(selectedEjercicio),
      peso: parseFloat(peso),
      repeticiones: parseInt(reps),
      user_id: session.user.id
    }]);
    if (error) { alert('Error: ' + error.message); return; }
    setPeso(''); setReps('');
    fetchHistorial();
  };
  // ────────────────────────────────────────────────────────────────────────

  if (session === undefined || (session && perfil === null)) {
    return (
      <>
        <InjectStyles />
        <div className="gb-spin"><Dumbbell size={40} /></div>
      </>
    );
  }
  if (!session) return <><InjectStyles /><LoginScreen /></>;
  if (perfil === false) return (
    <>
      <InjectStyles />
      <SetupNombre userId={session.user.id} onDone={(n) => { setPerfil({ nombre: n }); fetchTodosPerfiles(); }} />
    </>
  );

  const ejerciciosFiltrados = ejercicios.filter(e => e.group_muscular === diaDeHoy.id);
  const ejercicioSeleccionadoNombre = ejercicios.find(e => e.id === parseInt(selectedEjercicio))?.nombre;
  const ultimoPropio = historial.find(r => r.user_id === session.user.id && r.ejercicios?.nombre === ejercicioSeleccionadoNombre);
  const hoy = new Date().toDateString();
  const seriesHoy = historial.filter(r => r.user_id === session.user.id && new Date(r.creado_en).toDateString() === hoy);
  const grupoLabels = { pecho: 'Pecho, Hombros y Tríceps', espalda: 'Espalda y Bíceps', pierna: 'Pierna y Abdomen' };
  const userIds = Object.keys(perfiles);

  return (
    <>
      <InjectStyles />
      <div className="gb-root">
        {/* ── Header ── */}
        <header className="gb-header">
          <div className="gb-header-inner">
            <div className="gb-logo">
              <Dumbbell size={20} />
              Gymbro
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span className="gb-user-name">{perfil.nombre}</span>
              <button className="gb-logout" onClick={() => supabase.auth.signOut()}>
                <LogOut size={13} /> Salir
              </button>
            </div>
          </div>
        </header>

        <main className="gb-main">
          {/* ── Day Banner ── */}
          <div className={`gb-day-banner ${diaDeHoy.id !== 'descanso' ? 'active' : ''}`}>
            <Calendar size={18} style={{ color: diaDeHoy.id !== 'descanso' ? 'var(--red)' : 'var(--muted)', flexShrink: 0 }} />
            <div>
              <div className="gb-day-label">Hoy toca</div>
              <div className={`gb-day-text ${diaDeHoy.id !== 'descanso' ? 'active' : 'rest'}`}>{diaDeHoy.texto}</div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div className="gb-tabs">
            {[
              { id: 'rutina', label: 'Rutina', icon: Dumbbell },
              { id: 'historial', label: 'Historial', icon: Trophy },
              { id: 'competencia', label: 'Ranking', icon: Crown },
            ].map(tab => (
              <button key={tab.id} className={`gb-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}>
                <tab.icon size={15} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* ══════════════ RUTINA ══════════════ */}
          {activeTab === 'rutina' && (
            <div>
              <div className="gb-card">
                <div className="gb-card-title">
                  <Plus size={14} /> Registrar Serie
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="gb-label">Ejercicio</label>
                    <select className="gb-select" value={selectedEjercicio} onChange={e => setSelectedEjercicio(e.target.value)}>
                      {ejerciciosFiltrados.length === 0
                        ? <option value="">No hay ejercicios para hoy 😴</option>
                        : ejerciciosFiltrados.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)
                      }
                    </select>
                  </div>

                  {ultimoPropio && (
                    <div className="gb-hint">
                      <Zap size={15} />
                      <span className="gb-hint-text">
                        Última vez: <strong>{ultimoPropio.peso}kg × {ultimoPropio.repeticiones} reps</strong> — supéralo 💪
                      </span>
                    </div>
                  )}

                  <div className="gb-grid-2">
                    <div>
                      <label className="gb-label">Peso (kg)</label>
                      <input className="gb-input gb-input-big" type="number" step="any" placeholder="0"
                        value={peso} onChange={e => setPeso(e.target.value)} />
                    </div>
                    <div>
                      <label className="gb-label">Reps</label>
                      <input className="gb-input gb-input-big" type="number" placeholder="0"
                        value={reps} onChange={e => setReps(e.target.value)} />
                    </div>
                  </div>

                  <button className="gb-btn" disabled={ejerciciosFiltrados.length === 0} onClick={handleGuardarSerie}>
                    <Weight size={16} /> Guardar Serie
                  </button>
                </div>
              </div>

              <div className="gb-card">
                <div className="gb-card-title">
                  <Trophy size={14} />
                  <span>Series de Hoy</span>
                  {seriesHoy.length > 0 && <span className="gb-series-badge">{seriesHoy.length}</span>}
                </div>
                {seriesHoy.length === 0 ? (
                  <div className="gb-empty">
                    <div className="gb-empty-emoji">🏋️</div>
                    <div className="gb-empty-text">Nada registrado hoy.<br />¡A levantar!</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {seriesHoy.map(row => {
                      const anterior = historial.find(r => r.user_id === session.user.id && r.ejercicios?.nombre === row.ejercicios?.nombre && r.id !== row.id);
                      const trend = anterior ? (row.peso > anterior.peso ? 'up' : row.peso < anterior.peso ? 'down' : 'same') : null;
                      return (
                        <div key={row.id} className="gb-row">
                          <div>
                            <div className="gb-row-name">{row.ejercicios?.nombre}</div>
                            {anterior && <div className="gb-row-sub">Anterior: {anterior.peso}kg × {anterior.repeticiones}</div>}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="gb-row-weight">{row.peso}kg</span>
                            <span className="gb-row-reps">× {row.repeticiones}</span>
                            {trend === 'up' && <TrendingUp size={15} style={{ color: '#38D68A' }} />}
                            {trend === 'down' && <TrendingDown size={15} style={{ color: 'var(--red)' }} />}
                            {trend === 'same' && <Minus size={15} style={{ color: 'var(--muted2)' }} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════ HISTORIAL ══════════════ */}
          {activeTab === 'historial' && (
            <div className="gb-card">
              <div className="gb-card-title"><Trophy size={14} /> Mis Registros</div>
              {historial.filter(r => r.user_id === session.user.id).length === 0 ? (
                <div className="gb-empty">
                  <div className="gb-empty-emoji">📋</div>
                  <div className="gb-empty-text">Sin registros aún.<br />¡A levantar!</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {historial.filter(r => r.user_id === session.user.id).map(row => (
                    <div key={row.id} className="gb-row">
                      <div>
                        <div className="gb-row-name">{row.ejercicios?.nombre}</div>
                        <div className="gb-row-sub">
                          {new Date(row.creado_en).toLocaleDateString('es', { day: '2-digit', month: 'short' })}
                          {' · '}
                          {new Date(row.creado_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <div>
                        <span className="gb-row-weight">{row.peso}kg</span>
                        <span className="gb-row-reps"> × {row.repeticiones}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════ COMPETENCIA ══════════════ */}
          {activeTab === 'competencia' && (
            <div>
              <div className="gb-card">
                <div className="gb-card-title"><Crown size={14} style={{ color: 'var(--gold)' }} /> Tabla de PRs</div>
                <div className="gb-legend">
                  {userIds.map((uid, i) => (
                    <span key={uid} className="gb-legend-pill" style={{ color: USER_COLORS[i % USER_COLORS.length].text }}>
                      {perfiles[uid]}{uid === session.user.id ? ' ★' : ''}
                    </span>
                  ))}
                </div>
              </div>

              {['pecho', 'espalda', 'pierna'].map(grupo => {
                const ejerciciosGrupo = competencia.filter(([, v]) => v.grupo === grupo);
                if (ejerciciosGrupo.length === 0) return null;
                return (
                  <div key={grupo} className="gb-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="gb-group-header">{grupoLabels[grupo]}</div>
                    <div className="gb-divide">
                      {ejerciciosGrupo.map(([ejercicio, data]) => {
                        const maxPeso = Math.max(...Object.values(data.records).map(r => r.peso));
                        return (
                          <div key={ejercicio} className="gb-exercise-row">
                            <div className="gb-exercise-name">{ejercicio}</div>
                            <div className="gb-pr-grid">
                              {userIds.map((uid, i) => {
                                const record = data.records[uid];
                                const nombre = perfiles[uid];
                                if (!nombre) return null;
                                const isLeader = record && record.peso === maxPeso;
                                const isSelf = uid === session.user.id;
                                return (
                                  <PRBar
                                    key={uid}
                                    nombre={nombre}
                                    record={record}
                                    maxPeso={maxPeso}
                                    color={USER_COLORS[i % USER_COLORS.length]}
                                    isLeader={isLeader}
                                    isSelf={isSelf}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {competencia.length === 0 && (
                <div className="gb-card">
                  <div className="gb-empty">
                    <div className="gb-empty-emoji">🏋️</div>
                    <div className="gb-empty-text">Nadie ha registrado series aún.<br />¡Sean los primeros en la competencia!</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
}