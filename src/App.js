import React, { useState, useMemo } from 'react';
import {
  Calendar, Users, MessageCircle, BookOpen,
  Trophy, Bell, Search, X, MapPin, Clock, Bookmark,
} from 'lucide-react';





// ── Brand tokens ──────────────────────────────────────────────────────────────
const B = {
  nesta:       '#b69088',
  nestaDark:   '#7a4e48',
  nestaLight:  '#f2e8e5',
  charcoal:    '#2d2420',
  muted:       '#8a7572',
  mutedLight:  '#d4c0bc',
  cream:       '#faf7f5',
  white:       '#ffffff',
  conflict:    '#d07060',
  conflictBg:  '#fff9f8',
  conflictTxt: '#c06050',
};

// ── Session-type chip styles ──────────────────────────────────────────────────
const CHIP = {
  Keynote:    { bg: '#fdf0ee', color: '#9e5e54' },
  Workshop:   { bg: '#f1e4ff', color: '#9b5de5' },
  Panel:      { bg: '#edf5e8', color: '#3d7040' },
  Talk:       { bg: '#faf3e5', color: '#7a6030' },
  Networking: { bg: '#f4f1f4', color: '#876f8f' },
};

const FILTERS = ['All', 'Keynote', 'Workshop', 'Panel', 'Talk', 'Networking'];

// ── Agenda data ───────────────────────────────────────────────────────────────
// Add a second session at 3:30 PM to demonstrate conflict detection.
// Replace / extend this array with your real data.
const AGENDA = [
  {
    id: 1, type: 'Keynote', status: 'past',
    title: 'Welcome & Opening',
    time: '2:00 PM – 2:30 PM',
    speaker: 'Mahsa Rezaei',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'The official opening of Her Career Conference 2026. Welcome remarks and launch of the program.',
    relevantFor: 'All attendees — mandatory opening session',
  },
  {
    id: 2, type: 'Talk', status: 'live',
    title: 'App Launch — Nesta',
    time: '2:30 PM – 2:45 PM',
    speaker: 'TBD',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'Official launch of Nesta, the AI platform for the Nest ecosystem. Attendees are introduced to Nesta and prompted to start using her during the conference.',
    relevantFor: 'All attendees — this is the moment Nesta goes live',
  },
  {
    id: 3, type: 'Workshop', status: 'next',
    title: 'BrainDate with Prisca Onyebuchi',
    time: '2:45 PM – 3:15 PM',
    speaker: 'Prisca Onyebuchi',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'Interactive session for networking and peer learning. (TBD)',
    relevantFor: 'All attendees — interactive format, good for networking and peer learning',
  },
  {
    id: 4, type: 'Break', status: 'next',
    title: '15 min Break',
    time: '3:15 PM – 3:30 PM',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'No speaker. Attendees free to network, use Nesta, or visit sponsor tables.',
    relevantFor: 'All attendees',
  },
  // ── Two sessions at 3:30 PM → conflict banner ─────────────────────────────
  { id: 5, type: 'Panel', status: 'next',
    title: "The Future of Work Wasn't Built for Women — So How Do We Win?",
    time: '3:30 PM – 4:15 PM',
    speaker: 'Lin Sok · Dominique Pirolo · Samantha Bateman',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: "The future of work is being shaped by AI, automation, and evolving hiring systems — but not all voices are being considered equally. For many women — especially those navigating career gaps, transitions, or systemic barriers — the question is not just how to adapt, but how to stay visible, relevant, and competitive in a system that was not designed with them in mind. The panel unpacks what is actually broken in today's hiring and workplace systems, how AI and data are reshaping opportunity and bias, what women need to understand now to stay ahead, and how to position yourself to win on your own terms. This is not an inspiration panel — it is a reality check and a strategy session.",
    relevantFor: 'All attendees — especially women navigating career transitions, returning to work, or facing systemic barriers. Highly relevant to both HerTechReady (employment) and HerTechTable (self-employment) tracks.',
  },
  {
    id: 6, type: 'Networking', status: 'next',
    title: 'Networking Session',
    time: '4:15 PM – 4:45 PM',
    speaker: 'All Partners',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'Open networking to connect with mentors, partners and speakers.',
    relevantFor: 'All attendees',
  },
  {
    id: 7, type: 'Keynote', status: 'next',
    title: 'Closing Keynote & Group Photo',
    time: '4:45 PM – 5:00 PM',
    speaker: 'All Partners',
    room: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'Closing remarks, celebration of the day, and group photo.',
    relevantFor: 'All attendees',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const startOf = (timeRange) => timeRange.split(' – ')[0].trim();

// ── App root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,    setScreen]    = useState('agenda');
  const [filter,    setFilter]    = useState('All');
  const [bookmarks, setBookmarks] = useState(new Set());
  const [selected,  setSelected]  = useState(null);

  const toggleBookmark = (e, id) => {
    e.stopPropagation();
    setBookmarks(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const [currentTime, setCurrentTime] = useState(new Date());

React.useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(new Date());
  }, 60000); // 60 segundos
  return () => clearInterval(timer);
}, []);

