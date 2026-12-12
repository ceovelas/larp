import { html, render, useState, useEffect, useRef, useMemo } from './vendor/preact-htm.js';

const SB_URL = 'https://rasxfuhxmqiygywscddd.supabase.co';
const SB_KEY = 'sb_publishable_qUSExGJQRkrJBmD0sEbCqA_mMqjrH9Z';
const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const DEPTS = ['Client Revenue', 'New Business', 'Marketing'];
const PERIODS = ['Месяц', 'Квартал', 'Год', 'Общая'];
const pad = (n) => String(n).padStart(2, '0');
const dk = (d) => { const x = new Date(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
const todayK = () => dk(new Date());
const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const fdate = (d) => { const x = new Date(d); return x.getDate() + ' ' + MG[x.getMonth()]; };
const num = (n) => (n || 0).toLocaleString('ru-RU');
const pl = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return n + ' ' + (a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2]); };
const TW = ['задача', 'задачи', 'задач'];
const guessDept = (t) => { const l = t.toLowerCase(); return /рассыл|холодн|лид|парс|помощник/.test(l) ? 1 : /пост|threads|тредс|telegram|телег|канал|лид-магнит|рилс|reels/.test(l) ? 2 : 0; };
const weekKey = (d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); };

const ic = (d, s = 13, w = 1.9) => html`<svg width=${s} height=${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${w} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: d }}></svg>`;
const I = {
  dash: ic('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
  clients: ic('<path d="M3.8 7.8a2 2 0 0 1 2-2h3.5l1.6 1.7h7.3a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2z"/>'),
  strat: ic('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'),
  study: ic('<path d="M6 4h12v16l-6-3.5L6 20z"/>'),
  leads: ic('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.7-3 2.9-4.6 5.5-4.6s4.8 1.6 5.5 4.6M16 6a3 3 0 0 1 0 5.6M17.5 14.6c1.5.6 2.6 2 3 4.4"/>'),
  threads: ic('<path d="M12 4.25c4.6 0 8 3.1 8 7.1s-3.4 7.1-8 7.1c-1 0-1.9-.1-2.8-.4l-3.9 1.7.9-3.4C4.9 15.1 4 13.3 4 11.35c0-4 3.4-7.1 8-7.1z"/>'),
  an: ic('<path d="M5 19V11M12 19V5M19 19v-6"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>', 12, 2.4), chev: ic('<path d="m9 6 6 6-6 6"/>', 11, 2.2), back: ic('<path d="m15 6-6 6 6 6"/>', 12, 2.2),
  check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 11, 3.4), x: ic('<path d="M6 6l12 12M18 6 6 18"/>', 12, 2.2), copy: ic('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', 12),
  inbox: ic('<path d="M4 13.5 6.5 5h11l2.5 8.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13.5h5l1 2h4l1-2h5"/>', 18, 1.8),
  sync: ic('<path d="M20 11a8 8 0 0 0-14.6-4.4M4 13a8 8 0 0 0 14.6 4.4"/><path d="M5 3v4h4M19 21v-4h-4"/>', 11, 2),
  eye: ic('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', 12), heart: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 12), reply: ic('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/>', 12),
  up: ic('<path d="M7 17 17 7M9 7h8v8"/>', 10, 2.6), clock: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 12), link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 12), bolt: ic('<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>', 12)
};

document.addEventListener('pointermove', (e) => {
  const k = e.target.closest && e.target.closest('.k');
  if (k) { const r = k.getBoundingClientRect(); k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
}, { passive: true });

function Seg({ items, value, onPick, small }) {
  return html`<div class=${'seg' + (small ? ' s' : '')}><span class="th2" style=${'width: calc((100% - 6px) / ' + items.length + '); transform: translateX(' + value * 100 + '%)'}></span>${items.map((t, i) => html`<button class=${value === i ? 'on' : ''} onClick=${() => onPick(i)}>${t}</button>`)}</div>`;
}
function Ticks({ frac, size = 92 }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 96 96" role="img" aria-label=${Math.round(frac * 100) + '%'}>${Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2 - Math.PI / 2; return html`<line class=${'tk' + (i < Math.round(frac * 36) ? ' on' : '')} x1=${(48 + Math.cos(a) * 37).toFixed(1)} y1=${(48 + Math.sin(a) * 37).toFixed(1)} x2=${(48 + Math.cos(a) * 46).toFixed(1)} y2=${(48 + Math.sin(a) * 46).toFixed(1)} style=${'animation: fade .2s ease-out ' + (0.2 + i * 0.012).toFixed(3) + 's backwards'} />`; })}<text x="48" y="54" text-anchor="middle" fill="currentColor" style="font-size: 19px; font-weight: 780">${Math.round(frac * 100)}%</text></svg>`;
}
function Line({ vals, h = 150, blue }) {
  if (!vals || vals.length < 2 || Math.max(...vals) === 0) return html`<div class="empty">Пока мало данных для графика</div>`;
  const mn = Math.min(...vals), mx = Math.max(...vals), sp = mx - mn || 1;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * 300, 108 - (v - mn) / sp * 92]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' '); const l = pts[pts.length - 1];
  return html`<svg class="chart" style=${'height: ' + h + 'px'} viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="график"><line class="gl" x1="0" y1="16" x2="300" y2="16"/><line class="gl" x1="0" y1="62" x2="300" y2="62"/><line class="gl" x1="0" y1="108" x2="300" y2="108"/><path class="ar" d=${d + ' L300 120 L0 120 Z'} fill="rgba(30,91,255,.08)"/><path class=${'ln' + (blue ? ' b' : '')} d=${d}/></svg>`;
}
function Count({ to }) {
  const [v, setV] = useState(0); const prev = useRef(0);
  useEffect(() => { const a = prev.current, s = performance.now(); let r; const run = (t) => { const p = Math.min(1, (t - s) / 700); setV(Math.round(a + (to - a) * (1 - Math.pow(1 - p, 3)))); if (p < 1) r = requestAnimationFrame(run); else prev.current = to; }; r = requestAnimationFrame(run); return () => cancelAnimationFrame(r); }, [to]);
  return v;
}

function Login() {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const [err, setErr] = useState('');
  const go = async () => { setErr(''); const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: location.origin + location.pathname } }); if (error) setErr(error.message); else setSent(true); };
  return html`<div class="login page"><div class="mark" style="width: 44px; height: 44px; border-radius: 14px; font-size: 20px; margin: 0 auto 14px">L</div><h1 style="font-size: 24px">LARP</h1><div class="date" style="margin-bottom: 18px">Вход по ссылке на почту</div>
  ${sent ? html`<div class="tile">Ссылка ушла на ${email}. Открой ее на этом устройстве.</div>` : html`<input class="inp" type="email" placeholder="Почта" value=${email} onInput=${(e) => setEmail(e.target.value)} onKeyDown=${(e) => e.key === 'Enter' && go()} /><div style="margin-top: 12px"><button class="k blue" onClick=${go}>Получить ссылку</button></div>`}${err && html`<div class="sm" style="margin-top: 10px">${err}</div>`}</div>`;
}

const EMPTY = { tasks: [], clients: [], leads: [], posts: [], fol: [], views: [], strats: [], notes: [], settings: null, loaded: false };

