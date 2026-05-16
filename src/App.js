import React, { useState, useMemo } from 'react';
import {
  Calendar, Users, MessageCircle, BookOpen,
  Trophy, Bell, X, MapPin, Clock, Bookmark, ExternalLink, ChevronRight,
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
  Break:      { bg: '#f5f5f5', color: '#9a9a9a' },
};

// ── Speaker-role badge styles ─────────────────────────────────────────────────
const ROLE_CHIP = {
  Host:                   { bg: '#fdf0ee', color: '#9e5e54' },
  Panelist:               { bg: '#edf5e8', color: '#3d7040' },
  'Workshop Facilitator': { bg: '#f1e4ff', color: '#9b5de5' },
  Speaker:                { bg: '#faf3e5', color: '#7a6030' },
  Closing:                { bg: '#f4f1f4', color: '#876f8f' },
};

const FILTERS = ['All', 'Keynote', 'Workshop', 'Panel', 'Talk', 'Networking'];

// ── Agenda data ───────────────────────────────────────────────────────────────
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
  {
    id: 5, type: 'Panel', status: 'next',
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
    speaker: 'Stefania Pecore',
    where: 'District 3 Innovation Centre, 1250 Rue Guy Suite #600, Montreal, QC',
    description: 'Closing remarks, celebration of the day, and group photo.',
    relevantFor: 'All attendees',
  },
];