// Función para verificar si una sesión ocurre "ahora" en Montreal
const isSessionLive = (timeRange) => {
  try {
    const [startStr, endStr] = timeRange.split(' – ');
    
    // Obtener hora actual en Montreal
    const mtlNow = new Date(new Date().toLocaleString("en-US", {timeZone: "America/Montreal"}));
    
    const parseTime = (str) => {
      const [time, modifier] = str.split(' ');
      let [hours, minutes] = time.split(':');
      if (hours === '12') hours = '00';
      if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
      
      const d = new Date(mtlNow);
      d.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
      return d;
    };

    const start = parseTime(startStr);
    const end = parseTime(endStr);

    return mtlNow >= start && mtlNow <= end;
  } catch (e) {
    return false;
  }
};

  // Filter → group by start-time string
// Filter → group by start-time string
  const grouped = useMemo(() => {
    const filtered = filter === 'All'
      ? AGENDA
      : AGENDA.filter(s => s.type === filter);
      
    const map = new Map();
    filtered.forEach(s => {
      // 1. Calculamos si la sesión está LIVE en tiempo real
      const live = isSessionLive(s.time);
      
      // 2. Lógica para determinar si ya pasó (opcional para el estilo visual)
      const mtlNow = new Date(new Date().toLocaleString("en-US", {timeZone: "America/Montreal"}));
      const [startStr] = s.time.split(' – ');
      
      const parseTime = (str) => {
        const [time, modifier] = str.split(' ');
        let [hours, minutes] = time.split(':');
        let h = parseInt(hours, 10);
        if (h === 12) h = 0;
        if (modifier === 'PM') h += 12;
        const d = new Date(mtlNow);
        d.setHours(h, parseInt(minutes, 10), 0, 0);
        return d;
      };

      const startTimeDate = parseTime(startStr);
      const isPast = !live && mtlNow > startTimeDate;

      // Creamos el objeto de sesión con el status actualizado dinámicamente
      const sessionWithStatus = { 
        ...s, 
        status: live ? 'live' : (isPast ? 'past' : 'next')
      };

      const key = startOf(s.time);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(sessionWithStatus);
    });
    return Array.from(map.entries());
  }, [filter, currentTime]); // Se recalcula cada minuto gracias a currentTime, [filter, currentTime]); // Se recalcula cuando cambia el filtro o el minuto

  return (
    <div style={{ minHeight: '100vh', background: '#f1e8e3', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <div style={{ maxWidth: 390, margin: '0 auto', background: B.cream, minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>

        {/* ── Header ── */}
        <AppHeader />

        {/* ── Screens ── */}
        <main style={{ flex: 1, overflowY: 'auto', paddingBottom: 90 }}>
          {screen === 'agenda' && (
            <AgendaScreen
              grouped={grouped}
              filter={filter}
              setFilter={setFilter}
              bookmarks={bookmarks}
              toggleBookmark={toggleBookmark}
              onSelect={setSelected}
            />
          )}
          {screen === 'speakers'  && <PlaceholderScreen icon={<Users   size={32} color={B.nesta} />} label="Speakers"  />}
          {screen === 'nesta'     && <PlaceholderScreen icon={<MessageCircle size={32} color={B.nesta} />} label="Nesta AI" />}
          {screen === 'resources' && <PlaceholderScreen icon={<BookOpen size={32} color={B.nesta} />} label="Resources" />}
          {screen === 'showcase'  && <PlaceholderScreen icon={<Trophy   size={32} color={B.nesta} />} label="Showcase"  />}
        </main>

        {/* ── Session detail sheet ── */}
        {selected && (
          <DetailSheet
            session={selected}
            bookmarks={bookmarks}
            toggleBookmark={toggleBookmark}
            onClose={() => setSelected(null)}
          />
        )}

        {/* ── Nav bar ── */}
        <AppNav screen={screen} setScreen={setScreen} />
      </div>
    </div>
  );
}

// ── AppHeader ─────────────────────────────────────────────────────────────────
function AppHeader() {
  return (
    <header style={{
      background: B.cream,
      padding: '10px 18px 9px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      borderBottom: '0.5px solid rgba(182,144,136,0.3)',
      position: 'sticky', top: 0, zIndex: 30,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <NestaLogo size={30} />
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: B.nesta, lineHeight: '1.2' }}>Nesta</div>
          <div style={{ fontSize: 9, fontStyle: 'italic', color: B.muted, lineHeight: '1.3', marginTop: 1 }}>Her Future, Guided.</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <Bell   size={19} color={B.mutedLight} />
      </div>
    </header>
  );
}

// ── NestaLogo (real SVG mark) ─────────────────────────────────────────────────
function NestaLogo({ size = 30 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size} height={size}
      viewBox="0 0 384 384"
      preserveAspectRatio="xMidYMid meet"
      aria-label="Nesta logo"
    >
      <defs>
        <clipPath id="nc1"><path d="M.609 166.41h296.86v78.7H.609Z" clipRule="nonzero"/></clipPath>
        <clipPath id="nc2"><path d="M.609.41h296.766V79H.609Z"       clipRule="nonzero"/></clipPath>
        <clipPath id="nc3"><rect width="298" height="80"/></clipPath>
        <clipPath id="nc4"><rect width="298" height="295"/></clipPath>
      </defs>
      <g transform="translate(43 44)">
        <g clipPath="url(#nc4)">
          {/* Arc (nest) */}
          <g clipPath="url(#nc1)">
            <g transform="translate(0 166)">
              <g clipPath="url(#nc3)">
                <g clipPath="url(#nc2)">
                  <path
                    fill="#b69088"
                    d="M297.375 1.762C293.707 7.86 289.551 13.598 284.902 18.98c-2.293 2.73-4.735 5.328-7.223 7.906l-.926.965-.961.926-1.937 1.848-.973.926-.992.906-1.988 1.816C258.996 43.95 247.051 52.094 234.066 58.711 208.063 72.082 178.512 79.016 148.996 78.984c-29.516-.031-59.059-6.938-85.047-20.281C50.969 52.082 39.027 43.941 28.121 34.273l-1.992-1.816-.992-.906-.973-.926-1.934-1.848a95.15 95.15 0 0 1-.965-.926l-.926-.965-1.848-1.937a104.97 104.97 0 0 1-1.789-1.996 105.38 105.38 0 0 1-1.746-2.008c-5.652-5.379-9.813-11.113-13.488-17.2l1.304-1.312C11.68 10.016 22.266 18.516 33.68 25.984c11.367 7.508 23.363 13.832 35.984 18.97 3.137 1.28 6.309 2.48 9.516 3.6 3.203 1.117 6.422 2.172 9.652 3.164 6.496 1.95 13.074 3.578 19.738 4.891C121.922 59.203 135.395 60.5 148.996 60.5c13.598 0 27.074-1.297 40.422-3.891 6.648-1.313 13.227-2.942 19.742-4.895 3.246-.972 6.469-2.027 9.664-3.164 3.195-1.136 6.371-2.336 9.527-3.601 12.613-5.137 24.598-11.457 35.957-18.965C275.727 18.508 286.313 9.996 296.066.453Z"
                  />
                </g>
              </g>
            </g>
          </g>
          {/* N letterform */}
          <g fill="#b69088">
            <g transform="translate(72.928 230.682)">
              <path d="M107.11-147.61h28.171V0H108.14L45.031-96.625V0H16.86v-147.61h26.937l63.313 96.828Z"/>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

// ── AgendaScreen ──────────────────────────────────────────────────────────────
// ── AgendaScreen ──────────────────────────────────────────────────────────────
function AgendaScreen({ grouped, filter, setFilter, bookmarks, toggleBookmark, onSelect }) {
  return (
    <div style={{ padding: '14px 16px 0' }}>

      {/* Filter chips */}
      <div style={{
        display: 'flex', gap: 6,
        overflowX: 'auto', paddingBottom: 4,
        marginBottom: 14, scrollbarWidth: 'none',
      }}>
        {FILTERS.map(f => {
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                flexShrink: 0,
                padding: '5px 13px',
                borderRadius: 16,
                border: `0.5px solid ${active ? B.nesta : 'rgba(182,144,136,0.35)'}`,
                background: active ? B.nesta : 'transparent',
                color: active ? B.white : B.muted,
                fontSize: 10, fontWeight: 600,
                cursor: 'pointer', lineHeight: '1.4',
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      {/* Time blocks */}
      {grouped.map(([startTime, sessions]) => {
        // --- DEFINICIÓN DE VARIABLES DENTRO DEL MAP PARA EVITAR ERRORES ---
        const isLive = sessions.some(s => s.status === 'live'); 
        const isPast = sessions.every(s => s.status === 'past');
        const isConflict = sessions.length > 1;
        
        return (
          <div key={startTime} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
              {isLive && (
                <>
                  <div style={{ 
                    width: 8, height: 8, borderRadius: '50%', 
                    background: B.nesta,
                    animation: 'pulse 2s infinite' 
                  }} />
                  <span style={{ fontSize: 10, fontWeight: 800, color: B.nesta }}>LIVE NOW</span>
                </>
              )}
              <span style={{
                fontSize: 11, fontWeight: 600,
                color: isLive ? B.nesta : isPast ? '#c0aeaa' : '#5a4a46',
              }}>
                {sessions[0].time}
              </span>
              
              {isConflict && (
                <div style={{
                  marginLeft: 'auto',
                  display: 'flex', alignItems: 'center', gap: 4,
                  background: '#fff5f3', padding: '2px 8px', borderRadius: 10,
                  border: '0.5px solid rgba(200,90,70,0.3)',
                }}>
                  <span style={{ fontSize: 9, color: B.conflictTxt, fontWeight: 700 }}>
                    ⚠ Scheduling conflict
                  </span>
                </div>
              )}
            </div>

            {/* Renderizado condicional basado en conflicto */}
            {isConflict ? (
              <ConflictBlock
                sessions={sessions}
                bookmarks={bookmarks}
                toggleBookmark={toggleBookmark}
                onSelect={onSelect}
              />
            ) : (
              sessions.map(s => (
                <SessionCard
                  key={s.id}
                  session={s}
                  bookmarked={bookmarks.has(s.id)}
                  onBookmark={(e) => toggleBookmark(e, s.id)}
                  onSelect={() => onSelect(s)}
                />
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── ConflictBlock ─────────────────────────────────────────────────────────────
function ConflictBlock({ sessions, bookmarks, toggleBookmark, onSelect }) {
  return (
    <div style={{
      background: B.conflictBg, borderRadius: 14,
      border: '0.5px solid rgba(200,90,70,0.3)',
      borderLeft: `3px solid ${B.conflict}`,
      overflow: 'hidden',
    }}>
      {/* Banner */}
      <div style={{
        padding: '6px 12px',
        background: 'rgba(208,112,96,0.07)',
        borderBottom: '0.5px solid rgba(200,90,70,0.2)',
        fontSize: 10, color: B.conflictTxt, fontWeight: 600,
      }}>
        {sessions.length} sessions at the same time — pick one
      </div>
      {/* Side-by-side grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {sessions.map((s, i) => (
          <div
            key={s.id}
            onClick={() => onSelect(s)}
            style={{
              padding: '10px 11px',
              borderRight: i < sessions.length - 1 ? '0.5px solid rgba(200,90,70,0.15)' : 'none',
              cursor: 'pointer',
            }}
          >
            <TypeChip type={s.type} />
            <div style={{ fontSize: 11, fontWeight: 600, color: B.charcoal, lineHeight: 1.35, margin: '5px 0 4px' }}>
              {s.title}
            </div>
            <div style={{ fontSize: 9, color: B.muted, marginBottom: 2 }}>{s.where}</div>
            <div style={{ fontSize: 9, color: B.muted, marginBottom: 6 }}>{s.speaker}</div>
            <button
              onClick={(e) => toggleBookmark(e, s.id)}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 3 }}
            >
              <Bookmark
                size={13}
                color={bookmarks.has(s.id) ? B.nesta : B.mutedLight}
                fill={bookmarks.has(s.id) ? B.nesta : 'none'}
              />
              <span style={{ fontSize: 9, color: bookmarks.has(s.id) ? B.nesta : '#b0a09e' }}>
                {bookmarks.has(s.id) ? 'Saved' : 'Save'}
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SessionCard ───────────────────────────────────────────────────────────────
function SessionCard({ session, bookmarked, onBookmark, onSelect }) {
  const isLive = session.status === 'live';
  const isPast = session.status === 'past';

  return (
    <div
      onClick={onSelect}
      style={{
        padding: '11px 13px',
        background: isLive ? '#fffaf9' : B.white,
        borderRadius: 14,
        border: `0.5px solid ${isLive ? 'rgba(182,144,136,0.5)' : 'rgba(182,144,136,0.2)'}`,
        ...(isLive ? { borderLeft: `3px solid ${B.nesta}` } : {}),
        opacity: isPast ? 0.65 : 1,
        marginBottom: 8,
        cursor: 'pointer',
      }}
    >
      {/* Top row: only chip */}
<div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 6 }}>
  <TypeChip type={session.type} />
</div>

      {/* Title */}
      <div style={{
        fontSize: 12, fontWeight: 600, lineHeight: 1.4, marginBottom: 6,
        color: isPast ? B.muted : B.charcoal,
      }}>
        {session.title}
      </div>

      {/* Bottom row: room + speaker mejorado */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start', 
        gap: '16px', 
        marginTop: '8px' 
      }}>
        {/* Contenedor de la dirección */}
        <span style={{ 
          fontSize: 10, 
          color: B.muted, 
          flex: 1, // Toma el espacio disponible
          lineHeight: '1.4'
        }}>
          {session.where}
        </span>
        
        {/* Contenedor del Speaker (Ajustado) */}
        {session.speaker && session.speaker !== 'None' && (
          <span style={{ 
            fontSize: 10, 
            color: B.muted, 
            textAlign: 'right',
            fontWeight: 500,
            flex: 1, // También le damos flexibilidad
            lineHeight: '1.4',
            wordBreak: 'break-word', // Rompe palabras si es necesario
            overflowWrap: 'break-word' // Asegura que no se salga del recuadro
          }}>
            {session.speaker}
          </span>
        )}
      </div>
    </div>
  );
}

// ── TypeChip ──────────────────────────────────────────────────────────────────
function TypeChip({ type }) {
  const c = CHIP[type] || { bg: B.nestaLight, color: B.nesta };
  return (
    <span style={{
      fontSize: 9, fontWeight: 700,
      padding: '2px 8px', borderRadius: 6,
      background: c.bg, color: c.color,
    }}>
      {type.toUpperCase()}
    </span>
  );
}

// ── DetailSheet ───────────────────────────────────────────────────────────────
function DetailSheet({ session, bookmarks, toggleBookmark, onClose }) {
  const bookmarked = bookmarks.has(session.id);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(45,36,32,0.3)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />
      {/* Sheet */}
      <div style={{
        position: 'relative', background: B.cream,
        width: '100%', maxWidth: 390,
        borderRadius: '32px 32px 0 0',
        padding: '28px 24px 48px',
        maxHeight: '85vh', overflowY: 'auto',
        animation: 'nestaSlideUp 0.28s ease',
      }}>
        {/* Handle */}
        <div style={{ width: 40, height: 4, background: B.mutedLight, borderRadius: 2, margin: '0 auto 24px' }} />

        {/* Close */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: 24, right: 24, border: 'none', background: 'transparent', cursor: 'pointer' }}
        >
          <X size={18} color={B.muted} />
        </button>

        <TypeChip type={session.type} />

        <h2 style={{ fontSize: 22, fontWeight: 700, color: B.charcoal, lineHeight: 1.3, margin: '16px 0 20px' }}>
          {session.title}
        </h2>

        {/* Time + Room */}
        <div style={{
          display: 'flex', gap: 20, flexWrap: 'wrap',
          padding: '14px 0',
          borderTop: '0.5px solid rgba(182,144,136,0.15)',
          borderBottom: '0.5px solid rgba(182,144,136,0.15)',
          marginBottom: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: B.muted }}>
            <Clock size={15} color={B.nesta} /> {session.time}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: B.muted }}>
            <MapPin size={15} color={B.nesta} /> {session.where}
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: B.nesta, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
            Session Details
          </div>
          <p style={{ fontSize: 13, color: B.muted, lineHeight: 1.6, margin: 0 }}>{session.description}</p>
        </div>

        {/* Relevant For */}
        <div style={{ background: B.white, borderRadius: 20, border: '0.5px solid rgba(182,144,136,0.2)', padding: '14px 16px', marginBottom: 24 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: B.nesta, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
            Relevant For
          </div>
          <p style={{ fontSize: 12, color: B.charcoal, fontWeight: 500, fontStyle: 'italic', margin: 0 }}>
            {session.relevantFor}
          </p>
        </div>

        {/* Bookmark CTA */}
        <button
          onClick={(e) => toggleBookmark(e, session.id)}
          style={{
            width: '100%', padding: 13, borderRadius: 12,
            background: bookmarked ? B.nesta : 'transparent',
            border: `0.5px solid ${bookmarked ? B.nesta : 'rgba(182,144,136,0.4)'}`,
            color: bookmarked ? B.white : B.muted,
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <Bookmark size={16} fill={bookmarked ? B.white : 'none'} color={bookmarked ? B.white : B.muted} />
          {bookmarked ? 'Saved to My Agenda' : 'Save to My Agenda'}
        </button>
      </div>
    </div>
  );
}

// ── AppNav ────────────────────────────────────────────────────────────────────
function AppNav({ screen, setScreen }) {
  return (
    <nav style={{
      position: 'fixed', bottom: 0,
      left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390,
      background: B.white,
      borderTop: '0.5px solid rgba(182,144,136,0.25)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-around',
      padding: '9px 8px 16px',
      zIndex: 40,
    }}>
      <NavIcon active={screen === 'agenda'}     onClick={() => setScreen('agenda')}     icon={<Calendar  size={20}/>} label="Agenda"    />
      <NavIcon active={screen === 'speakers'}   onClick={() => setScreen('speakers')}   icon={<Users     size={20}/>} label="Speakers"  />

      {/* Nesta center orb */}
      <button
        onClick={() => setScreen('nesta')}
        style={{
          width: 44, height: 44, borderRadius: 22,
          background: screen === 'nesta' ? B.nestaDark : B.nesta,
          border: `3px solid ${B.cream}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginTop: -22, cursor: 'pointer',
          boxShadow: '0 4px 14px rgba(182,144,136,0.45)',
        }}
      >
        <MessageCircle size={20} color={B.white} />
      </button>

      <NavIcon active={screen === 'resources'}  onClick={() => setScreen('resources')}  icon={<BookOpen  size={20}/>} label="Resources" />
      <NavIcon active={screen === 'showcase'}   onClick={() => setScreen('showcase')}   icon={<Trophy    size={20}/>} label="Showcase"  />
    </nav>
  );
}

function NavIcon({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        border: 'none', background: 'transparent', cursor: 'pointer', padding: '0 4px',
        color: active ? B.nesta : B.mutedLight,
      }}
    >
      {icon}
      <span style={{
        fontSize: 8, fontWeight: 600,
        color: active ? B.nesta : B.mutedLight,
        textTransform: 'uppercase', letterSpacing: '0.05em',
      }}>
        {label}
      </span>
    </button>
  );
}

// ── PlaceholderScreen ─────────────────────────────────────────────────────────
function PlaceholderScreen({ icon, label }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 400, gap: 14 }}>
      {icon}
      <p style={{ color: B.muted, fontSize: 13, margin: 0 }}>{label} — coming soon</p>
    </div>
  );
}