function App() {
  const [session, setSession] = useState(undefined);
  const [d, setD] = useState(EMPTY);
  const [page, setPage] = useState(() => { const p = localStorage.getItem('larp2.page'); return p && p !== 'client' ? p : 'today'; });
  const [clientId, setClientId] = useState(null);
  const [railL, setRailL] = useState(false); const [railR, setRailR] = useState(false);
  const [sync, setSync] = useState('ok'); const [toast, setToast] = useState(null);
  const [sheet, setSheet] = useState(null); const [paste, setPaste] = useState(false);

  useEffect(() => { sb.auth.getSession().then(({ data }) => setSession(data.session)); const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s)); return () => data.subscription.unsubscribe(); }, []);
  useEffect(() => { localStorage.setItem('larp2.page', page); }, [page]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const load = async () => {
    const since = new Date(Date.now() - 31 * 864e5).toISOString();
    const r = await Promise.all([
      sb.from('larp_tasks').select('*').order('ord'),
      sb.from('clients').select('id,name,tasks,notes,goals,links,ord').order('ord'),
      sb.from('leads').select('id,name,username,stage,source,i_replied,sent_at,created_at,comment_text,post_text').order('created_at', { ascending: false }).limit(1000),
      sb.from('threads_posts').select('id,text,permalink,posted_at,views,likes,replies').gte('posted_at', since).order('posted_at', { ascending: false }),
      sb.from('threads_followers').select('ts,followers').gte('ts', since).order('ts'),
      sb.from('threads_views_daily').select('day,views').order('day', { ascending: false }).limit(30),
      sb.from('larp_strategies').select('*').order('created_at', { ascending: false }),
      sb.from('larp_notes').select('*').order('created_at', { ascending: false }),
      sb.from('larp_settings').select('*').maybeSingle()
    ]);
    const bad = r.find((x) => x.error); if (bad) { setSync('err'); setToast('Не загрузилось: ' + bad.error.message); } else setSync('ok');
    setD({ tasks: r[0].data || [], clients: r[1].data || [], leads: r[2].data || [], posts: r[3].data || [], fol: r[4].data || [], views: (r[5].data || []).slice().reverse(), strats: r[6].data || [], notes: r[7].data || [], settings: r[8].data, loaded: true });
  };
  useEffect(() => { if (!session) return; load(); const v = () => { if (document.visibilityState === 'visible') load(); }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v); }, [session && session.user.id]);

  const run = async (fn, ok) => { setSync('busy'); const { data, error } = await fn(); if (error) { setSync('err'); setToast('Не сохранилось: ' + error.message); load(); return null; } setSync('ok'); if (ok) setToast(ok); return data; };
  const upd = (key, id, patch) => setD((x) => ({ ...x, [key]: x[key].map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  const A = {
    addTasks: async (rows) => { const data = await run(() => sb.from('larp_tasks').insert(rows.map((r, i) => ({ dept: 0, today: true, ord: Date.now() / 1000 + i, ...r }))).select()); if (data) setD((x) => ({ ...x, tasks: x.tasks.concat(data) })); },
    patchTask: (id, patch) => { upd('tasks', id, patch); return run(() => sb.from('larp_tasks').update(patch).eq('id', id)); },
    delTask: (id) => { setD((x) => ({ ...x, tasks: x.tasks.filter((t) => t.id !== id) })); return run(() => sb.from('larp_tasks').delete().eq('id', id)); },
    patchClient: async (id, fn) => {
      const { data, error } = await sb.from('clients').select('tasks,notes,goals,links').eq('id', id).single();
      if (error) { setToast('Не сохранилось: ' + error.message); return; }
      const patch = fn(data); upd('clients', id, patch); return run(() => sb.from('clients').update(patch).eq('id', id));
    },
    toggleTask: (t) => { const done = !t.done; A.patchTask(t.id, { done, done_at: done ? new Date().toISOString() : null }); if (t.src_client_id) A.patchClient(t.src_client_id, (c) => ({ tasks: (c.tasks || []).map((x) => (x.id === t.src_task_id ? { ...x, done } : x)) })); },
    patchLead: (id, patch) => { upd('leads', id, patch); return run(() => sb.from('leads').update(patch).eq('id', id)); },
    saveStrat: async (s) => { if (s.id) { upd('strats', s.id, { ...s, updated_at: new Date().toISOString() }); return run(() => sb.from('larp_strategies').update({ ...s, updated_at: new Date().toISOString() }).eq('id', s.id), 'Стратегия сохранена'); } const data = await run(() => sb.from('larp_strategies').insert(s).select(), 'Стратегия создана'); if (data) setD((x) => ({ ...x, strats: data.concat(x.strats) })); },
    delStrat: (id) => { setD((x) => ({ ...x, strats: x.strats.filter((s) => s.id !== id) })); return run(() => sb.from('larp_strategies').delete().eq('id', id)); },
    saveNote: async (n) => { if (n.id) { upd('notes', n.id, { ...n, updated_at: new Date().toISOString() }); run(() => sb.from('larp_notes').update({ ...n, updated_at: new Date().toISOString() }).eq('id', n.id)); return n; } const data = await run(() => sb.from('larp_notes').insert(n).select()); if (data) setD((x) => ({ ...x, notes: data.concat(x.notes) })); return data && data[0]; },
    delNote: (id) => { setD((x) => ({ ...x, notes: x.notes.filter((s) => s.id !== id) })); return run(() => sb.from('larp_notes').delete().eq('id', id)); },
    savePlan: (text) => { setD((x) => ({ ...x, settings: { ...(x.settings || {}), plan_text: text, plan_day: todayK() } })); return run(() => sb.from('larp_settings').upsert({ user_id: session.user.id, plan_text: text, plan_day: todayK(), updated_at: new Date().toISOString() })); },
    copy: async (text, msg) => { try { await navigator.clipboard.writeText(text); setToast(msg || 'Скопировано'); } catch (e) { setToast('Не получилось скопировать'); } }
  };

  if (session === undefined) return html`<div></div>`;
  if (!session) return html`<${Login} />`;
  const go = (p, cid) => { setPage(p); setClientId(cid || null); };
  const ctx = { d, A, go, clientId, setSheet, setPaste };
  const L = [['today', 'Сегодня', I.dash], ['clients', 'Клиенты', I.clients], ['strategy', 'Стратегия', I.strat], ['study', 'Учеба', I.study]];
  const R = [['leads', 'Лиды', I.leads], ['threads', 'Threads', I.threads], ['analytics', 'Аналитика', I.an]];
  const tab = (t) => html`<button class=${'nt' + (page === t[0] || (t[0] === 'clients' && page === 'client') ? ' on' : '')} onClick=${() => go(t[0])}>${t[2]}${t[1]}</button>`;
  const P = { today: Today, clients: Clients, client: Folder, strategy: Strategy, study: Study, leads: Leads, threads: Threads, analytics: Analytics }[page] || Today;
  return html`<div class="root">
  <header>
    <div class="hside l"><div class="row" style="gap: 6px"><span class="mark">L</span><span class=${'hchip' + (sync === 'err' ? ' err' : '')}>${I.sync}${sync === 'busy' ? 'Сохраняю' : sync === 'err' ? 'Ошибка сохранения' : 'Сохранено'}</span></div><nav class="tabs">${L.map(tab)}</nav></div>
    <span class="word" onClick=${() => go('today')}>LARP</span>
    <div class="hside r"><nav class="tabs">${R.map(tab)}</nav><button class="av" title="Выйти" onClick=${() => confirm('Выйти из LARP?') && sb.auth.signOut()}>${(session.user.email || 'A')[0].toUpperCase()}</button></div>
  </header>
  <div class="shell">
    <aside class=${'rail' + (railL ? ' open' : '')} aria-label="Клиенты"><button class="vt" onClick=${() => setRailL(true)}>DESK</button><div class="in"><${Desk} ...${ctx} close=${() => setRailL(false)} /></div></aside>
    <main><div class="scroll" key=${page + (clientId || '')}>${d.loaded ? html`<${P} ...${ctx} />` : html`<div class="empty" style="margin-top: 30vh">Загружаю</div>`}</div></main>
    <aside class=${'rail r' + (railR ? ' open' : '')} aria-label="План"><button class="vt" onClick=${() => setRailR(true)}>ПЛАН</button><div class="in"><${Plan} ...${ctx} close=${() => setRailR(false)} /></div></aside>
  </div>
  <footer><span class="sm">Задачи от отделов вставляй кнопкой справа внизу</span><span class="hi">${new Date().getDate()} ${MG[new Date().getMonth()]}</span><span class="hi">${pl(d.tasks.filter((t) => t.done && t.done_at && dk(t.done_at) === todayK()).length, TW)} закрыто сегодня</span></footer>
  <button class="bub" aria-label="Вставить задачи от отдела" title="Вставить задачи от отдела" onClick=${() => setPaste(!paste)}>${I.inbox}</button>
  ${paste && html`<${Paste} ...${ctx} />`}
  ${sheet && html`<${Sheet} ...${ctx} sheet=${sheet} />`}
  ${toast && html`<div class="toast2" key=${toast}>${toast}<button onClick=${() => setToast(null)}>${I.x}</button></div>`}
  </div>`;
}

function Desk({ d, go, close }) {
  return html`<div class="rh">DESK<button aria-label="Свернуть" onClick=${close}>${I.back}</button></div>
  <div class="lbl"><span>Клиенты</span><b>${d.clients.length}</b></div>
  ${d.clients.map((c, i) => { const open = (c.tasks || []).filter((x) => !x.done).length; const g = (c.goals || {})[weekKey()]; return html`<button class="cl" style=${'--d: ' + (0.04 + i * 0.03) + 's; width: 100%; text-align: left'} onClick=${() => go('client', c.id)}><div class="row"><b>${c.name}</b><span class="s">${pl(open, TW)}</span></div>${g && html`<div class="s" style="margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Цель недели, ${g.text}</div>`}</button>`; })}`;
}

function Plan({ d, A, close }) {
  const today = d.settings && d.settings.plan_day === todayK() ? d.settings.plan_text || '' : '';
  const [txt, setTxt] = useState(today);
  const tt = d.tasks.filter((t) => t.today && (!t.done || (t.done_at && dk(t.done_at) === todayK())));
  return html`<div class="rh"><button aria-label="Свернуть" onClick=${close}>${I.chev}</button><span style="letter-spacing: 0">${new Date().getDate()}.${pad(new Date().getMonth() + 1)}</span></div>
  <div class="rs"><div class="lbl"><span>План дня</span><span style="text-transform: none; letter-spacing: 0">сохраняется сам</span></div><textarea class="inp" rows="6" placeholder="Что сегодня главное" value=${txt} onInput=${(e) => setTxt(e.target.value)} onBlur=${() => txt !== today && A.savePlan(txt)}></textarea></div>
  <div class="rs"><div class="lbl"><span>Порядок отделов</span></div>${DEPTS.map((n, i) => { const a = tt.filter((t) => t.dept === i); const dn = a.filter((t) => t.done).length; return html`<div class=${'chk' + (a.length && dn === a.length ? ' on' : '')}><i></i>${n}, ${dn} из ${a.length}</div>`; })}</div>`;
}

function Paste({ d, A, setPaste, go }) {
  const [txt, setTxt] = useState('');
  const add = () => {
    const names = d.clients.map((c) => c.name);
    const rows = txt.split('\n').map((l) => l.replace(/^\s*(?:[-*\u2022\u2013\u2014]|\d+[.)])\s*/, '').trim()).filter(Boolean).map((l) => { const low = l.toLowerCase(); const who = names.find((n) => low.includes(n.toLowerCase().slice(0, Math.max(3, n.length - 1)))); return { title: l, dept: guessDept(l), client: who || null }; });
    if (rows.length) { A.addTasks(rows); setPaste(false); go('today'); }
  };
  return html`<div class="tile glass" style="position: fixed; right: 40px; bottom: 100px; width: 360px; z-index: 25; animation: notif .45s var(--o) backwards"><div class="th"><span class="tl" style="color: var(--ink)">Задачи от отдела</span><button class="del" style="opacity: 1" onClick=${() => setPaste(false)}>${I.x}</button></div>
  <div class="sm" style="margin: 4px 0 10px; line-height: 1.5">Скопируй, что прислал Claude отдела, и вставь сюда. Каждая строка станет задачей на сегодня, отдел и клиент определятся по словам.</div>
  <textarea class="inp" rows="6" placeholder="Каждая задача с новой строки" value=${txt} onInput=${(e) => setTxt(e.target.value)}></textarea>
  <div class="row" style="justify-content: flex-end; margin-top: 10px"><button class="k blue s" onClick=${add}>Добавить на сегодня</button></div></div>`;
}

function Today({ d, A, setSheet }) {
  const [only, setOnly] = useState(0); const [quick, setQuick] = useState('');
  const tk = todayK(), now = new Date();
  const tt = d.tasks.filter((t) => t.today && (!t.done || (t.done_at && dk(t.done_at) === tk)));
  const shown = tt.filter((t) => only === 0 || t.dept === only - 1).sort((a, b) => a.dept - b.dept || a.ord - b.ord);
  const dn = tt.filter((t) => t.done).length, all = tt.length;
  const next = tt.filter((t) => !t.done).sort((a, b) => a.dept - b.dept || a.ord - b.ord)[0];
  const later = d.tasks.filter((t) => !t.today && !t.done);
  const taken = new Set(d.tasks.filter((t) => t.src_task_id && !t.done).map((t) => t.src_task_id));
  const fromC = d.clients.flatMap((c) => (c.tasks || []).filter((x) => !x.done && !taken.has(x.id)).map((x) => ({ c, x })));
  const cal = useMemo(() => {
    const first = new Date(now.getFullYear(), now.getMonth(), 1), lead = (first.getDay() + 6) % 7, days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const by = {}; d.tasks.forEach((t) => { if (t.done_at) { const k = dk(t.done_at); if (k.slice(0, 7) === tk.slice(0, 7)) { const n = +k.slice(8); by[n] = (by[n] || 0) + 1; } } });
    const out = []; let i = 0;
    while (i < lead + days) { let wsum = 0, any = false; for (let c = 0; c < 7; c++, i++) { const n = i - lead + 1; if (n < 1 || n > days) { out.push(html`<div class="key empty"></div>`); continue; } const v = by[n] || 0; wsum += v; if (n <= now.getDate()) any = true; out.push(html`<div class=${'key' + (v >= 5 ? ' pay' : '') + (n === now.getDate() ? ' today' : '') + (n > now.getDate() ? ' fut' : '')} style=${'--d: ' + (i * 0.008).toFixed(3) + 's'}><span class="n">${n}</span><span class="a">${v || ''}</span><span class="t">${v ? pl(v, TW).split(' ')[1] : ''}</span>${v ? html`<span class="bar"><i style=${'width: ' + Math.min(100, v * 14) + '%'}></i></span>` : ''}</div>`); } out.push(html`<div class="wk"><span class="t">За неделю</span><span class="a">${any ? pl(wsum, TW) : ''}</span></div>`); }
    return out;
  }, [d.tasks]);
  return html`<div class="page">
  <div class="top"><div><h1>Сегодня</h1><div class="date">${WD[now.getDay()]} ${now.getDate()} ${MG[now.getMonth()]}</div></div><button class="k blue s" style="height: 32px; margin-top: 6px" onClick=${() => setSheet({ kind: 'task' })}><span class="pl">${I.plus}</span>Задача</button></div>
  <div class="hero2"><div class="over">ЗАДАЧИ НА СЕГОДНЯ, СДЕЛАНО</div><br /><span class="big"><${Count} to=${dn} /> из ${all}</span>
  <div class="chips">${all ? html`<span class="chip">${all - dn ? 'Осталось ' + (all - dn) : 'Все закрыто'}</span>` : html`<span class="chip">Добавь задачи или вставь их от отдела</span>`}${next && html`<span class="chip blue">${I.bolt}сейчас ${DEPTS[next.dept]}</span>`}${fromC.length > 0 && html`<span class="chip ink">${pl(fromC.length, TW)} в папках клиентов</span>`}</div></div>
  <div class="stage"><img class="bgcar" src="porsche.jpg" alt="" />
  <div class="g" style="grid-template-columns: 1.3fr 1fr; position: relative; margin-top: 70px">
    <div class="tile glass" style="--d: .05s"><div class="th"><span class="tl">Сейчас делаю</span>${next && next.client && html`<span class="chip">${next.client}</span>`}</div>
      <div class="now">${next ? next.title : all ? 'Все задачи на сегодня закрыты' : 'Задач на сегодня пока нет'}</div>
      <div class="row" style="justify-content: space-between; margin-top: 10px"><span class="sm">${next ? DEPTS[next.dept] + ', первая незакрытая по порядку отделов' : 'Возьми задачу из папки клиента ниже или вставь от отдела'}</span>${next && html`<button class="k ink s" onClick=${() => A.toggleTask(next)}>Готово</button>`}</div></div>
    <div class="tile glass deps" style="--d: .1s"><div class="th"><span class="tl">Отделы, сделано из запланированного</span></div>
      ${DEPTS.map((n, i) => { const a = tt.filter((t) => t.dept === i), x = a.filter((t) => t.done).length; return html`<div class="pill" style="margin-top: 8px"><i style=${'width: ' + (a.length ? x / a.length * 100 : 0) + '%'}></i><span class=${a.length && x / a.length >= 0.5 ? 'w' : ''}>${n}</span><span>${x} из ${a.length}</span></div>`; })}</div>
  </div></div>
  <div class="sect"><span class="st">Список на сегодня</span><${Seg} small items=${['Все', 'Client Revenue', 'New Business', 'Marketing']} value=${only} onPick=${setOnly} /></div>
  <div class="tile" style="--d: .05s">
    ${shown.length ? DEPTS.map((g, i) => { const it = shown.filter((t) => t.dept === i); if (!it.length) return null; return html`<div class="grp"><span class="gn">${g}</span><span class="mini">${it.map((t) => html`<i class=${t.done ? 'on' : ''}></i>`)}</span></div>${it.map((t, j) => html`<div class=${'task' + (t.done ? ' done' : '')} key=${t.id} style=${'--d: ' + (0.05 + j * 0.03) + 's'}><button class="ck" aria-label="Готово" onClick=${() => A.toggleTask(t)}><i>${I.check}</i></button><span class="tt">${t.title}</span>${!t.done && dk(t.created_at) < tk && html`<span class="tag">со вчера</span>`}${t.client && html`<span class="tag">${t.client}</span>`}<button class="del" title="Убрать в потом" onClick=${() => A.patchTask(t.id, { today: false })}>${I.chev}</button><button class="del" title="Удалить" onClick=${() => A.delTask(t.id)}>${I.x}</button></div>`)}`; }) : html`<div class="empty">${all ? 'В этом отделе на сегодня пусто' : 'На сегодня пусто. Напиши задачу ниже, возьми из папки клиента или вставь от отдела кнопкой справа внизу.'}</div>`}
    <input class="inp" style="margin-top: 10px" placeholder="Быстрая задача, Enter. Отдел определится по словам" value=${quick} onInput=${(e) => setQuick(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && quick.trim()) { A.addTasks([{ title: quick.trim(), dept: only ? only - 1 : guessDept(quick) }]); setQuick(''); } }} />
    ${fromC.length > 0 && html`<details class="more"><summary><span>Из папок клиентов, ${fromC.length}</span>${I.chev}</summary>${fromC.map(({ c, x }) => html`<div class="ct"><span class="tag">${c.name}</span><span class="x">${x.text}</span><button class="k s" onClick=${() => A.addTasks([{ title: x.text, dept: 0, client: c.name, src_client_id: c.id, src_task_id: x.id }])}>На сегодня</button></div>`)}</details>`}
    ${later.length > 0 && html`<details class="more"><summary><span>Потом, ${later.length}</span>${I.chev}</summary>${later.map((t) => html`<div class="ct"><span class="x">${t.title}</span>${t.client && html`<span class="tag">${t.client}</span>`}<button class="k s" onClick=${() => A.patchTask(t.id, { today: true })}>На сегодня</button></div>`)}</details>`}
  </div>
  <div class="tile" style="--d: .1s; margin-top: 10px"><div class="th"><span class="cap">${MN[now.getMonth()]}, сколько задач закрыто по дням</span><span class="sm">черный день, закрыл 5 и больше</span></div>
  <div class="keys" style="grid-template-columns: repeat(7, minmax(0,1fr)) minmax(0,1.1fr); margin-top: 10px">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс', 'Неделя'].map((w) => html`<div class="dow">${w}</div>`)}${cal}</div></div>
  </div>`;
}

function Clients({ d, go }) {
  return html`<div class="page"><div class="top"><div><h1>Клиенты</h1><div class="date">Папки с задачами, целью недели и заметками</div></div></div>
  <div class="cards" style="margin-top: 10px">${d.clients.map((c, i) => { const open = (c.tasks || []).filter((x) => !x.done); const g = (c.goals || {})[weekKey()]; const note = (c.notes || [])[0]; return html`<button class="tile card" style=${'--d: ' + (0.03 + i * 0.04) + 's'} onClick=${() => go('client', c.id)}>
    <div class="th"><div class="row" style="gap: 10px"><span class="dot" style="width: 36px; height: 36px; border-radius: 11px; font-size: 14px">${c.name[0]}</span><div><div style="font-size: 16px; font-weight: 700">${c.name}</div><div class="sm">${open.length ? pl(open.length, ['задача открыта', 'задачи открыты', 'задач открыто']) : 'все задачи закрыты'}</div></div></div>${I.chev}</div>
    <div class="lbl" style="margin-top: 14px"><span>Цель недели</span></div><div style="font-size: 13.5px; font-weight: 600; line-height: 1.4">${g ? g.text : 'не задана'}</div>
    ${open[0] && html`<div class="lbl"><span>Ближайшая задача</span></div><div class="sm" style="color: var(--sub); font-size: 12.5px">${open[0].text}</div>`}
    ${note && html`<div class="lbl"><span>Последняя заметка</span></div><div class="sm" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${note.text.split('\n')[0]}</div>`}</button>`; })}</div></div>`;
}

function Folder({ d, A, go, clientId }) {
  const c = d.clients.find((x) => x.id === clientId); const [t, setT] = useState(''); const [n, setN] = useState(''); const [goal, setGoal] = useState(null);
  if (!c) return html`<div class="empty">Клиент не найден. <button class="lk" onClick=${() => go('clients')}>К клиентам</button></div>`;
  const tasks = c.tasks || [], notes = c.notes || [], wk = weekKey(), g = (c.goals || {})[wk];
  const wkDate = (() => { const x = new Date(); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return fdate(x); })();
  const taken = new Set(d.tasks.filter((x) => x.src_task_id && !x.done).map((x) => x.src_task_id));
  const P = (fn) => A.patchClient(c.id, fn);
  return html`<div class="page"><div class="top"><button class="lk" onClick=${() => go('clients')}>${I.back}Все клиенты</button></div>
  <div class="row" style="gap: 16px; margin: 6px 0 16px"><span class="dot" style="width: 56px; height: 56px; border-radius: 18px; font-size: 22px">${c.name[0]}</span><div><div style="font-size: 30px; font-weight: 780; letter-spacing: -.03em">${c.name}</div><div class="sm">${pl(tasks.filter((x) => !x.done).length, ['задача открыта', 'задачи открыты', 'задач открыто'])}, ${pl(notes.length, ['заметка', 'заметки', 'заметок'])}</div></div></div>
  <div class="g" style="grid-template-columns: 1.5fr 1fr">
    <div class="tile" style="--d: .05s"><div class="th"><span class="tl" style="color: var(--ink)">Задачи</span><span class="sm">На сегодня переносит задачу в список дня</span></div>
      ${tasks.length ? tasks.map((x, i) => html`<div class=${'task' + (x.done ? ' done' : '')} key=${x.id} style=${'--d: ' + (0.05 + i * 0.03) + 's'}><button class="ck" onClick=${() => P((cc) => ({ tasks: cc.tasks.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)) }))}><i>${I.check}</i></button><span class="tt">${x.text}</span>${!x.done && (taken.has(x.id) ? html`<span class="tag b">в списке дня</span>` : html`<button class="k s" onClick=${() => A.addTasks([{ title: x.text, dept: 0, client: c.name, src_client_id: c.id, src_task_id: x.id }])}>На сегодня</button>`)}<button class="del" onClick=${() => P((cc) => ({ tasks: cc.tasks.filter((y) => y.id !== x.id) }))}>${I.x}</button></div>`) : html`<div class="empty">Задач нет</div>`}
      <input class="inp" style="margin-top: 10px" placeholder=${'Новая задача, Enter'} value=${t} onInput=${(e) => setT(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && t.trim()) { const v = t.trim(); setT(''); P((cc) => ({ tasks: (cc.tasks || []).concat([{ id: Date.now(), text: v, done: false }]) })); } }} /></div>
    <div class="g" style="grid-template-columns: 1fr; align-content: start">
      <div class="tile" style="--d: .1s"><div class="th"><span class="tl" style="color: var(--ink)">Цель недели</span><span class="chip">с ${wkDate}</span></div>
        ${goal !== null ? html`<input class="inp" style="margin-top: 10px" value=${goal} onInput=${(e) => setGoal(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter') { const v = goal.trim(); setGoal(null); if (v) P((cc) => ({ goals: { ...(cc.goals || {}), [wk]: { text: v, done: false } } })); } }} placeholder="Цель на эту неделю, Enter" />`
        : g ? html`<div class=${'goalc' + (g.done ? ' done' : '')}><button class="ck" onClick=${() => P((cc) => ({ goals: { ...cc.goals, [wk]: { ...g, done: !g.done } } }))}><i>${I.check}</i></button><span style="flex: 1; font-size: 14px; font-weight: 600">${g.text}</span><button class="del" style="opacity: 1" title="Изменить" onClick=${() => setGoal(g.text)}>${I.chev}</button></div>` : html`<button class="k s" style="margin-top: 10px" onClick=${() => setGoal('')}>${I.plus}Задать цель</button>`}</div>
      <div class="tile" style="--d: .15s"><div class="th"><span class="tl" style="color: var(--ink)">Заметки</span><span class="sm">Cmd и Enter сохраняет</span></div>
        <textarea class="inp" rows="2" style="margin-top: 8px" placeholder="Новая заметка" value=${n} onInput=${(e) => setN(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && n.trim()) { const v = n.trim(); setN(''); P((cc) => ({ notes: [{ id: Date.now(), ts: Date.now(), pin: false, text: v }].concat(cc.notes || []) })); } }}></textarea>
        ${notes.map((x) => html`<div class="note"><div>${x.text}<small>${fdate(x.ts)}</small></div><button class="del" title="Скопировать" onClick=${() => A.copy(x.text, 'Заметка скопирована')}>${I.copy}</button><button class="del" title="Удалить" onClick=${() => P((cc) => ({ notes: cc.notes.filter((y) => y.id !== x.id) }))}>${I.x}</button></div>`)}</div>
    </div></div></div>`;
}

const stratText = (s) => [s.title + (s.code ? ' (' + s.code + ')' : ''), 'Период, ' + s.period, s.goal && 'Цель\n' + s.goal, s.doing && 'Что делаем\n' + s.doing, s.avoid && 'Чего не делаем\n' + s.avoid, s.check_text && 'Как поймем, что работает\n' + s.check_text].filter(Boolean).join('\n\n');
function Strategy({ d, A, setSheet }) {
  const [f, setF] = useState(0); const list = d.strats.filter((s) => f === 0 || s.period === PERIODS[f - 1]);
  return html`<div class="page"><div class="top"><div><h1>Стратегия</h1><div class="date">${pl(d.strats.length, ['стратегия', 'стратегии', 'стратегий'])}. Каждую можно скопировать целиком и отдать отделу</div></div><button class="k blue s" style="height: 32px; margin-top: 6px" onClick=${() => setSheet({ kind: 'strat' })}><span class="pl">${I.plus}</span>Новая стратегия</button></div>
  <div class="tile" style="--d: .03s; margin-top: 8px; display: flex; gap: 12px; align-items: flex-start"><span class="dot b">${I.strat}</span><div><b style="font-size: 13px">Зачем это</b><div class="sm" style="margin-top: 3px; line-height: 1.5">Стратегия на месяц или квартал в одном месте. Скопировал, вставил в чат отдела, и Claude работает по ней, а не по общим советам. Чем подробнее «что делаем» и «чего не делаем», тем точнее отдел.</div></div></div>
  <div class="sect"><span class="st">Стратегии</span><${Seg} small items=${['Все'].concat(PERIODS)} value=${f} onPick=${setF} /></div>
  ${list.length ? html`<div class="cards">${list.map((s, i) => html`<div class="tile" style=${'--d: ' + (0.03 + i * 0.04) + 's'}><div class="th"><div class="row" style="gap: 6px"><span class="tag k">${s.period}</span>${s.code && html`<span class="tag">${s.code}</span>`}</div><div class="row" style="gap: 4px"><button class="del" style="opacity: 1" title="Изменить" onClick=${() => setSheet({ kind: 'strat', s })}>${I.chev}</button><button class="del" style="opacity: 1" title="Удалить" onClick=${() => confirm('Удалить стратегию «' + s.title + '»?') && A.delStrat(s.id)}>${I.x}</button></div></div>
    <div style="font-size: 18px; font-weight: 780; letter-spacing: -.02em; margin-top: 10px">${s.title}</div>${s.goal && html`<div class="sm" style="margin-top: 4px; color: var(--sub)">${s.goal}</div>`}
    ${s.doing && html`<div class="lbl"><span>Что делаем</span></div><div style="font-size: 12.5px; line-height: 1.5; white-space: pre-wrap; max-height: 112px; overflow: hidden">${s.doing}</div>`}
    <div class="row" style="justify-content: space-between; margin-top: 14px"><span class="sm">обновлена ${fdate(s.updated_at)}</span><button class="k s" onClick=${() => A.copy(stratText(s), 'Стратегия скопирована, вставляй в чат отдела')}>${I.copy}Копировать</button></div></div>`)}</div>`
    : html`<div class="tile" style="text-align: center; padding: 40px"><div class="sm">Стратегий пока нет</div><button class="k s" style="margin-top: 12px" onClick=${() => setSheet({ kind: 'strat' })}>${I.plus}Новая стратегия</button></div>`}</div>`;
}

function Study({ d, A, setSheet }) {
  const [link, setLink] = useState(''); const [run, setRun] = useState(null); const [, tick] = useState(0);
  useEffect(() => { if (!run) return; const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t); }, [run]);
  const since = new Date(); since.setDate(since.getDate() - ((since.getDay() + 6) % 7)); since.setHours(0, 0, 0, 0);
  const week = d.notes.filter((n) => new Date(n.updated_at) >= since).reduce((s, n) => s + (n.minutes || 0), 0);
  const el = run ? Math.floor((Date.now() - run.start) / 1000) : 0;
  const stop = () => { const m = Math.max(1, Math.round(el / 60)); const n = d.notes.find((x) => x.id === run.id); setRun(null); if (n) A.saveNote({ id: n.id, minutes: (n.minutes || 0) + m }); };
  const start = async () => { const n = await A.saveNote({ title: link ? 'Видео ' + fdate(new Date()) : 'Сессия ' + fdate(new Date()), link: link || null, body: '' }); setLink(''); if (n) { setRun({ id: n.id, start: Date.now() }); setSheet({ kind: 'note', n }); } };
  return html`<div class="page"><div class="top"><div><h1>Учеба</h1><div class="date">${pl(d.notes.length, ['заметка', 'заметки', 'заметок'])}</div></div><div class="row" style="gap: 8px; margin-top: 6px"><button class="k s" onClick=${() => setSheet({ kind: 'note', n: { title: '', body: '', link: '' } })}>${I.plus}Новая заметка</button>${run ? html`<button class="k ink s" onClick=${stop}>${I.clock}${Math.floor(el / 60)}:${pad(el % 60)}, открыть дверь</button>` : html`<button class="k ink s" onClick=${start}>${I.clock}Закрыть дверь</button>`}</div></div>
  <div style="max-width: 780px; margin: 30px auto 0"><div class="sm" style="color: var(--ink); font-weight: 600">Учеба.</div>
  <div style="font-size: 34px; line-height: 1.22; font-weight: 500; letter-spacing: -.02em; margin-top: 18px; animation: ink .5s var(--o) backwards">Сначала научись подчиняться правилам сам.<br />Только тогда сможешь ставить их другим.</div>
  <div class="cap" style="margin-top: 18px; letter-spacing: .12em; font-size: 9.5px">Марк Аврелий, Размышления</div>
  <div class="row" style="gap: 8px; margin-top: 26px"><input class="inp" placeholder="С какого видео заметки? Вставь ссылку YouTube или Loom" value=${link} onInput=${(e) => setLink(e.target.value)} /><button class="k blue s" style="height: 38px" onClick=${start}>Начать</button></div>
  <div class="tile" style="margin-top: 14px; display: flex; align-items: center; gap: 14px"><${Ticks} frac=${Math.min(1, week / 300)} size=${54} /><div><div class="cap">Эта неделя</div><div style="font-size: 20px; font-weight: 780">${week} мин</div><div class="sm">цель 300 минут в неделю</div></div></div>
  <div class="th" style="margin-top: 22px"><span class="tl" style="color: var(--ink)">Последние</span><span class="sm">${d.notes.length}</span></div>
  ${d.notes.length ? d.notes.map((n, i) => html`<button class="li" style=${'--d: ' + (0.03 + i * 0.03) + 's; width: 100%; text-align: left'} onClick=${() => setSheet({ kind: 'note', n })}><div style="flex: 1; min-width: 0"><b>${n.title}</b><div class="sub" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${(n.body || '').split('\n')[0] || 'пустая'}</div></div>${n.link && html`<span class="tag">${I.link}видео</span>`}<span class="sm">${fdate(n.created_at)}</span><span class="sm">${pl((n.body || '').split(/\s+/).filter(Boolean).length, ['слово', 'слова', 'слов'])}</span>${n.minutes ? html`<span class="sm">${n.minutes} мин</span>` : ''}</button>`) : html`<div class="empty">Заметок пока нет. Вставь ссылку на видео и нажми «Начать», таймер пойдет сам.</div>`}</div></div>`;
}

function Leads({ d, A }) {
  const [f, setF] = useState(0);
  const L = d.leads; const nw = L.filter((l) => l.stage === 'new'), sent = L.filter((l) => l.stage === 'sent'), rep = L.filter((l) => l.i_replied);
  const list = [nw, sent, rep][f];
  return html`<div class="page"><div class="top"><div><h1>Лиды</h1><div class="date">Люди, которые поставили плюс под постом в Threads или написали в Telegram</div></div></div>
  <div class="g" style="grid-template-columns: repeat(3, minmax(0,1fr)); margin-top: 8px">
    <div class="tile" style="--d: .03s"><span class="tl">Ждут гайд, еще не отправлен</span><div class="val"><${Count} to=${nw.length} /></div><div class="sm" style="margin-top: 4px">отправь, пока они помнят пост</div></div>
    <div class="tile" style="--d: .06s"><span class="tl">Гайд отправлен</span><div class="val"><${Count} to=${sent.length} /></div><div class="sm" style="margin-top: 4px">из них ответили ${rep.length}</div></div>
    <div class="tile" style="--d: .09s"><span class="tl">Ответили на гайд</span><div class="val"><${Count} to=${rep.length} /></div><div class="sm" style="margin-top: 4px">${sent.length ? Math.round(rep.length / sent.length * 100) + '% от отправленных' : 'пока некому было'}</div></div>
  </div>
  <div class="sect"><span class="st">Список</span><${Seg} small items=${['Ждут гайд', 'Отправлен', 'Ответили']} value=${f} onPick=${setF} /></div>
  <div class="tile">${list.length ? list.slice(0, 60).map((l, i) => html`<div class="li" style=${'--d: ' + Math.min(0.4, i * 0.02) + 's'}><span class=${'dot' + (l.stage === 'new' ? ' b' : ' g')}>${(l.username || l.name || '?')[0].toUpperCase()}</span><div style="flex: 1; min-width: 0"><b>${l.username ? '@' + l.username : l.name}</b><div class="sub" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${l.source === 'lm' ? 'Плюс под постом' : 'Telegram'}${l.post_text ? ', ' + l.post_text.slice(0, 60) : ''}, ${fdate(l.created_at)}</div></div>
    ${l.username && html`<a class="k s" href=${'https://www.threads.net/@' + l.username} target="_blank" rel="noopener">Профиль</a>`}
    ${l.stage === 'new' ? html`<button class="k ink s" onClick=${() => A.patchLead(l.id, { stage: 'sent', sent_at: new Date().toISOString() })}>Гайд отправил</button>` : !l.i_replied ? html`<button class="k s" onClick=${() => A.patchLead(l.id, { i_replied: true })}>Ответил</button>` : html`<span class="tag b">ответил</span>`}</div>`) : html`<div class="empty">Здесь пусто</div>`}</div></div>`;
}

function Threads({ d }) {
  const tk = todayK(); const today = d.posts.filter((p) => dk(p.posted_at) === tk);
  const views = d.views.map((v) => v.views || 0); const v7 = views.slice(-7).reduce((a, b) => a + b, 0), p7 = views.slice(-14, -7).reduce((a, b) => a + b, 0);
  const byDay = {}; d.fol.forEach((f) => { byDay[dk(f.ts)] = f.followers; }); const fs = Object.keys(byDay).sort().map((k) => byDay[k]); const fNow = fs[fs.length - 1] || 0, fW = fs.length > 7 ? fNow - fs[fs.length - 8] : 0;
  const top = d.posts.slice().sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 8);
  return html`<div class="page"><div class="top"><div><h1>Threads</h1><div class="date">Подтягивается сам каждые 20 минут</div></div></div>
  <div class="g" style="grid-template-columns: 1.6fr 1fr; margin-top: 8px">
    <div class="tile" style="--d: .03s"><div class="th"><span class="tl">Просмотры за 7 дней</span>${p7 > 0 && html`<span class="chip blue">${I.up}${v7 >= p7 ? '+' : ''}${Math.round((v7 - p7) / p7 * 100)}% к прошлым 7 дням</span>`}</div><div class="val">${num(v7)}</div><${Line} vals=${views} blue h=${170} /><div class="ax"><span>30 дней назад</span><span>сегодня</span></div></div>
    <div class="g" style="grid-template-columns: 1fr; align-content: start">
      <div class="tile" style="--d: .06s"><div class="gauge" style="margin-top: 0"><${Ticks} frac=${Math.min(1, today.length / 6)} size=${84} /><div class="bars"><div class="th"><span class="tl">Постов сегодня</span><span class="chip">норма 6</span></div><div class="pill" style="margin-top: 8px"><i style=${'width: ' + Math.min(100, today.length / 6 * 100) + '%'}></i><span class=${today.length >= 3 ? 'w' : ''}>${today.length} вышло</span><span>${Math.max(0, 6 - today.length)} осталось</span></div><div class="sm" style="margin-top: 6px">считаются с полуночи</div></div></div></div>
      <div class="tile" style="--d: .09s"><div class="th"><span class="tl">Подписчики</span>${fW !== 0 && html`<span class="chip blue">${I.up}${fW > 0 ? '+' : ''}${fW} за неделю</span>`}</div><div class="val">${num(fNow)}</div></div>
    </div></div>
  <div class="tile" style="--d: .12s; margin-top: 10px"><div class="th"><span class="tl" style="color: var(--ink)">Лучшие посты за 30 дней</span><span class="sm">по просмотрам</span></div>
  ${top.length ? top.map((p, i) => html`<a class="li" href=${p.permalink} target="_blank" rel="noopener" style=${'--d: ' + (0.05 + i * 0.03) + 's'}><span class="dot g">${i + 1}</span><div style="flex: 1; min-width: 0"><b style="display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${(p.text || '').split('\n')[0]}</b><div class="row sub" style="gap: 12px"><span class="row" style="gap: 4px">${I.eye}${num(p.views)}</span><span class="row" style="gap: 4px">${I.heart}${p.likes || 0}</span><span class="row" style="gap: 4px">${I.reply}${p.replies || 0}</span><span>${fdate(p.posted_at)}</span></div></div></a>`) : html`<div class="empty">Постов за месяц нет</div>`}</div></div>`;
}

function Analytics({ d }) {
  const done = d.tasks.filter((t) => t.done_at);
  const days = Array.from({ length: 30 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 29 + i); return dk(x); });
  const perDay = days.map((k) => done.filter((t) => dk(t.done_at) === k).length);
  const w7 = done.filter((t) => Date.now() - new Date(t.done_at) < 7 * 864e5);
  const hours = Array(24).fill(0); done.forEach((t) => hours[new Date(t.done_at).getHours()]++); const mh = Math.max(1, ...hours);
  const since = Date.now() - 30 * 864e5;
  const views30 = d.views.reduce((s, v) => s + (v.views || 0), 0);
  const plus = d.leads.filter((l) => new Date(l.created_at) >= since), sent = plus.filter((l) => l.stage === 'sent'), rep = plus.filter((l) => l.i_replied);
  const fun = [['Просмотры', num(views30), 'за 30 дней'], ['Поставили плюс', plus.length, views30 ? (plus.length / views30 * 100).toFixed(2).replace('.', ',') + '% от просмотров' : ''], ['Гайд отправлен', sent.length, plus.length ? Math.round(sent.length / plus.length * 100) + '% от плюсов' : ''], ['Ответили', rep.length, sent.length ? Math.round(rep.length / sent.length * 100) + '% от отправленных' : '']];
  const stall = d.clients.map((c) => ({ n: c.name, k: (c.tasks || []).filter((x) => !x.done).length })).sort((a, b) => b.k - a.k);
  return html`<div class="page"><div class="top"><div><h1>Аналитика</h1><div class="date">Только из твоих данных в LARP и Threads</div></div></div>
  <div class="tile" style="--d: .03s; margin-top: 8px"><div class="th"><span class="tl" style="color: var(--ink)">Воронка Threads за 30 дней</span><span class="sm">от просмотра поста до ответа на гайд</span></div>
    <div class="fun" style="grid-template-columns: repeat(4, minmax(0,1fr)); margin-top: 10px">${fun.map((f, i) => html`<div class=${'fs' + (i === 3 ? ' last' : '')} style=${'--d: ' + (0.05 + i * 0.04) + 's'}><div class="t">${f[0]}</div><div class="a">${f[1]}</div><div class="c">${f[2]}</div></div>`)}</div></div>
  <div class="g" style="grid-template-columns: 1.4fr 1fr; margin-top: 10px">
    <div class="tile" style="--d: .06s"><div class="th"><span class="tl" style="color: var(--ink)">Закрыто задач по дням, 30 дней</span><span class="chip">${pl(done.filter((t) => new Date(t.done_at) >= since).length, TW)}</span></div><${Line} vals=${perDay} h=${160} /><div class="ax"><span>${fdate(days[0])}</span><span>сегодня</span></div></div>
    <div class="tile deps" style="--d: .09s"><div class="th"><span class="tl" style="color: var(--ink)">За 7 дней по отделам</span><span class="chip">${pl(w7.length, TW)}</span></div>${DEPTS.map((n, i) => { const x = w7.filter((t) => t.dept === i).length; return html`<div class="pill" style="margin-top: 8px"><i style=${'width: ' + (w7.length ? x / w7.length * 100 : 0) + '%'}></i><span class=${w7.length && x / w7.length >= 0.5 ? 'w' : ''}>${n}</span><span>${x}</span></div>`; })}</div>
  </div>
  <div class="g" style="grid-template-columns: 1.4fr 1fr; margin-top: 10px">
    <div class="tile" style="--d: .12s"><div class="th"><span class="tl" style="color: var(--ink)">В какие часы ты закрываешь задачи</span><span class="sm">${done.length ? 'больше всего в ' + hours.indexOf(Math.max(...hours)) + ':00' : 'пока нет данных'}</span></div><div style="display: grid; grid-template-columns: repeat(24, minmax(0,1fr)); gap: 3px; margin-top: 14px">${hours.map((h, i) => html`<i title=${i + ':00, ' + h} style=${'display: block; height: 34px; border-radius: 6px; background: var(--ink); opacity: ' + (0.05 + h / mh * 0.95).toFixed(2) + '; animation: fade .3s ease-out ' + (0.2 + i * 0.012).toFixed(3) + 's backwards'}></i>`)}</div><div class="ax"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div></div>
    <div class="tile" style="--d: .15s"><div class="th"><span class="tl" style="color: var(--ink)">Где больше всего открытых задач</span></div>${stall.map((s, i) => html`<div class="li" style=${'--d: ' + (0.1 + i * 0.03) + 's'}><b style="flex: 1">${s.n}</b><span class="m">${pl(s.k, TW)}</span></div>`)}</div>
  </div></div>`;
}

function Sheet({ sheet, setSheet, d, A }) {
  const close = () => setSheet(null);
  const s0 = sheet.s || {}, n0 = sheet.n || {};
  const [v, setV] = useState(sheet.kind === 'strat' ? { title: s0.title || '', code: s0.code || '', period: s0.period || 'Месяц', goal: s0.goal || '', doing: s0.doing || '', avoid: s0.avoid || '', check_text: s0.check_text || '' } : sheet.kind === 'note' ? { title: n0.title || '', body: n0.body || '', link: n0.link || '' } : { title: '', dept: 0, client: '', today: true });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const save = () => {
    if (sheet.kind === 'task') { if (!v.title.trim()) return; A.addTasks([{ title: v.title.trim(), dept: v.dept, client: v.client || null, today: v.today }]); }
    if (sheet.kind === 'strat') { if (!v.title.trim()) return; A.saveStrat(s0.id ? { id: s0.id, ...v } : v); }
    if (sheet.kind === 'note') { A.saveNote(n0.id ? { id: n0.id, ...v, title: v.title || 'Без названия' } : { ...v, title: v.title || 'Без названия' }); }
    close();
  };
  const chips = (list, cur, pick) => html`<div class="chs">${list.map((x, i) => html`<span class=${cur === i ? 'on' : ''} style="cursor: pointer" onClick=${() => pick(i)}>${x}</span>`)}</div>`;
  const title = { task: 'Новая задача', strat: s0.id ? 'Стратегия' : 'Новая стратегия', note: n0.id ? 'Заметка' : 'Новая заметка' }[sheet.kind];
  return html`<div class="scrim" onClick=${close}></div><div class="sheet" role="dialog" aria-modal="true" style="max-height: 88vh; overflow: auto"><div class="grab"></div>
  <div class="th"><div><div class="cap" style="font-size: 9.5px; letter-spacing: .14em">${{ task: 'СЕГОДНЯ', strat: 'СТРАТЕГИЯ', note: 'УЧЕБА' }[sheet.kind]}</div><div style="font-size: 24px; font-weight: 700; letter-spacing: -.03em">${title}</div></div><button class="k s" style="width: 32px; padding: 0; border-radius: 50%" onClick=${close}>${I.x}</button></div>
  <div class="box" style="margin-top: 14px">
  ${sheet.kind === 'task' && html`<div class="flbl">Что сделать</div><input class="field" value=${v.title} onInput=${(e) => setV({ ...v, title: e.target.value, dept: guessDept(e.target.value) })} onKeyDown=${(e) => e.key === 'Enter' && save()} placeholder="Например, дожать теплых в директе" />
    <div class="flbl">Отдел</div>${chips(DEPTS, v.dept, (i) => setV({ ...v, dept: i }))}
    <div class="flbl">Клиент</div>${chips(['Свое'].concat(d.clients.map((c) => c.name)), v.client ? d.clients.findIndex((c) => c.name === v.client) + 1 : 0, (i) => setV({ ...v, client: i ? d.clients[i - 1].name : '' }))}
    <div class="flbl">Когда</div>${chips(['Сегодня', 'Потом'], v.today ? 0 : 1, (i) => setV({ ...v, today: i === 0 }))}`}
  ${sheet.kind === 'strat' && html`<div class="g" style="grid-template-columns: 2fr 1fr"><div><div class="flbl">Название</div><input class="field" value=${v.title} onInput=${set('title')} placeholder="Например, декабрь, два запуска и рассылки" /></div><div><div class="flbl">Короткое имя</div><input class="field" value=${v.code} onInput=${set('code')} placeholder="ДЕК" /></div></div>
    <div class="flbl">Период</div>${chips(PERIODS, PERIODS.indexOf(v.period), (i) => setV({ ...v, period: PERIODS[i] }))}
    <div class="flbl">Цель</div><input class="field" value=${v.goal} onInput=${set('goal')} placeholder="К чему придем в конце периода" />
    <div class="flbl">Что делаем</div><textarea class="field" style="height: 120px; padding: 10px; line-height: 1.5" value=${v.doing} onInput=${set('doing')} placeholder="Шаги, каналы, ритм. Чем подробнее, тем точнее отдел"></textarea>
    <div class="flbl">Чего не делаем</div><textarea class="field" style="height: 80px; padding: 10px; line-height: 1.5" value=${v.avoid} onInput=${set('avoid')} placeholder="От чего отказываемся в этом периоде"></textarea>
    <div class="flbl">Как поймем, что работает</div><textarea class="field" style="height: 70px; padding: 10px; line-height: 1.5" value=${v.check_text} onInput=${set('check_text')} placeholder="Какие цифры или события покажут, что стратегия работает"></textarea>`}
  ${sheet.kind === 'note' && html`<div class="flbl">Название</div><input class="field" value=${v.title} onInput=${set('title')} placeholder="О чем заметка" />
    <div class="flbl">Ссылка на видео</div><input class="field" value=${v.link} onInput=${set('link')} placeholder="YouTube, Loom или Vimeo" />
    <div class="flbl">Заметки</div><textarea class="field" style="height: 260px; padding: 12px; line-height: 1.6; font-size: 14px" value=${v.body} onInput=${set('body')} placeholder="Пиши по ходу"></textarea>`}
  </div>
  <div class="row" style="justify-content: flex-end; gap: 10px; margin-top: 16px">${sheet.kind === 'strat' && s0.id && html`<button class="k s" onClick=${() => A.copy(stratText(v), 'Стратегия скопирована')}>${I.copy}Копировать</button>`}${sheet.kind === 'note' && n0.id && html`<button class="sm" style="padding: 0 8px" onClick=${() => { if (confirm('Удалить заметку?')) { A.delNote(n0.id); close(); } }}>Удалить</button>`}<button class="sm" style="padding: 0 8px" onClick=${close}>Отмена</button><button class="k ink" onClick=${save}>Сохранить</button></div></div>`;
}

render(html`<${App} />`, document.getElementById('app'));