// ── Speakers data ─────────────────────────────────────────────────────────────
// photo: set to '/photos/filename.jpg' once images are in /public
const SPEAKERS = [
  {
    id: 'mahsa',
    name: 'Mahsa Rezaei',
    role: 'Host',
    title: 'Founder, Intelligent Nest & MamaNest · Host, Her Career Conference 2026',
    photo: null,
    color: '#b69088',
    topics: ['Women in tech', 'Career transition', 'AI economy', 'Future of work'],
    whyItMatters: "The woman who built the ecosystem you're in today — ask her anything.",
    bio: 'Bio to be provided. Mahsa is the founder of Intelligent Nest and MamaNest, and the host of Her Career Conference 2026. If you have questions about the Intelligent Nest or MamaNest programs, she is the right person to connect with.',
    session: 'Welcome & Opening — May 30, 2:00–2:30 PM',
    sessionId: 1,
    linkedin: null,
  },
  {
    id: 'tbd',
    name: 'App Launch Speaker',
    role: 'Speaker',
    title: 'To be confirmed',
    photo: null,
    color: '#d4c0bc',
    topics: ['Nesta AI platform', 'Career guidance'],
    whyItMatters: 'Introducing the tool that will guide your career from today forward.',
    bio: 'Speaker name and bio to be confirmed closer to the event.',
    session: 'App Launch — Nesta · May 30, 2:30–2:45 PM',
    sessionId: 2,
    linkedin: null,
  },
  {
    id: 'prisca',
    name: 'Prisca Onyebuchi',
    role: 'Workshop Facilitator',
    title: 'To be confirmed',
    photo: null,
    color: '#876f8f',
    topics: ['To be confirmed'],
    whyItMatters: 'A hands-on session to connect, learn from peers, and leave with real insights.',
    bio: 'Full bio to be provided.',
    session: 'BrainDate · May 30, 2:45–3:15 PM',
    sessionId: 3,
    linkedin: null,
  },
  {
    id: 'lin',
    name: 'Lin Sok',
    role: 'Panelist',
    title: 'To be confirmed',
    photo: null,
    color: '#9b5de5',
    topics: ['Systemic barriers', 'AI & hiring bias', 'Career positioning'],
    whyItMatters: "If the system wasn't built for you, this session teaches you how to win anyway.",
    bio: 'Full bio to be provided. Panel focus: systemic barriers, AI and hiring bias, and career positioning for women navigating career gaps or transitions — both employment and self-employment tracks.',
    session: "Panel: The Future of Work · May 30, 3:30–4:15 PM",
    sessionId: 5,
    linkedin: null,
  },
  {
    id: 'dominique',
    name: 'Dominique Pirolo',
    role: 'Panelist',
    title: 'To be confirmed',
    photo: null,
    color: '#4d675c',
    topics: ['Systemic barriers', 'AI & hiring bias', 'Career positioning'],
    whyItMatters: 'Real talk about broken systems — and the strategies women use to navigate them.',
    bio: 'Full bio to be provided. Panel focus: systemic barriers, AI and hiring bias, and career positioning for women navigating career gaps or transitions — both employment and self-employment tracks.',
    session: "Panel: The Future of Work · May 30, 3:30–4:15 PM",
    sessionId: 5,
    linkedin: null,
  },
  {
    id: 'samantha',
    name: 'Samantha Bateman',
    role: 'Panelist',
    title: 'To be confirmed',
    photo: null,
    color: '#af9caf',
    topics: ['Systemic barriers', 'AI & hiring bias', 'Career positioning'],
    whyItMatters: 'Learn how women are reshaping what winning looks like — on their own terms.',
    bio: 'Full bio to be provided. Panel focus: systemic barriers, AI and hiring bias, and career positioning for women navigating career gaps or transitions — both employment and self-employment tracks.',
    session: "Panel: The Future of Work · May 30, 3:30–4:15 PM",
    sessionId: 5,
    linkedin: null,
  },
  {
    id: 'stefania',
    name: 'Stefania Pecore',
    role: 'Closing',
    title: 'AI Expert & Strategy Development Partner · General Director, Women Techmakers Montréal',
    photo: null,
    color: '#94aa82',
    topics: ['Responsible AI', 'AI ethics', 'Women in tech', 'Data governance', 'NLP'],
    whyItMatters: 'A living proof that ethical AI and women\'s leadership belong in the same sentence.',
    bio: 'Stefania is a recognized leader in inclusive communication and responsible AI, whose career began with the introduction of the first AI and automatic translation subject at an Italian university. After earning her master\'s and Ph.D. in Computer Science, she applied her expertise in NLP and AI across diverse industries, from education to video games.\n\nShe is a driving force behind implementing Data Governance frameworks and AI ethics principles in enterprise strategies, often guided by UNESCO recommendations. A passionate advocate for empowering women in tech, Stefania is an ambassador for Women Techmakers, Women in AI, and Women in Games, and serves as Executive Director for Women Techmakers Montréal — growing it from 150 to over 400 attendees with 30 volunteers and several community partners.\n\nHer commitment to ethical AI led to her appointment as AI Expert for UNESCO\'s Women4Ethical AI program and her election as Ethical AI Expert Without Borders. Today, she supports founders through Don\'t Tech Stress and co-organises AI Tinkerers Montreal.',
    session: 'Closing Keynote & Group Photo · May 30, 4:45–5:00 PM',
    sessionId: 7,
    linkedin: null,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const startOf = (timeRange) => timeRange.split(' – ')[0].trim();

const initials = (name) =>
  name === 'App Launch Speaker' ? '?' :
  name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

// ── App root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,          setScreen]          = useState('agenda');
  const [filter,          setFilter]          = useState('All');
  const [bookmarks,       setBookmarks]       = useState(new Set());
  const [selected,        setSelected]        = useState(null);
  const [selectedSpeaker, setSelectedSpeaker] = useState(null);
  const [currentTime,     setCurrentTime]     = useState(new Date());

  const toggleBookmark = (e, id) => {
    e.stopPropagation();
    setBookmarks(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const isSessionLive = (timeRange) => {
    try {
      const [startStr, endStr] = timeRange.split(' – ');
      const mtlNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Montreal' }));
      const parseTime = (str) => {
        const [time, modifier] = str.split(' ');
        let [hours, minutes] = time.split(':');
        if (hours === '12') hours = '00';
        if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
        const d = new Date(mtlNow);
        d.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        return d;
      };
      return mtlNow >= parseTime(startStr) && mtlNow <= parseTime(endStr);
    } catch { return false; }
  };

  const grouped = useMemo(() => {
    const filtered = filter === 'All' ? AGENDA : AGENDA.filter(s => s.type === filter);
    const map = new Map();
    filtered.forEach(s => {
      const live = isSessionLive(s.time);
      const mtlNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Montreal' }));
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
      const startTimeDate = parseTime(s.time.split(' – ')[0]);
      const isPast = !live && mtlNow > startTimeDate;
      const sessionWithStatus = { ...s, status: live ? 'live' : (isPast ? 'past' : 'next') };
      const key = startOf(s.time);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(sessionWithStatus);
    });
    return Array.from(map.entries());
  }, [filter, currentTime]);

  return (
    <div style={{ minHeight: '100vh', background: '#f1e8e3', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      <div style={{ maxWidth: 390, margin: '0 auto', background: B.cream, minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>

        <AppHeader />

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
          {screen === 'speakers' && (
            <SpeakersScreen speakers={SPEAKERS} onSelect={setSelectedSpeaker} />
          )}
          {screen === 'nesta'     && <PlaceholderScreen icon={<MessageCircle size={32} color={B.nesta} />} label="Nesta AI" />}
          {screen === 'resources' && <PlaceholderScreen icon={<BookOpen size={32} color={B.nesta} />}      label="Resources" />}
          {screen === 'showcase'  && <PlaceholderScreen icon={<Trophy size={32} color={B.nesta} />}        label="Showcase" />}
        </main>

        {selected && (
          <DetailSheet session={selected} bookmarks={bookmarks} toggleBookmark={toggleBookmark} onClose={() => setSelected(null)} />
        )}

        {selectedSpeaker && (
          <SpeakerDetailSheet speaker={selectedSpeaker} onClose={() => setSelectedSpeaker(null)} />
        )}

        <AppNav screen={screen} setScreen={setScreen} />
      </div>
    </div>
  );
}

// ── AppHeader ─────────────────────────────────────────────────────────────────
function AppHeader() {
  return (
    <header style={{
      background: B.cream, padding: '10px 18px 9px',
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
      <Bell size={19} color={B.mutedLight} />
    </header>
  );
}

// ── NestaLogo ─────────────────────────────────────────────────────────────────
function NestaLogo({ size = 30 }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 384 384" preserveAspectRatio="xMidYMid meet" aria-label="Nesta logo">
      <defs>
        <clipPath id="nc1"><path d="M.609 166.41h296.86v78.7H.609Z" clipRule="nonzero"/></clipPath>
        <clipPath id="nc2"><path d="M.609.41h296.766V79H.609Z" clipRule="nonzero"/></clipPath>
        <clipPath id="nc3"><rect width="298" height="80"/></clipPath>
        <clipPath id="nc4"><rect width="298" height="295"/></clipPath>
      </defs>
      <g transform="translate(43 44)">
        <g clipPath="url(#nc4)">
          <g clipPath="url(#nc1)">
            <g transform="translate(0 166)">
              <g clipPath="url(#nc3)">
                <g clipPath="url(#nc2)">
                  <path fill="#b69088" d="M297.375 1.762C293.707 7.86 289.551 13.598 284.902 18.98c-2.293 2.73-4.735 5.328-7.223 7.906l-.926.965-.961.926-1.937 1.848-.973.926-.992.906-1.988 1.816C258.996 43.95 247.051 52.094 234.066 58.711 208.063 72.082 178.512 79.016 148.996 78.984c-29.516-.031-59.059-6.938-85.047-20.281C50.969 52.082 39.027 43.941 28.121 34.273l-1.992-1.816-.992-.906-.973-.926-1.934-1.848a95.15 95.15 0 0 1-.965-.926l-.926-.965-1.848-1.937a104.97 104.97 0 0 1-1.789-1.996 105.38 105.38 0 0 1-1.746-2.008c-5.652-5.379-9.813-11.113-13.488-17.2l1.304-1.312C11.68 10.016 22.266 18.516 33.68 25.984c11.367 7.508 23.363 13.832 35.984 18.97 3.137 1.28 6.309 2.48 9.516 3.6 3.203 1.117 6.422 2.172 9.652 3.164 6.496 1.95 13.074 3.578 19.738 4.891C121.922 59.203 135.395 60.5 148.996 60.5c13.598 0 27.074-1.297 40.422-3.891 6.648-1.313 13.227-2.942 19.742-4.895 3.246-.972 6.469-2.027 9.664-3.164 3.195-1.136 6.371-2.336 9.527-3.601 12.613-5.137 24.598-11.457 35.957-18.965C275.727 18.508 286.313 9.996 296.066.453Z"/>
                </g>
              </g>
            </g>
          </g>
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
function AgendaScreen({ grouped, filter, setFilter, bookmarks, toggleBookmark, onSelect }) {
  return (
    <div style={{ padding: '14px 16px 0' }}>
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, marginBottom: 14, scrollbarWidth: 'none' }}>
        {FILTERS.map(f => {
          const active = filter === f;
          return (
            <button key={f} onClick={() => setFilter(f)} style={{
              flexShrink: 0, padding: '5px 13px', borderRadius: 16,
              border: `0.5px solid ${active ? B.nesta : 'rgba(182,144,136,0.35)'}`,
              background: active ? B.nesta : 'transparent',
              color: active ? B.white : B.muted,
              fontSize: 10, fontWeight: 600, cursor: 'pointer', lineHeight: '1.4',
            }}>{f}</button>
          );
        })}
      </div>

      {grouped.map(([startTime, sessions]) => {
        const isLive     = sessions.some(s => s.status === 'live');
        const isPast     = sessions.every(s => s.status === 'past');
        const isConflict = sessions.length > 1;
        return (
          <div key={startTime} style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
              {isLive && (
                <>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: B.nesta, animation: 'pulse 2s infinite' }} />
                  <span style={{ fontSize: 10, fontWeight: 800, color: B.nesta }}>LIVE NOW</span>
                </>
              )}
              <span style={{ fontSize: 11, fontWeight: 600, color: isLive ? B.nesta : isPast ? '#c0aeaa' : '#5a4a46' }}>
                {sessions[0].time}
              </span>
              {isConflict && (
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, background: '#fff5f3', padding: '2px 8px', borderRadius: 10, border: '0.5px solid rgba(200,90,70,0.3)' }}>
                  <span style={{ fontSize: 9, color: B.conflictTxt, fontWeight: 700 }}>⚠ Scheduling conflict</span>
                </div>
              )}
            </div>
            {isConflict ? (
              <ConflictBlock sessions={sessions} bookmarks={bookmarks} toggleBookmark={toggleBookmark} onSelect={onSelect} />
            ) : (
              sessions.map(s => (
                <SessionCard key={s.id} session={s} bookmarked={bookmarks.has(s.id)} onBookmark={(e) => toggleBookmark(e, s.id)} onSelect={() => onSelect(s)} />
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
    <div style={{ background: B.conflictBg, borderRadius: 14, border: '0.5px solid rgba(200,90,70,0.3)', borderLeft: `3px solid ${B.conflict}`, overflow: 'hidden' }}>
      <div style={{ padding: '6px 12px', background: 'rgba(208,112,96,0.07)', borderBottom: '0.5px solid rgba(200,90,70,0.2)', fontSize: 10, color: B.conflictTxt, fontWeight: 600 }}>
        {sessions.length} sessions at the same time — pick one
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {sessions.map((s, i) => (
          <div key={s.id} onClick={() => onSelect(s)} style={{ padding: '10px 11px', borderRight: i < sessions.length - 1 ? '0.5px solid rgba(200,90,70,0.15)' : 'none', cursor: 'pointer' }}>
            <TypeChip type={s.type} />
            <div style={{ fontSize: 11, fontWeight: 600, color: B.charcoal, lineHeight: 1.35, margin: '5px 0 4px' }}>{s.title}</div>
            <div style={{ fontSize: 9, color: B.muted, marginBottom: 2 }}>{s.where}</div>
            <div style={{ fontSize: 9, color: B.muted, marginBottom: 6 }}>{s.speaker}</div>
            <button onClick={(e) => toggleBookmark(e, s.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 3 }}>
              <Bookmark size={13} color={bookmarks.has(s.id) ? B.nesta : B.mutedLight} fill={bookmarks.has(s.id) ? B.nesta : 'none'} />
              <span style={{ fontSize: 9, color: bookmarks.has(s.id) ? B.nesta : '#b0a09e' }}>{bookmarks.has(s.id) ? 'Saved' : 'Save'}</span>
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
    <div onClick={onSelect} style={{
      padding: '11px 13px',
      background: isLive ? '#fffaf9' : B.white,
      borderRadius: 14,
      border: `0.5px solid ${isLive ? 'rgba(182,144,136,0.5)' : 'rgba(182,144,136,0.2)'}`,
      ...(isLive ? { borderLeft: `3px solid ${B.nesta}` } : {}),
      opacity: isPast ? 0.65 : 1,
      marginBottom: 8, cursor: 'pointer',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 6 }}>
        <TypeChip type={session.type} />
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4, marginBottom: 6, color: isPast ? B.muted : B.charcoal }}>
        {session.title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginTop: '8px' }}>
        <span style={{ fontSize: 10, color: B.muted, flex: 1, lineHeight: '1.4' }}>{session.where}</span>
        {session.speaker && session.speaker !== 'None' && (
          <span style={{ fontSize: 10, color: B.muted, textAlign: 'right', fontWeight: 500, flex: 1, lineHeight: '1.4', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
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
    <span style={{ fontSize: 9, fontWeight: 700, padding: '2px 8px', borderRadius: 6, background: c.bg, color: c.color }}>
      {type.toUpperCase()}
    </span>
  );
}

// ── SpeakerAvatar ─────────────────────────────────────────────────────────────
function SpeakerAvatar({ speaker, size = 48 }) {
  if (speaker.photo) {
    return <img src={speaker.photo} alt={speaker.name} style={{ width: size, height: size, borderRadius: size / 2, objectFit: 'cover', flexShrink: 0 }} />;
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: size / 2, flexShrink: 0,
      background: speaker.color + '22', border: `1px solid ${speaker.color}55`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <span style={{ fontSize: size * 0.3, fontWeight: 700, color: speaker.color }}>
        {initials(speaker.name)}
      </span>
    </div>
  );
}

// ── RoleBadge ─────────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const c = ROLE_CHIP[role] || { bg: B.nestaLight, color: B.nesta };
  return (
    <span style={{ fontSize: 8, fontWeight: 700, padding: '2px 7px', borderRadius: 6, background: c.bg, color: c.color, textTransform: 'uppercase', letterSpacing: '0.04em', flexShrink: 0 }}>
      {role}
    </span>
  );
}

// ── SpeakersScreen ────────────────────────────────────────────────────────────
function SpeakersScreen({ speakers, onSelect }) {
  return (
    <div style={{ padding: '16px 16px 0' }}>

      {/* Section label */}
      <div style={{ fontSize: 10, fontWeight: 700, color: B.muted, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 14 }}>
        {speakers.length} Speakers · Her Career Conference
      </div>

      {speakers.map(sp => (
        <div
          key={sp.id}
          onClick={() => onSelect(sp)}
          style={{
            padding: '13px 14px',
            background: B.white,
            borderRadius: 14,
            border: '0.5px solid rgba(182,144,136,0.2)',
            marginBottom: 10,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 13,
          }}
        >
          <SpeakerAvatar speaker={sp} size={48} />

          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Name + role badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: B.charcoal }}>{sp.name}</span>
              <RoleBadge role={sp.role} />
            </div>

            {/* Title */}
            <div style={{ fontSize: 10, color: B.muted, lineHeight: 1.4, marginBottom: 6 }}>
              {sp.title}
            </div>

            {/* Session link */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Calendar size={10} color={B.nesta} />
              <span style={{ fontSize: 9, color: B.nesta, fontWeight: 500 }}>{sp.session}</span>
            </div>
          </div>

          <ChevronRight size={16} color={B.mutedLight} style={{ flexShrink: 0 }} />
        </div>
      ))}
    </div>
  );
}

// ── SpeakerDetailSheet ────────────────────────────────────────────────────────
function SpeakerDetailSheet({ speaker, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(45,36,32,0.3)', backdropFilter: 'blur(4px)' }} onClick={onClose} />
      <div style={{
        position: 'relative', background: B.cream,
        width: '100%', maxWidth: 390,
        borderRadius: '32px 32px 0 0',
        padding: '28px 24px 56px',
        maxHeight: '90vh', overflowY: 'auto',
        animation: 'nestaSlideUp 0.28s ease',
      }}>
        {/* Handle */}
        <div style={{ width: 40, height: 4, background: B.mutedLight, borderRadius: 2, margin: '0 auto 24px' }} />

        {/* Close button */}
        <button onClick={onClose} style={{ position: 'absolute', top: 24, right: 24, border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <X size={18} color={B.muted} />
        </button>

        {/* Avatar + name block */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
          <SpeakerAvatar speaker={speaker} size={72} />
          <div style={{ flex: 1 }}>
            <RoleBadge role={speaker.role} />
            <h2 style={{ fontSize: 20, fontWeight: 700, color: B.charcoal, margin: '6px 0 4px', lineHeight: 1.25 }}>
              {speaker.name}
            </h2>
            <p style={{ fontSize: 11, color: B.muted, margin: 0, lineHeight: 1.45 }}>{speaker.title}</p>
          </div>
        </div>

        {/* "Why this matters for you" callout */}
        <div style={{ background: B.nestaLight, borderRadius: 12, padding: '11px 14px', borderLeft: `3px solid ${B.nesta}`, marginBottom: 20 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: B.nesta, letterSpacing: '0.10em', textTransform: 'uppercase', marginBottom: 4 }}>
            Why this matters for you
          </div>
          <p style={{ fontSize: 12, color: B.charcoal, fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>
            {speaker.whyItMatters}
          </p>
        </div>

        {/* Session */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '12px 0', borderTop: '0.5px solid rgba(182,144,136,0.15)', borderBottom: '0.5px solid rgba(182,144,136,0.15)', marginBottom: 20 }}>
          <Calendar size={15} color={B.nesta} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <div style={{ fontSize: 9, fontWeight: 700, color: B.nesta, letterSpacing: '0.10em', textTransform: 'uppercase', marginBottom: 3 }}>Session</div>
            <div style={{ fontSize: 12, color: B.charcoal, fontWeight: 500, lineHeight: 1.4 }}>{speaker.session}</div>
          </div>
        </div>

        {/* Expertise tags */}
        {speaker.topics && speaker.topics[0] !== 'To be confirmed' && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: B.nesta, letterSpacing: '0.10em', textTransform: 'uppercase', marginBottom: 8 }}>
              Expertise
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {speaker.topics.map(t => (
                <span key={t} style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, background: B.nestaLight, color: B.nestaDark, fontWeight: 500 }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Bio */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: B.nesta, letterSpacing: '0.10em', textTransform: 'uppercase', marginBottom: 8 }}>
            Bio
          </div>
          {speaker.bio.split('\n\n').map((para, i) => (
            <p key={i} style={{ fontSize: 13, color: B.muted, lineHeight: 1.65, margin: '0 0 10px' }}>{para}</p>
          ))}
        </div>

        {/* LinkedIn CTA */}
        {speaker.linkedin ? (
          <a href={speaker.linkedin} target="_blank" rel="noreferrer" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            width: '100%', padding: 13, borderRadius: 12,
            background: speaker.color, color: B.white,
            fontSize: 13, fontWeight: 600, textDecoration: 'none',
          }}>
            <ExternalLink size={15} />
            View LinkedIn Profile
          </a>
        ) : (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '100%', padding: 13, borderRadius: 12,
            border: '0.5px solid rgba(182,144,136,0.3)',
            color: B.mutedLight, fontSize: 12, boxSizing: 'border-box',
          }}>
            LinkedIn profile coming soon
          </div>
        )}
      </div>
    </div>
  );
}

// ── DetailSheet (session) ─────────────────────────────────────────────────────
function DetailSheet({ session, bookmarks, toggleBookmark, onClose }) {
  const bookmarked = bookmarks.has(session.id);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(45,36,32,0.3)', backdropFilter: 'blur(4px)' }} onClick={onClose} />
      <div style={{
        position: 'relative', background: B.cream,
        width: '100%', maxWidth: 390,
        borderRadius: '32px 32px 0 0',
        padding: '28px 24px 48px',
        maxHeight: '85vh', overflowY: 'auto',
        animation: 'nestaSlideUp 0.28s ease',
      }}>
        <div style={{ width: 40, height: 4, background: B.mutedLight, borderRadius: 2, margin: '0 auto 24px' }} />
        <button onClick={onClose} style={{ position: 'absolute', top: 24, right: 24, border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <X size={18} color={B.muted} />
        </button>
        <TypeChip type={session.type} />
        <h2 style={{ fontSize: 22, fontWeight: 700, color: B.charcoal, lineHeight: 1.3, margin: '16px 0 20px' }}>{session.title}</h2>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', padding: '14px 0', borderTop: '0.5px solid rgba(182,144,136,0.15)', borderBottom: '0.5px solid rgba(182,144,136,0.15)', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: B.muted }}>
            <Clock size={15} color={B.nesta} /> {session.time}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: B.muted }}>
            <MapPin size={15} color={B.nesta} /> {session.where}
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: B.nesta, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>Session Details</div>
          <p style={{ fontSize: 13, color: B.muted, lineHeight: 1.6, margin: 0 }}>{session.description}</p>
        </div>
        <div style={{ background: B.white, borderRadius: 20, border: '0.5px solid rgba(182,144,136,0.2)', padding: '14px 16px', marginBottom: 24 }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: B.nesta, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>Relevant For</div>
          <p style={{ fontSize: 12, color: B.charcoal, fontWeight: 500, fontStyle: 'italic', margin: 0 }}>{session.relevantFor}</p>
        </div>
        <button onClick={(e) => toggleBookmark(e, session.id)} style={{
          width: '100%', padding: 13, borderRadius: 12,
          background: bookmarked ? B.nesta : 'transparent',
          border: `0.5px solid ${bookmarked ? B.nesta : 'rgba(182,144,136,0.4)'}`,
          color: bookmarked ? B.white : B.muted,
          fontSize: 13, fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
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
      padding: '9px 8px 16px', zIndex: 40,
    }}>
      <NavIcon active={screen === 'agenda'}    onClick={() => setScreen('agenda')}    icon={<Calendar size={20}/>}      label="Agenda"    />
      <NavIcon active={screen === 'speakers'}  onClick={() => setScreen('speakers')}  icon={<Users size={20}/>}          label="Speakers"  />
      <button onClick={() => setScreen('nesta')} style={{
        width: 44, height: 44, borderRadius: 22,
        background: screen === 'nesta' ? B.nestaDark : B.nesta,
        border: `3px solid ${B.cream}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginTop: -22, cursor: 'pointer',
        boxShadow: '0 4px 14px rgba(182,144,136,0.45)',
      }}>
        <MessageCircle size={20} color={B.white} />
      </button>
      <NavIcon active={screen === 'resources'} onClick={() => setScreen('resources')} icon={<BookOpen size={20}/>}      label="Resources" />
      <NavIcon active={screen === 'showcase'}  onClick={() => setScreen('showcase')}  icon={<Trophy size={20}/>}         label="Showcase"  />
    </nav>
  );
}

function NavIcon({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
      border: 'none', background: 'transparent', cursor: 'pointer', padding: '0 4px',
      color: active ? B.nesta : B.mutedLight,
    }}>
      {icon}
      <span style={{ fontSize: 8, fontWeight: 600, color: active ? B.nesta : B.mutedLight, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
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