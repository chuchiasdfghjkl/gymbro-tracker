import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const DIAS_LABELS = { lunes: 'Lun', martes: 'Mar', 'miércoles': 'Mié', jueves: 'Jue', viernes: 'Vie', 'sábado': 'Sáb', domingo: 'Dom' };
const getDiaHoy = () => DIAS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
const USER_COLORS = ['#ef4444', '#3b82f6', '#f59e0b', '#22c55e', '#a855f7'];

// ─── LOGIN ───────────────────────────────────────────────────────────────────
function LoginScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setLoading(false);
    if (error) { alert(error.message); return; }
    setSent(true);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '360px' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #ef4444, #b91c1c)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: '36px' }}>🏋️</div>
          <h1 style={{ color: '#fff', fontSize: '32px', fontWeight: '900', margin: '0 0 4px', letterSpacing: '-1px', textTransform: 'uppercase' }}>GYMBRO</h1>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>Tracker de la manada 🐺</p>
        </div>
        {!sent ? (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', color: '#9ca3af', fontSize: '11px', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '8px' }}>Tu correo</label>
              <input type="email" placeholder="tucorreo@gmail.com" value={email} onChange={e => setEmail(e.target.value)} required
                style={{ width: '100%', background: '#16171f', border: '1px solid #2a2b35', borderRadius: '14px', padding: '14px 16px', color: '#fff', fontSize: '15px', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
            </div>
            <button type="submit" disabled={loading}
              style={{ background: loading ? '#374151' : 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', borderRadius: '14px', padding: '16px', color: '#fff', fontSize: '15px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {loading ? 'Enviando...' : '⚡ Entrar con Magic Link'}
            </button>
            <p style={{ color: '#4b5563', fontSize: '12px', textAlign: 'center', margin: '4px 0 0' }}>Sin contraseña — te mandamos un link al correo.</p>
          </form>
        ) : (
          <div style={{ background: '#16171f', border: '1px solid #166534', borderRadius: '20px', padding: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📬</div>
            <h3 style={{ color: '#fff', fontWeight: '800', fontSize: '18px', margin: '0 0 8px' }}>Revisa tu correo</h3>
            <p style={{ color: '#9ca3af', fontSize: '14px', margin: 0 }}>Link enviado a <span style={{ color: '#ef4444', fontWeight: '700' }}>{email}</span></p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SETUP NOMBRE ─────────────────────────────────────────────────────────────
function SetupNombre({ userId, onDone }) {
  const [nombre, setNombre] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setLoading(true);
    const { error } = await supabase.from('perfiles').insert([{ id: userId, nombre: nombre.trim() }]);
    setLoading(false);
    if (error) { alert(error.message); return; }
    onDone(nombre.trim());
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '360px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>💪</div>
        <h2 style={{ color: '#fff', fontSize: '26px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '-0.5px', margin: '0 0 8px' }}>Primera vez</h2>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 32px' }}>¿Cómo te va a conocer la manada?</p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input type="text" placeholder="Tu nombre o apodo" value={nombre} onChange={e => setNombre(e.target.value)} maxLength={20} required autoFocus
            style={{ background: '#16171f', border: '1px solid #2a2b35', borderRadius: '14px', padding: '16px', color: '#fff', fontSize: '20px', fontWeight: '800', textAlign: 'center', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', width: '100%' }} />
          <button type="submit" disabled={loading}
            style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', borderRadius: '14px', padding: '16px', color: '#fff', fontSize: '15px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase' }}>
            {loading ? 'Guardando...' : 'Entrar a la manada 🐺'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── MODAL CREAR EJERCICIO ────────────────────────────────────────────────────
function ModalEjercicio({ onClose, onSave }) {
  const [nombre, setNombre] = useState('');
  const [grupo, setGrupo] = useState('');
  const [dias, setDias] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleDia = (dia) => setDias(prev => prev.includes(dia) ? prev.filter(d => d !== dia) : [...prev, dia]);

  const handleSave = async () => {
    if (!nombre.trim() || dias.length === 0) { alert('Pon un nombre y selecciona al menos un día.'); return; }
    setLoading(true);
    await onSave({ nombre: nombre.trim(), grupo_muscular: grupo, dias });
    setLoading(false);
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 100, fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ background: '#16171f', border: '1px solid #2a2b35', borderRadius: '24px 24px 0 0', padding: '24px', width: '100%', maxWidth: '480px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ color: '#fff', fontWeight: '900', fontSize: '18px', margin: 0, textTransform: 'uppercase' }}>Nuevo Ejercicio</h3>
          <button onClick={onClose} style={{ background: '#2a2b35', border: 'none', color: '#9ca3af', width: '32px', height: '32px', borderRadius: '10px', cursor: 'pointer', fontSize: '16px' }}>✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', color: '#6b7280', fontSize: '11px', fontWeight: '700', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '8px' }}>Nombre del ejercicio</label>
            <input type="text" placeholder="Ej: Press de Banca" value={nombre} onChange={e => setNombre(e.target.value)} autoFocus
              style={{ width: '100%', background: '#0d0e14', border: '1px solid #2a2b35', borderRadius: '12px', padding: '12px 14px', color: '#fff', fontSize: '15px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', color: '#6b7280', fontSize: '11px', fontWeight: '700', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '8px' }}>Grupo muscular (opcional)</label>
            <input type="text" placeholder="Ej: Pecho, Espalda, Pierna..." value={grupo} onChange={e => setGrupo(e.target.value)}
              style={{ width: '100%', background: '#0d0e14', border: '1px solid #2a2b35', borderRadius: '12px', padding: '12px 14px', color: '#fff', fontSize: '15px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ display: 'block', color: '#6b7280', fontSize: '11px', fontWeight: '700', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '8px' }}>¿Qué días lo haces?</label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {DIAS.map(dia => (
                <button key={dia} onClick={() => toggleDia(dia)}
                  style={{ padding: '8px 12px', borderRadius: '10px', border: dias.includes(dia) ? '1px solid #ef4444' : '1px solid #2a2b35', background: dias.includes(dia) ? 'rgba(239,68,68,0.15)' : '#0d0e14', color: dias.includes(dia) ? '#ef4444' : '#6b7280', fontSize: '12px', fontWeight: '700', cursor: 'pointer', textTransform: 'capitalize', fontFamily: 'inherit' }}>
                  {DIAS_LABELS[dia]}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleSave} disabled={loading}
            style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', borderRadius: '14px', padding: '16px', color: '#fff', fontSize: '14px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
            {loading ? 'Guardando...' : '💾 Guardar Ejercicio'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── APP PRINCIPAL ────────────────────────────────────────────────────────────
export default function App() {
  const [session, setSession] = useState(undefined);
  const [perfil, setPerfil] = useState(null);
  const [activeTab, setActiveTab] = useState('rutina');
  const [misEjercicios, setMisEjercicios] = useState([]);
  const [selectedEjercicio, setSelectedEjercicio] = useState('');
  const [peso, setPeso] = useState('');
  const [reps, setReps] = useState('');
  const [historial, setHistorial] = useState([]);
  const [perfiles, setPerfiles] = useState({});
  const [showModalEjercicio, setShowModalEjercicio] = useState(false);
  const [rankingEjercicio, setRankingEjercicio] = useState('');
  const [rankingData, setRankingData] = useState([]);
  const [loadingRanking, setLoadingRanking] = useState(false);

  const diaHoy = getDiaHoy();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) { fetchPerfil(); fetchMisEjercicios(); fetchHistorial(); fetchPerfiles(); }
  }, [session]);

  const fetchPerfil = async () => {
    const { data } = await supabase.from('perfiles').select('*').eq('id', session.user.id).single();
    setPerfil(data || false);
  };

  const fetchPerfiles = async () => {
    const { data } = await supabase.from('perfiles').select('*');
    if (data) { const m = {}; data.forEach(p => { m[p.id] = p.nombre; }); setPerfiles(m); }
  };

  const fetchMisEjercicios = async () => {
    const { data } = await supabase.from('ejercicios_custom').select('*').eq('user_id', session.user.id).order('creado_en');
    if (data) {
      setMisEjercicios(data);
      const hoy = data.filter(e => e.dias && e.dias.includes(getDiaHoy()));
      if (hoy.length > 0) setSelectedEjercicio(hoy[0].id);
    }
  };

  const fetchHistorial = async () => {
    const { data } = await supabase.from('historial_v2').select('*').eq('user_id', session.user.id).order('creado_en', { ascending: false });
    if (data) setHistorial(data);
  };

  const fetchRankingPorEjercicio = async (nombreEjercicio) => {
    if (!nombreEjercicio) return;
    setLoadingRanking(true);
    const { data } = await supabase.from('historial_v2').select('user_id, peso, repeticiones').eq('ejercicio_nombre', nombreEjercicio);
    if (data) {
      const prs = {};
      data.forEach(r => { if (!prs[r.user_id] || r.peso > prs[r.user_id]) prs[r.user_id] = r.peso; });
      const sorted = Object.entries(prs).sort((a, b) => b[1] - a[1]).slice(0, 10);
      setRankingData(sorted);
    }
    setLoadingRanking(false);
  };

  const handleCrearEjercicio = async ({ nombre, grupo_muscular, dias }) => {
    const { error } = await supabase.from('ejercicios_custom').insert([{ user_id: session.user.id, nombre, grupo_muscular, dias }]);
    if (error) { alert(error.message); return; }
    fetchMisEjercicios();
  };

  const handleEliminarEjercicio = async (id) => {
    if (!confirm('¿Eliminar este ejercicio?')) return;
    await supabase.from('ejercicios_custom').delete().eq('id', id);
    fetchMisEjercicios();
  };

  const handleGuardarSerie = async (e) => {
    e.preventDefault();
    if (!selectedEjercicio || !peso || !reps) { alert('Completa todos los campos.'); return; }
    const ejercicio = misEjercicios.find(e => e.id === parseInt(selectedEjercicio));
    const { error } = await supabase.from('historial_v2').insert([{
      user_id: session.user.id,
      ejercicio_id: parseInt(selectedEjercicio),
      ejercicio_nombre: ejercicio?.nombre,
      peso: parseFloat(peso),
      repeticiones: parseInt(reps)
    }]);
    if (error) { alert(error.message); return; }
    setPeso(''); setReps('');
    fetchHistorial();
  };

  if (session === undefined || (session && perfil === null)) {
    return <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ width: '40px', height: '40px', border: '3px solid #ef4444', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>;
  }
  if (!session) return <LoginScreen />;
  if (perfil === false) return <SetupNombre userId={session.user.id} onDone={(n) => { setPerfil({ nombre: n }); fetchPerfiles(); }} />;

  const ejerciciosHoy = misEjercicios.filter(e => e.dias && e.dias.includes(diaHoy));
  const ejercicioSelObj = misEjercicios.find(e => e.id === parseInt(selectedEjercicio));
  const ultimoPropio = historial.find(r => r.ejercicio_nombre === ejercicioSelObj?.nombre);
  const hoy = new Date().toDateString();
  const seriesHoy = historial.filter(r => new Date(r.creado_en).toDateString() === hoy);
  const todosNombresEjercicios = [...new Set(historial.map(r => r.ejercicio_nombre).filter(Boolean))];

  const card = (extra = {}) => ({ background: '#16171f', border: '1px solid #1e2030', borderRadius: '20px', padding: '18px', marginBottom: '14px', ...extra });
  const sectionLabel = { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: '800', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '14px' };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#fff', fontFamily: 'system-ui, sans-serif', paddingBottom: '32px' }}>
      {showModalEjercicio && <ModalEjercicio onClose={() => setShowModalEjercicio(false)} onSave={handleCrearEjercicio} />}

      {/* Header */}
      <div style={{ background: '#0a0a0f', borderBottom: '1px solid #1a1b25', padding: '14px 20px', position: 'sticky', top: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg, #ef4444, #b91c1c)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🏋️</div>
          <span style={{ fontWeight: '900', fontSize: '18px', letterSpacing: '-0.5px', textTransform: 'uppercase' }}>GYMBRO</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#16171f', border: '1px solid #1e2030', borderRadius: '20px', padding: '5px 12px' }}>
            <div style={{ width: '7px', height: '7px', background: '#22c55e', borderRadius: '50%' }} />
            <span style={{ color: '#ef4444', fontSize: '13px', fontWeight: '800' }}>{perfil.nombre}</span>
          </div>
          <button onClick={() => supabase.auth.signOut()} style={{ background: 'transparent', border: '1px solid #2a2b35', borderRadius: '10px', padding: '6px 12px', color: '#6b7280', fontSize: '12px', fontWeight: '700', cursor: 'pointer', textTransform: 'uppercase', fontFamily: 'inherit' }}>Salir</button>
        </div>
      </div>

      <div style={{ padding: '18px', maxWidth: '480px', margin: '0 auto' }}>

        {/* Day Banner */}
        <div style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.03))', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '18px', padding: '18px 20px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '48px', height: '48px', background: 'rgba(239,68,68,0.15)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>📅</div>
          <div>
            <div style={{ color: '#6b7280', fontSize: '10px', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px' }}>Hoy es {diaHoy}</div>
            <div style={{ color: '#fff', fontSize: '15px', fontWeight: '800' }}>
              {ejerciciosHoy.length > 0 ? `${ejerciciosHoy.length} ejercicio${ejerciciosHoy.length > 1 ? 's' : ''} programado${ejerciciosHoy.length > 1 ? 's' : ''}` : 'Sin ejercicios — ¡día libre! 😴'}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '6px', background: '#16171f', border: '1px solid #1e2030', borderRadius: '16px', padding: '5px', marginBottom: '18px' }}>
          {[
            { id: 'rutina', label: 'Rutina', icon: '🏋️' },
            { id: 'ejercicios', label: 'Mis Ejercicios', icon: '📋' },
            { id: 'historial', label: 'Historial', icon: '📊' },
            { id: 'ranking', label: 'Ranking', icon: '🏆' },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', padding: '8px 4px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.3px', fontFamily: 'inherit', transition: 'all 0.2s', background: activeTab === tab.id ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'transparent', color: activeTab === tab.id ? '#fff' : '#6b7280' }}>
              <span style={{ fontSize: '16px' }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ═══ TAB: RUTINA ═══ */}
        {activeTab === 'rutina' && (
          <>
            {misEjercicios.length === 0 ? (
              <div style={card({ textAlign: 'center', padding: '40px 20px' })}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
                <p style={{ color: '#9ca3af', fontSize: '15px', fontWeight: '700', margin: '0 0 16px' }}>Aún no tienes ejercicios</p>
                <button onClick={() => setActiveTab('ejercicios')} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', borderRadius: '12px', padding: '12px 20px', color: '#fff', fontSize: '13px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', fontFamily: 'inherit' }}>
                  Crear mis ejercicios →
                </button>
              </div>
            ) : (
              <>
                <div style={card()}>
                  <div style={sectionLabel}><span>➕</span> Registrar Serie</div>
                  <form onSubmit={handleGuardarSerie} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', color: '#6b7280', fontSize: '11px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>Ejercicio</label>
                      <select value={selectedEjercicio} onChange={e => setSelectedEjercicio(e.target.value)}
                        style={{ width: '100%', background: '#0d0e14', border: '1px solid #2a2b35', borderRadius: '12px', padding: '12px 14px', color: '#fff', fontSize: '14px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}>
                        {ejerciciosHoy.length > 0 && <optgroup label={`— Hoy (${diaHoy}) —`}>{ejerciciosHoy.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}</optgroup>}
                        {misEjercicios.filter(e => !e.dias?.includes(diaHoy)).length > 0 && <optgroup label="— Otros días —">{misEjercicios.filter(e => !e.dias?.includes(diaHoy)).map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}</optgroup>}
                      </select>
                    </div>
                    {ultimoPropio && (
                      <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '12px', padding: '11px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '18px' }}>⚡</span>
                        <div>
                          <div style={{ color: '#6b7280', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Tu PR anterior</div>
                          <div style={{ color: '#f59e0b', fontSize: '15px', fontWeight: '800' }}>{ultimoPropio.peso}kg × {ultimoPropio.repeticiones} reps</div>
                        </div>
                      </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {[{ label: 'Peso (kg)', val: peso, set: setPeso, step: 'any' }, { label: 'Reps', val: reps, set: setReps, step: '1' }].map(({ label, val, set, step }) => (
                        <div key={label}>
                          <label style={{ display: 'block', color: '#6b7280', fontSize: '11px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>{label}</label>
                          <input type="number" step={step} placeholder="0" value={val} onChange={e => set(e.target.value)}
                            style={{ width: '100%', background: '#0d0e14', border: '1px solid #2a2b35', borderRadius: '12px', padding: '14px', color: '#fff', fontSize: '28px', fontWeight: '900', textAlign: 'center', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
                        </div>
                      ))}
                    </div>
                    <button type="submit" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', borderRadius: '14px', padding: '15px', color: '#fff', fontSize: '14px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'inherit' }}>
                      💾 Guardar Serie
                    </button>
                  </form>
                </div>

                <div style={card()}>
                  <div style={{ ...sectionLabel, justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span>🔥</span> Series de Hoy</div>
                    {seriesHoy.length > 0 && <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: '20px', padding: '2px 10px', fontSize: '12px' }}>{seriesHoy.length}</span>}
                  </div>
                  {seriesHoy.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '20px', color: '#4b5563', fontSize: '14px' }}>
                      <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏋️</div>Nada registrado hoy. ¡A levantar!
                    </div>
                  ) : (
                    seriesHoy.map(row => {
                      const ant = historial.find(r => r.ejercicio_nombre === row.ejercicio_nombre && r.id !== row.id);
                      const trend = ant ? (row.peso > ant.peso ? '📈' : row.peso < ant.peso ? '📉' : '➡️') : null;
                      return (
                        <div key={row.id} style={{ background: '#0d0e14', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: '700', color: '#e5e7eb' }}>{row.ejercicio_nombre}</div>
                            {ant && <div style={{ fontSize: '11px', color: '#4b5563', marginTop: '2px' }}>Ant: {ant.peso}kg × {ant.repeticiones}</div>}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: '18px', fontWeight: '900', color: '#ef4444' }}>{row.peso}kg</span>
                              <span style={{ fontSize: '13px', color: '#6b7280' }}> × {row.repeticiones}</span>
                            </div>
                            {trend && <span style={{ fontSize: '16px' }}>{trend}</span>}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </>
        )}

        {/* ═══ TAB: MIS EJERCICIOS ═══ */}
        {activeTab === 'ejercicios' && (
          <>
            <button onClick={() => setShowModalEjercicio(true)}
              style={{ width: '100%', background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none', borderRadius: '14px', padding: '15px', color: '#fff', fontSize: '14px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'inherit', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              ➕ Crear Nuevo Ejercicio
            </button>

            {misEjercicios.length === 0 ? (
              <div style={card({ textAlign: 'center', padding: '40px 20px' })}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>Aún no tienes ejercicios.<br />Crea el primero arriba. 💪</p>
              </div>
            ) : (
              DIAS.map(dia => {
                const ejerciciosDia = misEjercicios.filter(e => e.dias?.includes(dia));
                if (ejerciciosDia.length === 0) return null;
                return (
                  <div key={dia} style={card()}>
                    <div style={{ ...sectionLabel, textTransform: 'capitalize' }}>
                      <span>{dia === diaHoy ? '🔴' : '⚪'}</span>
                      {dia} {dia === diaHoy && <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: '10px', padding: '2px 8px', borderRadius: '10px' }}>HOY</span>}
                    </div>
                    {ejerciciosDia.map(e => (
                      <div key={e.id} style={{ background: '#0d0e14', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#e5e7eb' }}>{e.nombre}</div>
                          {e.grupo_muscular && <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>{e.grupo_muscular}</div>}
                        </div>
                        <button onClick={() => handleEliminarEjercicio(e.id)} style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', borderRadius: '8px', padding: '6px 10px', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>🗑️</button>
                      </div>
                    ))}
                  </div>
                );
              })
            )}
          </>
        )}

        {/* ═══ TAB: HISTORIAL ═══ */}
        {activeTab === 'historial' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
              {[
                { label: 'Total Series', value: historial.length, icon: '📋', color: '#3b82f6' },
                { label: 'Volumen Total', value: Math.round(historial.reduce((s, r) => s + r.peso * r.repeticiones, 0) / 1000) + 'k kg', icon: '⚡', color: '#f59e0b' },
              ].map(({ label, value, icon, color }) => (
                <div key={label} style={{ background: '#16171f', border: '1px solid #1e2030', borderRadius: '16px', padding: '16px' }}>
                  <div style={{ fontSize: '22px', marginBottom: '6px' }}>{icon}</div>
                  <div style={{ fontSize: '22px', fontWeight: '900', color }}>{value}</div>
                  <div style={{ fontSize: '11px', color: '#6b7280', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{label}</div>
                </div>
              ))}
            </div>
            <div style={card()}>
              <div style={sectionLabel}><span>📊</span> Mis Registros</div>
              {historial.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: '#4b5563', fontSize: '14px' }}>Sin registros aún. ¡A levantar!</div>
              ) : (
                historial.map(row => (
                  <div key={row.id} style={{ background: '#0d0e14', borderRadius: '12px', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#e5e7eb' }}>{row.ejercicio_nombre}</div>
                      <div style={{ fontSize: '11px', color: '#4b5563', marginTop: '2px' }}>
                        {new Date(row.creado_en).toLocaleDateString('es', { day: '2-digit', month: 'short' })} · {new Date(row.creado_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div>
                      <span style={{ fontSize: '17px', fontWeight: '900', color: '#ef4444' }}>{row.peso}kg</span>
                      <span style={{ fontSize: '13px', color: '#6b7280' }}> × {row.repeticiones}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ═══ TAB: RANKING ═══ */}
        {activeTab === 'ranking' && (
          <>
            <div style={card()}>
              <div style={sectionLabel}><span>🌍</span> Ranking Global por Ejercicio</div>
              <p style={{ color: '#6b7280', fontSize: '13px', margin: '0 0 14px' }}>Selecciona un ejercicio para ver quién levanta más en el mundo.</p>
              <select value={rankingEjercicio} onChange={e => { setRankingEjercicio(e.target.value); fetchRankingPorEjercicio(e.target.value); }}
                style={{ width: '100%', background: '#0d0e14', border: '1px solid #2a2b35', borderRadius: '12px', padding: '12px 14px', color: rankingEjercicio ? '#fff' : '#6b7280', fontSize: '14px', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: '16px' }}>
                <option value="">— Selecciona un ejercicio —</option>
                {todosNombresEjercicios.map(n => <option key={n} value={n}>{n}</option>)}
              </select>

              {loadingRanking ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>Cargando...</div>
              ) : rankingEjercicio && rankingData.length > 0 ? (
                <div>
                  {rankingData.map(([uid, pr], i) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    const isMe = uid === session.user.id;
                    const nombre = perfiles[uid] || `Gymbro #${i + 1}`;
                    const maxPr = rankingData[0][1];
                    return (
                      <div key={uid} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: isMe ? 'rgba(239,68,68,0.08)' : '#0d0e14', border: isMe ? '1px solid rgba(239,68,68,0.2)' : '1px solid transparent', borderRadius: '12px', padding: '12px 14px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '22px', flexShrink: 0 }}>{medals[i] || `#${i + 1}`}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
                            <span style={{ fontWeight: '800', fontSize: '14px', color: isMe ? '#ef4444' : USER_COLORS[i % USER_COLORS.length] }}>{nombre}</span>
                            {isMe && <span style={{ fontSize: '10px', background: 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: '6px', padding: '2px 6px', fontWeight: '700' }}>TÚ</span>}
                          </div>
                          <div style={{ background: '#1e2030', borderRadius: '4px', height: '4px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${(pr / maxPr) * 100}%`, background: isMe ? '#ef4444' : USER_COLORS[i % USER_COLORS.length], borderRadius: '4px' }} />
                          </div>
                        </div>
                        <span style={{ fontSize: '18px', fontWeight: '900', color: isMe ? '#ef4444' : '#9ca3af', flexShrink: 0 }}>{pr}kg</span>
                      </div>
                    );
                  })}
                </div>
              ) : rankingEjercicio ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#4b5563', fontSize: '14px' }}>Sin datos para este ejercicio aún.</div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}