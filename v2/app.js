import { html, render, useState, useEffect, useRef, useMemo } from './vendor/preact-htm.js';

const SB_URL = 'https://rasxfuhxmqiygywscddd.supabase.co';
const SB_KEY = 'sb_publishable_qUSExGJQRkrJBmD0sEbCqA_mMqjrH9Z';
const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const DEPTS = ['Client Revenue', 'New Business', 'Marketing'];
const OLD_APP = '../';
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => { const x = new Date(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
const todayKey = () => dayKey(new Date());
const usd = (n) => '$' + Math.round(n || 0).toLocaleString('en-US');
const usdK = (n) => (n >= 1000 ? '$' + (Math.round(n / 100) / 10).toString() + 'k' : '$' + Math.round(n));
const MONTHS = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const MONTHS_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_N = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const fmtDate = (k) => { if (!k) return ''; const d = new Date(k + 'T12:00:00'); return d.getDate() + ' ' + MONTHS_G[d.getMonth()]; };
const pl = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return n + ' ' + (a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2]); };
const TASKW = ['задача', 'задачи', 'задач'];
const guessDept = (t) => { const l = t.toLowerCase(); return /рассыл|холодн|лид|парс|outreach/.test(l) ? 1 : /пост|threads|тредс|telegram|телег|канал|лид-магнит|reels|рилс/.test(l) ? 2 : 0; };

const I = {
  today: html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>`,
  clients: html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.8 7.8a2 2 0 0 1 2-2h3.5l1.6 1.7h7.3a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2z"/></svg>`,
  leads: html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.7-3 2.9-4.6 5.5-4.6s4.8 1.6 5.5 4.6M16 6a3 3 0 0 1 0 5.6M17.5 14.6c1.5.6 2.6 2 3 4.4"/></svg>`,
  mk: html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1zM16 9a4 4 0 0 1 0 6"/></svg>`,
  an: html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19V11M12 19V5M19 19v-6"/></svg>`,
  plus: html`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  eye: html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>`,
  sun: html`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>`,
  sync: html`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.6-4.4M4 13a8 8 0 0 0 14.6 4.4"/><path d="M5 3v4h4M19 21v-4h-4"/></svg>`,
  chev: html`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>`,
  up: html`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>`,
  check: html`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
  x: html`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  inbox: html`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.5 6.5 5h11l2.5 8.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13.5h5l1 2h4l1-2h5"/></svg>`
};

/* button light that follows the cursor, and car parallax */
document.addEventListener('pointermove', (e) => {
  const k = e.target.closest && e.target.closest('.k');
  if (k) { const r = k.getBoundingClientRect(); k.style.setProperty('--mx', (e.clientX - r.left) + 'px'); k.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
  const st = e.target.closest && e.target.closest('.stage');
  if (st) { const r = st.getBoundingClientRect(); st.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); st.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); }
}, { passive: true });

function Seg({ items, value, onPick, big }) {
  const n = items.length;
  return html`<div class=${'seg' + (big ? ' big' : '')}><span class="th" style=${'width: calc((100% - 6px) / ' + n + '); transform: translateX(' + (value * 100) + '%)'}></span>${items.map((t, i) => html`<button class=${value === i ? 'on' : ''} onClick=${() => onPick(i)}>${t}</button>`)}</div>`;
}

function Ticks({ frac, size = 84 }) {
  const ticks = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2 - Math.PI / 2; const p = (r) => [48 + Math.cos(a) * r, 48 + Math.sin(a) * r]; const u = p(36), w = p(45); return html`<line class=${'tick' + (i < Math.round(frac * 36) ? ' on' : '')} x1=${u[0].toFixed(1)} y1=${u[1].toFixed(1)} x2=${w[0].toFixed(1)} y2=${w[1].toFixed(1)} />`; });
  return html`<svg width=${size} height=${size} viewBox="0 0 96 96" role="img" aria-label=${Math.round(frac * 100) + '%'}>${ticks}<text x="48" y="54" text-anchor="middle" fill="currentColor" style="font-size: 19px; font-weight: 800">${Math.round(frac * 100)}%</text></svg>`;
}

function Line({ vals, label }) {
  if (!vals || vals.length < 2) return html`<div class="empty">Данных пока мало для графика</div>`;
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * 300, 108 - (v - min) / span * 90]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  return html`<svg class="chart" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label=${label}><line class="grid" x1="0" y1="30" x2="300" y2="30"/><line class="grid" x1="0" y1="70" x2="300" y2="70"/><line class="grid" x1="0" y1="110" x2="300" y2="110"/><path class="ar" d=${d + ' L300 120 L0 120 Z'} fill="rgba(30,91,255,.09)"/><path class="ln" pathLength="1" d=${d}/><circle class="dot" cx=${last[0].toFixed(1)} cy=${last[1].toFixed(1)} r="3.5"/></svg>`;
}

function CountUp({ value }) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now(), a = from.current, b = value; let raf;
    const run = (t) => { const p = Math.min(1, (t - start) / 1300); const e = 1 - Math.pow(1 - p, 4); setV(a + (b - a) * e); if (p < 1) raf = requestAnimationFrame(run); else from.current = b; };
    raf = requestAnimationFrame(run); return () => cancelAnimationFrame(raf);
  }, [value]);
  return usd(v);
}

function Login() {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const [err, setErr] = useState('');
  const go = async () => { setErr(''); const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: location.origin + location.pathname } }); if (error) setErr(error.message); else setSent(true); };
  return html`<div class="root"><div></div><div class="login page"><h1>LARP</h1><div class="date" style="margin-bottom: 18px">Вход по ссылке на почту</div>
  ${sent ? html`<div class="tile">Ссылка ушла на ${email}. Открой ее на этом устройстве.</div>` : html`<input class="big-in" type="email" placeholder="Почта" value=${email} onInput=${(e) => setEmail(e.target.value)} onKeyDown=${(e) => e.key === 'Enter' && go()} /><div style="margin-top: 10px"><button class="k blue" onClick=${go}>Получить ссылку</button></div>`}
  ${err && html`<div class="note">${err}</div>`}</div></div>`;
}

function App() {
  const [session, setSession] = useState(undefined);
  const [dark, setDark] = useState(() => localStorage.getItem('larp2.dark') === '1');
  const [page, setPage] = useState(0);
  const [hide, setHide] = useState(() => localStorage.getItem('larp2.hide') === '1');
  const [d, setD] = useState({ tasks: [], pays: [], goal: 10000, clients: [], leads: [], fol: [], posts24: 0, views: [], loaded: false });
  const [sync, setSync] = useState('ok');
  const [toast, setToast] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [ai, setAi] = useState(false);

  useEffect(() => { sb.auth.getSession().then(({ data }) => setSession(data.session)); const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s)); return () => data.subscription.unsubscribe(); }, []);
  useEffect(() => { document.body.classList.toggle('dk', dark); localStorage.setItem('larp2.dark', dark ? '1' : '0'); }, [dark]);
  useEffect(() => { localStorage.setItem('larp2.hide', hide ? '1' : '0'); }, [hide]);

  const load = async () => {
    const since = new Date(Date.now() - 31 * 864e5).toISOString();
    const [t, p, s, c, l, f, po, v] = await Promise.all([
      sb.from('larp_tasks').select('*').order('ord'),
      sb.from('larp_payments').select('*').order('created_at'),
      sb.from('larp_settings').select('*').maybeSingle(),
      sb.from('clients').select('id,name,tasks,ord').order('ord'),
      sb.from('leads').select('id,name,username,stage,source,i_replied,sent_at,created_at,note').order('created_at', { ascending: false }).limit(1000),
      sb.from('threads_followers').select('ts,followers').gte('ts', since).order('ts'),
      sb.from('threads_posts').select('id', { count: 'exact', head: true }).gte('posted_at', new Date(Date.now() - 864e5).toISOString()),
      sb.from('threads_views_daily').select('day,views').order('day', { ascending: false }).limit(14)
    ]);
    const err = [t, p, c].find((r) => r.error);
    if (err) { setSync('err'); setToast({ text: 'Не загрузилось: ' + err.error.message }); }
    setD({ tasks: t.data || [], pays: p.data || [], goal: (s.data && Number(s.data.goal)) || 10000, clients: c.data || [], leads: l.data || [], fol: f.data || [], posts24: po.count || 0, views: v.data || [], loaded: true });
  };
  useEffect(() => { if (!session) return; load(); const onVis = () => { if (document.visibilityState === 'visible') load(); }; document.addEventListener('visibilitychange', onVis); return () => document.removeEventListener('visibilitychange', onVis); }, [session && session.user.id]);

  /* every save shows its state, errors never stay silent */
  const save = async (fn) => { setSync('busy'); const { error } = await fn(); if (error) { setSync('err'); setToast({ text: 'Не сохранилось: ' + error.message }); load(); } else setSync('ok'); };
  const patchTask = (id, patch) => { setD((x) => ({ ...x, tasks: x.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })); return save(() => sb.from('larp_tasks').update(patch).eq('id', id)); };
  const addTasks = async (rows) => {
    setSync('busy');
    const { data, error } = await sb.from('larp_tasks').insert(rows.map((r, i) => ({ dept: 0, today: true, ord: Date.now() / 1000 + i, ...r }))).select();
    if (error) { setSync('err'); setToast({ text: 'Не сохранилось: ' + error.message }); return; }
    setSync('ok'); setD((x) => ({ ...x, tasks: x.tasks.concat(data) }));
  };
  const delTask = (id) => { setD((x) => ({ ...x, tasks: x.tasks.filter((t) => t.id !== id) })); return save(() => sb.from('larp_tasks').delete().eq('id', id)); };
  const syncClientTask = async (t, done) => {
    if (!t.src_client_id) return;
    const { data, error } = await sb.from('clients').select('tasks').eq('id', t.src_client_id).single();
    if (error || !data) return;
    const list = (data.tasks || []).map((x) => (x.id === t.src_task_id ? { ...x, done: done } : x));
    await save(() => sb.from('clients').update({ tasks: list }).eq('id', t.src_client_id));
    setD((x) => ({ ...x, clients: x.clients.map((c) => (c.id === t.src_client_id ? { ...c, tasks: list } : c)) }));
  };
  const toggleTask = (t) => { const done = !t.done; patchTask(t.id, { done: done, done_at: done ? new Date().toISOString() : null }); syncClientTask(t, done); };
  const addPay = async (row) => {
    setSync('busy');
    const { data, error } = await sb.from('larp_payments').insert(row).select();
    if (error) { setSync('err'); setToast({ text: 'Не сохранилось: ' + error.message }); return; }
    setSync('ok'); setD((x) => ({ ...x, pays: x.pays.concat(data) }));
  };
  const patchPay = (id, patch) => { setD((x) => ({ ...x, pays: x.pays.map((p) => (p.id === id ? { ...p, ...patch } : p)) })); return save(() => sb.from('larp_payments').update(patch).eq('id', id)); };
  const delPay = (id) => { setD((x) => ({ ...x, pays: x.pays.filter((p) => p.id !== id) })); return save(() => sb.from('larp_payments').delete().eq('id', id)); };
  const setGoal = (goal) => { setD((x) => ({ ...x, goal: goal })); return save(() => sb.from('larp_settings').upsert({ user_id: session.user.id, goal: goal, updated_at: new Date().toISOString() })); };

  if (session === undefined) return html`<div class="root"></div>`;
  if (!session) return html`<${Login} />`;

  const ctx = { d, page, setPage, hide, toggleTask, addTasks, delTask, patchTask, addPay, patchPay, delPay, setGoal, setSheet, setToast };
  const tabs = [['Сегодня', I.today], ['Клиенты', I.clients], null, ['Лиды', I.leads], ['Маркетинг', I.mk], ['Аналитика', I.an]];
  let n = -1;
  return html`<div class=${'root' + (dark ? ' dark' : '')}>
  <header>
    <div class="hl"><span class=${'chip sync' + (sync === 'err' ? ' err' : '')}>${I.sync}${sync === 'busy' ? 'Сохраняю' : sync === 'err' ? 'Ошибка, обновил данные' : 'Сохранено'}</span></div>
    <nav class="nav" aria-label="Разделы">${tabs.map((t) => { if (!t) return html`<span class="word">LARP</span>`; n++; const i = n; return html`<button class=${'nt' + (page === i ? ' on' : '')} onClick=${() => setPage(i)}>${t[1]}${t[0]}</button>`; })}</nav>
    <div class="hr"><button class="k sm2" onClick=${() => setHide(!hide)}>${I.eye}${hide ? 'Показать $' : 'Скрыть $'}</button><button class="icb" aria-label="Тема" onClick=${() => setDark(!dark)}>${I.sun}</button><button class="av" title="Выйти" onClick=${() => confirm('Выйти из LARP?') && sb.auth.signOut()}>${(session.user.email || 'A')[0].toUpperCase()}</button></div>
  </header>
  <div class="shell"><main class=${hide ? 'hide' : ''}><div class="scroll" key=${page}>
    ${!d.loaded ? html`<div class="empty">Загружаю</div>` : page === 0 ? html`<${Today} ...${ctx} />` : page === 1 ? html`<${Clients} ...${ctx} />` : page === 2 ? html`<${Leads} ...${ctx} />` : page === 3 ? html`<${Marketing} ...${ctx} />` : html`<${Analytics} ...${ctx} />`}
  </div></main></div>
  <button class="bub" aria-label="Задачи от отдела" onClick=${() => setAi(!ai)}>${I.inbox}</button>
  ${ai && html`<${Paste} onClose=${() => setAi(false)} onAdd=${(rows) => { addTasks(rows); setAi(false); setPage(0); }} clients=${d.clients} />`}
  ${toast && html`<div class="toast" key=${toast.text}><span class="ti">${I.inbox}</span><span>${toast.text}</span><button class="later" onClick=${() => setToast(null)}>Закрыть</button></div>`}
  ${sheet && html`<${Sheet} sheet=${sheet} close=${() => setSheet(null)} ...${ctx} />`}
  </div>`;
}

function Paste({ onClose, onAdd, clients }) {
  const [txt, setTxt] = useState('');
  const go = () => {
    const names = clients.map((c) => c.name);
    const rows = txt.split('\n').map((l) => l.replace(/^\s*(?:[-*\u2022\u2013\u2014]|\d+[.)])\s*/, '').trim()).filter(Boolean).map((l) => {
      const low = l.toLowerCase(); const who = names.find((n) => low.includes(n.toLowerCase().slice(0, Math.max(3, n.length - 1))));
      return { title: l, dept: guessDept(l), client: who || null };
    });
    if (rows.length) onAdd(rows);
  };
  return html`<div class="pop"><b>Задачи от отдела</b><p>Вставь, что скинул Claude отдела. Каждая строка станет задачей на сегодня, отдел и клиент определятся по словам.</p>
  <textarea class="field" rows="5" placeholder="Каждая задача с новой строки" value=${txt} onInput=${(e) => setTxt(e.target.value)}></textarea>
  <div class="sh-foot" style="margin-top: 10px"><button class="ghost" onClick=${onClose}>Отмена</button><button class="k blue sm2" style="height: 30px" onClick=${go}>Добавить</button></div></div>`;
}

function Today({ d, toggleTask, addTasks, delTask, patchTask, patchPay, setSheet, setToast, setPage, setGoal }) {
  const [filter, setFilter] = useState(0);
  const [quick, setQuick] = useState('');
  const now = new Date(), tk = todayKey(), ym = tk.slice(0, 7);
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1); const pym = dayKey(prev).slice(0, 7);
  const paid = d.pays.filter((p) => p.status === 'paid');
  const month = paid.filter((p) => (p.paid_at || '').slice(0, 7) === ym).reduce((s, p) => s + Number(p.amount), 0);
  const last = paid.filter((p) => (p.paid_at || '').slice(0, 7) === pym).reduce((s, p) => s + Number(p.amount), 0);
  const delta = last ? Math.round((month - last) / last * 100) : null;
  const owed = d.pays.filter((p) => p.status === 'expected').sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const todayTasks = d.tasks.filter((t) => t.today && (!t.done || (t.done_at && dayKey(t.done_at) === tk)));
  const shown = todayTasks.filter((t) => filter === 0 || t.dept === 0).sort((a, b) => a.dept - b.dept || a.ord - b.ord);
  const later = d.tasks.filter((t) => !t.today && !t.done);
  const doneN = todayTasks.filter((t) => t.done).length, allN = todayTasks.length;
  const next = todayTasks.filter((t) => !t.done).sort((a, b) => a.dept - b.dept || a.ord - b.ord)[0];
  const taken = new Set(d.tasks.filter((t) => t.src_task_id && !t.done).map((t) => t.src_task_id));
  const fromClients = d.clients.flatMap((c) => (c.tasks || []).filter((x) => !x.done && !taken.has(x.id)).map((x) => ({ c, x })));
  const goalLeft = Math.max(0, d.goal - month);
  const copy = async (p) => { const text = 'Привет! Напоминаю про оплату ' + usd(p.amount) + (p.due ? ' до ' + fmtDate(p.due) : '') + '. Спасибо!'; try { await navigator.clipboard.writeText(text); setToast({ text: 'Текст напоминания скопирован, отправь ' + (p.client || 'клиенту') }); } catch (e) { setToast({ text: text }); } };
  const take = (c, x) => addTasks([{ title: x.text, dept: 0, client: c.name, src_client_id: c.id, src_task_id: x.id }]);
  const cal = useMemo(() => {
    const first = new Date(now.getFullYear(), now.getMonth(), 1); const lead = (first.getDay() + 6) % 7; const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const payBy = {}; paid.forEach((p) => { if ((p.paid_at || '').slice(0, 7) === ym) { const k = +p.paid_at.slice(8, 10); payBy[k] = (payBy[k] || 0) + Number(p.amount); } });
    const doneBy = {}; d.tasks.forEach((t) => { if (t.done_at && dayKey(t.done_at).slice(0, 7) === ym) { const k = +dayKey(t.done_at).slice(8, 10); doneBy[k] = (doneBy[k] || 0) + 1; } });
    const cells = []; let idx = 0;
    for (let w = 0; idx < lead + days; w++) {
      let ws = 0, any = false;
      for (let c = 0; c < 7; c++, idx++) {
        const n = idx - lead + 1;
        if (n < 1 || n > days) { cells.push(html`<div class="day empty"></div>`); continue; }
        const a = payBy[n] || 0; ws += a; if (n <= now.getDate()) any = true;
        cells.push(html`<div class=${'day' + (a ? ' pay' : '') + (n === now.getDate() ? ' today' : '') + (n > now.getDate() ? ' future' : '')} style=${'--d: ' + (idx * 0.012).toFixed(3) + 's'}><span class="n">${n}</span><span class="a money">${a ? '+' + usdK(a) : ''}</span><span class="t">${n <= now.getDate() && doneBy[n] ? pl(doneBy[n], TASKW) : ''}</span></div>`);
      }
      cells.push(html`<div class="wk" style=${'--d: ' + (idx * 0.012).toFixed(3) + 's'}><span class="t">Неделя</span><span class="a money">${ws ? '+' + usdK(ws) : any ? '$0' : ''}</span></div>`);
    }
    return cells;
  }, [d.pays, d.tasks]);
  const groups = DEPTS.map((name, i) => ({ name, i, items: shown.filter((t) => t.dept === i) })).filter((g) => g.items.length);
  return html`<div class="page">
  <div class="top"><div><h1>Сегодня</h1><div class="date">${WD[now.getDay()]}, ${now.getDate()} ${MONTHS_G[now.getMonth()]}</div></div>
  <div class="acts"><button class="k sm2" onClick=${() => setSheet({ kind: 'pay' })}>${I.plus}Оплата</button><button class="k blue" onClick=${() => setSheet({ kind: 'task' })}><span class="pl">${I.plus}</span>Задача</button></div></div>
  <div class="stage">
    <img class="car" src="porsche.jpg" alt="" />
    <div class="hero2"><div class="over">ЗАРАБОТАНО В ${MONTHS[now.getMonth()].toUpperCase()}</div><div class="big money"><${CountUp} value=${month} /></div>
    <div class="chips">${delta !== null && html`<span class="pill up">${I.up}${delta >= 0 ? '+' : ''}${delta}% к прошлому месяцу</span>`}<button class="pill ink2 money" onClick=${() => { const v = prompt('Цель на месяц в долларах', d.goal); if (v && !isNaN(+v) && +v > 0) setGoal(+v); }}>${goalLeft ? 'до цели ' + usd(goalLeft) : 'цель ' + usd(d.goal) + ' взята'}</button><button class="pill ink2" onClick=${() => setPage(4)}>Аналитика ${I.chev}</button></div>
    <div class="goalline"><i style=${'width: ' + Math.min(100, month / d.goal * 100).toFixed(1) + '%'}></i></div></div>
  </div>
  <div class="g3 over-car">
    <div class="tile glass" style="--d: .5s"><div class="th2"><span class="tl">Сейчас, по порядку отделов</span>${next && next.client && html`<span class="tag">${next.client}</span>`}</div>
      <div class="now">${next ? next.title : allN ? 'Все задачи на сегодня закрыты' : 'Задач на сегодня пока нет'}</div>
      <div class="row" style="margin-top: 12px"><span class="sm">${next ? DEPTS[next.dept] : allN ? 'Можно взять что-то из папок клиентов ниже' : 'Добавь задачу или вставь их от отдела'}</span>${next && html`<button class="k ink sm2" style="height: 30px" onClick=${() => toggleTask(next)}>Готово</button>`}</div></div>
    <div class="tile glass" style="--d: .58s"><div class="th2"><span class="tl">День</span><span class="pill">${doneN} из ${allN}</span></div>
      <div class="gauge" style="margin-top: 4px"><${Ticks} frac=${allN ? doneN / allN : 0} /><div class="bars"><div class="bar2"><i style=${'width: ' + (allN ? doneN / allN * 100 : 0) + '%'}></i><span class="w">Сделано</span><span>${doneN}</span></div><div class="bar2"><span>Осталось</span><span>${allN - doneN}</span></div></div></div></div>
  </div>
  <div class="sect"><span class="st">Задачи на сегодня</span><div class="acts"><span class="sm">${allN - doneN ? 'Осталось ' + (allN - doneN) : allN ? 'Все закрыто' : ''}</span><${Seg} items=${['Все', 'Только деньги']} value=${filter} onPick=${setFilter} /></div></div>
  <div class="tile" style="--d: .05s">
    ${groups.length ? groups.map((g) => html`<div class="grp"><span class="gname">${g.name}</span><span class="mini">${g.items.map((t) => html`<i class=${t.done ? 'on' : ''}></i>`)}</span></div>${g.items.map((t, j) => html`<div class=${'task' + (t.done ? ' done' : '')} style=${'--d: ' + (0.05 + j * 0.04) + 's'} key=${t.id}><button class="ck" aria-label="Готово" onClick=${() => toggleTask(t)}><i>${I.check}</i></button><span class="tt">${t.title}</span>${t.created_at && dayKey(t.created_at) < tk && !t.done && html`<span class="tag">со вчера</span>`}${t.client && html`<span class="tag">${t.client}</span>`}<button class="del" aria-label="Убрать в потом" title="Убрать в потом" onClick=${() => patchTask(t.id, { today: false })}>${I.chev}</button><button class="del" aria-label="Удалить" onClick=${() => delTask(t.id)}>${I.x}</button></div>`)}`) : html`<div class="empty">На сегодня пусто. Добавь задачу или вставь их от отдела кнопкой справа внизу.</div>`}
    <div class="addrow"><input placeholder="Быстрая задача, Enter" value=${quick} onInput=${(e) => setQuick(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && quick.trim()) { addTasks([{ title: quick.trim(), dept: guessDept(quick) }]); setQuick(''); } }} /></div>
    ${fromClients.length > 0 && html`<details class="from"><summary><span>Из папок клиентов, ${fromClients.length}</span>${I.chev}</summary>${fromClients.map(({ c, x }, i) => html`<div class="ct" style=${'animation-delay: ' + (i * 0.03) + 's'}><span class="tag">${c.name}</span><span>${x.text}</span><button class="k sm2" onClick=${() => take(c, x)}>На сегодня</button></div>`)}</details>`}
    ${later.length > 0 && html`<details class="from"><summary><span>Потом, ${later.length}</span>${I.chev}</summary>${later.map((t) => html`<div class="ct"><span>${t.title}</span>${t.client && html`<span class="tag">${t.client}</span>`}<button class="k sm2" onClick=${() => patchTask(t.id, { today: true })}>На сегодня</button></div>`)}</details>`}
  </div>
  <div class="sect"><span class="st">Ждем оплату</span><button class="lk" onClick=${() => setSheet({ kind: 'pay', status: 'expected' })}>Добавить ожидание</button></div>
  <div class="tile" style="--d: .1s">${owed.length ? owed.map((p) => html`<div class="owe"><div style="flex: 1; min-width: 0"><b>${p.client || 'Без клиента'}</b><span>${p.due ? 'до ' + fmtDate(p.due) : 'без срока'}${p.note ? ', ' + p.note : ''}</span></div><span class="cm money">${usd(p.amount)}</span><button class="k" onClick=${() => copy(p)}>Напомнить</button><button class="k ink" onClick=${() => patchPay(p.id, { status: 'paid', paid_at: todayKey() })}>Пришла</button></div>`) : html`<div class="empty">Никто не должен. Когда договоришься об оплате, добавь ее сюда, и LARP подскажет, кому напомнить.</div>`}</div>
  <div class="tile" style="--d: .15s; margin-top: 10px"><div class="th2"><span class="tl">${MONTHS_N[now.getMonth()]}</span><span class="sm">черный день, пришли деньги</span></div>
    <div class="cal">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс', 'Неделя'].map((w) => html`<div class="dow">${w}</div>`)}${cal}</div></div>
  </div>`;
}

function Clients({ d, setSheet }) {
  const ym = todayKey().slice(0, 7);
  return html`<div class="page"><div class="top"><div><h1>Клиенты</h1><div class="date">Деньги и открытые задачи по каждому. Папки открываются в привычном LARP</div></div></div>
  <div class="display">Клиенты</div>
  <div class="g2" style="grid-template-columns: repeat(2, minmax(0,1fr))">${d.clients.map((c, i) => {
    const ps = d.pays.filter((p) => p.client === c.name);
    const paidM = ps.filter((p) => p.status === 'paid' && (p.paid_at || '').slice(0, 7) === ym).reduce((s, p) => s + Number(p.amount), 0);
    const paidAll = ps.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
    const wait = ps.filter((p) => p.status === 'expected').reduce((s, p) => s + Number(p.amount), 0);
    const open = (c.tasks || []).filter((x) => !x.done);
    const share = paidAll + wait ? paidAll / (paidAll + wait) * 100 : 0;
    return html`<div class="tile ccard" style=${'--d: ' + (0.05 + i * 0.05) + 's'}><div class="th2"><div><div class="cn" style="font-size: 17px">${c.name}</div><div class="kind">${open.length ? pl(open.length, ['задача открыта', 'задачи открыты', 'задач открыто']) : 'все задачи закрыты'}</div></div><div style="text-align: right"><div class="cm money" style="font-size: 18px">${usd(paidM)}</div><div class="sm">в этом месяце</div></div></div>
    <div class="slider"><i style=${'width: ' + share + '%'}></i><u style=${'left: ' + share + '%'}></u></div><div class="scale"><span class="money">получено ${usd(paidAll)}</span><span class="money">${wait ? 'ждем ' + usd(wait) : 'никто не должен'}</span></div>
    ${open[0] && html`<div class="next">${I.chev}${open[0].text}</div>`}
    <div class="row" style="margin-top: 12px; justify-content: flex-end; gap: 8px"><button class="k sm2" onClick=${() => setSheet({ kind: 'pay', client: c.name })}>${I.plus}Оплата</button><a class="k sm2" href=${OLD_APP}>Открыть папку</a></div></div>`;
  })}</div></div>`;
}

function Leads({ d }) {
  const L = d.leads;
  const found = L.length, sent = L.filter((l) => l.stage === 'sent' || l.sent_at).length, replied = L.filter((l) => l.i_replied).length;
  const pct = (a, b) => (b ? Math.round(a / b * 100) + '%' : '');
  const fresh = L.filter((l) => l.stage === 'new').slice(0, 8), waiting = L.filter((l) => l.stage === 'sent').slice(0, 8);
  const steps = [['Нашли', found, ''], ['Написали', sent, pct(sent, found)], ['Ответили', replied, pct(replied, sent)]];
  return html`<div class="page"><div class="top"><div><h1>Лиды</h1><div class="date">Из твоей базы лидов. Писать и вести их пока в привычном LARP</div></div><a class="k sm2" href=${OLD_APP}>Открыть лиды</a></div>
  <div class="display">Лиды</div>
  <div class="tile" style="--d: .05s"><div class="th2"><span class="tl">Воронка</span><span class="sm">все время</span></div><div class="funnel" style="grid-template-columns: repeat(3, minmax(0,1fr))">${steps.map((s, i) => html`<div class=${'fs' + (i === 2 ? ' last' : '')} style=${'--d: ' + (0.08 + i * 0.05) + 's'}><div class="t">${s[0]}</div><div class="a">${s[1]}</div><div class="c">${s[2]}</div></div>`)}</div></div>
  <div class="g2" style="grid-template-columns: repeat(2, minmax(0,1fr)); margin-top: 10px">
    <div class="lane"><h4>Еще не написали<span>${L.filter((l) => l.stage === 'new').length}</span></h4>${fresh.map((l) => html`<div class="lead"><b>${l.name || l.username || 'Без имени'}</b><span>${l.source === 'lm' ? 'Взял лид-магнит' : l.source}${l.username ? ', @' + l.username : ''}</span></div>`)}</div>
    <div class="lane"><h4>Написали, ждем<span>${L.filter((l) => l.stage === 'sent').length}</span></h4>${waiting.map((l) => html`<div class="lead"><b>${l.name || l.username || 'Без имени'}</b><span>${l.sent_at ? 'написал ' + fmtDate(dayKey(l.sent_at)) : ''}</span></div>`)}</div>
  </div></div>`;
}

function Marketing({ d }) {
  const byDay = {}; d.fol.forEach((f) => { byDay[dayKey(f.ts)] = f.followers; });
  const series = Object.keys(byDay).sort().map((k) => byDay[k]);
  const nowF = series[series.length - 1] || 0, wk = series.length > 7 ? nowF - series[series.length - 8] : null;
  const views7 = d.views.slice(0, 7).reduce((s, v) => s + (v.views || 0), 0);
  return html`<div class="page"><div class="top"><div><h1>Маркетинг</h1><div class="date">Threads считается сам каждые 20 минут</div></div></div>
  <div class="display">Маркетинг</div>
  <div class="g3">
    <div class="tile" style="--d: .05s"><div class="th2"><span class="tl">Постов за сутки</span><span class="pill">норма 6</span></div><div class="gauge"><${Ticks} frac=${Math.min(1, d.posts24 / 6)} /><div class="bars"><div class="bar2"><i style=${'width: ' + Math.min(100, d.posts24 / 6 * 100) + '%'}></i><span class="w">Вышло</span><span>${d.posts24}</span></div><div class="bar2"><span>Осталось</span><span>${Math.max(0, 6 - d.posts24)}</span></div></div></div></div>
    <div class="tile" style="--d: .1s"><div class="th2"><span class="tl">Подписчики</span>${wk !== null && html`<span class="pill up">${I.up}${wk >= 0 ? '+' : ''}${wk} за неделю</span>`}</div><div class="val">${nowF.toLocaleString('ru-RU')}</div></div>
    <div class="tile" style="--d: .15s"><div class="th2"><span class="tl">Просмотры за 7 дней</span></div><div class="val">${views7.toLocaleString('ru-RU')}</div></div>
  </div>
  <div class="tile" style="--d: .2s; margin-top: 10px"><div class="th2"><span class="tl">Подписчики Threads, месяц</span><span class="cm">${nowF}</span></div><${Line} vals=${series} label="Подписчики Threads по дням" /></div></div>`;
}

function Analytics({ d }) {
  const done = d.tasks.filter((t) => t.done_at);
  const hours = Array(24).fill(0); done.forEach((t) => { hours[new Date(t.done_at).getHours()]++; });
  const maxH = Math.max(1, ...hours); const bestH = hours.indexOf(Math.max(...hours));
  const wd = Array(7).fill(0); done.forEach((t) => { wd[new Date(t.done_at).getDay()]++; }); const bestW = wd.indexOf(Math.max(...wd));
  const byClient = {}; d.pays.filter((p) => p.status === 'paid').forEach((p) => { const k = p.client || 'Без клиента'; byClient[k] = (byClient[k] || 0) + Number(p.amount); });
  const total = Object.values(byClient).reduce((a, b) => a + b, 0);
  const stall = d.clients.map((c) => ({ n: c.name, k: (c.tasks || []).filter((x) => !x.done).length })).sort((a, b) => b.k - a.k)[0];
  const enough = done.length >= 10;
  return html`<div class="page"><div class="top"><div><h1>Аналитика</h1><div class="date">Считается из твоих задач и оплат в LARP</div></div></div>
  <div class="display">Поведение</div>
  <div class="tile" style="--d: .05s"><div class="th2"><span class="tl">Когда ты закрываешь задачи</span><span class="sm">${done.length} закрыто всего</span></div>
    <div class="heat">${hours.map((h, i) => html`<i style=${'opacity: ' + (0.06 + h / maxH * 0.94).toFixed(2) + '; animation-delay: ' + (i * 0.015) + 's'} title=${i + ':00, ' + h}></i>`)}</div><div class="heatax"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div></div>
  <div class="sect"><span class="st">Паттерны</span><span class="sm">${enough ? 'по твоим данным' : 'станут точнее, когда закроешь от 10 задач'}</span></div>
  <div class="g2" style="grid-template-columns: repeat(2, minmax(0,1fr))">
    <div class="ins" style="--d: .1s"><span class="cico">${I.an}</span><div><b>${done.length ? 'Пик в ' + bestH + ':00' : 'Пока нет закрытых задач'}</b><span>${done.length ? 'Чаще всего ты закрываешь задачи в это время, а лучший день недели ' + WD[bestW].toLowerCase() + '. Ставь туда самое денежное.' : 'Закрывай задачи в LARP, и здесь появится твое лучшее время.'}</span></div></div>
    <div class="ins" style="--d: .16s"><span class="cico">${I.clients}</span><div><b>${stall && stall.k ? 'Больше всего открытых задач у клиента ' + stall.n : 'У клиентов ничего не висит'}</b><span>${stall && stall.k ? pl(stall.k, ['открытая задача', 'открытые задачи', 'открытых задач']) + ' в папке. Возьми одну на сегодня.' : 'Все задачи в папках закрыты.'}</span></div></div>
  </div>
  <div class="tile" style="--d: .22s; margin-top: 10px"><div class="th2"><span class="tl">Деньги по клиентам, все время</span><span class="cm money">${usd(total)}</span></div>
    ${Object.keys(byClient).length ? Object.entries(byClient).sort((a, b) => b[1] - a[1]).map(([k, v]) => html`<div class="lrow"><b>${k}</b><span class="money">${usd(v)}, ${Math.round(v / total * 100)}%</span></div>`) : html`<div class="empty">Отмечай пришедшие оплаты, и здесь будет видно, кто приносит больше всего</div>`}</div></div>`;
}

function Sheet({ sheet, close, d, addTasks, addPay }) {
  const isPay = sheet.kind === 'pay';
  const [title, setTitle] = useState(''); const [dept, setDept] = useState(0); const [client, setClient] = useState(sheet.client || '');
  const [when, setWhen] = useState(0); const [amount, setAmount] = useState(''); const [status, setStatus] = useState(sheet.status === 'expected' ? 1 : 0);
  const [date, setDate] = useState(todayKey()); const [note, setNote] = useState('');
  const names = d.clients.map((c) => c.name);
  const saveIt = () => {
    if (isPay) { const a = parseFloat(String(amount).replace(/[^0-9.]/g, '')); if (!a) return; addPay({ client: client || null, amount: a, status: status ? 'expected' : 'paid', paid_at: status ? null : date, due: status ? date : null, note: note || null }); }
    else { if (!title.trim()) return; addTasks([{ title: title.trim(), dept, client: client || null, today: when === 0 }]); }
    close();
  };
  const chips = (list, cur, set) => html`<div class="choices">${list.map((n, i) => html`<button class=${'choice' + (cur === (typeof cur === 'number' ? i : n) ? ' on' : '')} onClick=${() => set(typeof cur === 'number' ? i : n)}>${n || 'Свое'}</button>`)}</div>`;
  return html`<div class="scrim" onClick=${close}></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>
  <div class="sh-top"><div><div class="tiny">LARP</div><h2>${isPay ? 'Оплата' : 'Новая задача'}</h2></div><button class="k closeb" aria-label="Закрыть" onClick=${close}>${I.x}</button></div>
  <div class="form">${isPay ? html`
    <div class="flbl">Сумма в долларах</div><input class="big-in" inputmode="decimal" placeholder="$1,000" value=${amount} onInput=${(e) => setAmount(e.target.value)} onKeyDown=${(e) => e.key === 'Enter' && saveIt()} />
    <div class="flbl">Статус</div>${chips(['Пришла', 'Жду'], status, setStatus)}
    <div class="flbl">${status ? 'Ждем до' : 'Дата'}</div><input class="big-in" type="date" value=${date} onInput=${(e) => setDate(e.target.value)} />
    <div class="flbl">Клиент</div>${chips([''].concat(names), client, setClient)}
    <div class="flbl">Заметка</div><input class="big-in" placeholder="Например, второй этап запуска" value=${note} onInput=${(e) => setNote(e.target.value)} />` : html`
    <div class="flbl">Что сделать</div><input class="big-in" placeholder="Например, дожать теплых в директе" value=${title} onInput=${(e) => { setTitle(e.target.value); setDept(guessDept(e.target.value)); }} onKeyDown=${(e) => e.key === 'Enter' && saveIt()} />
    <div class="flbl">Отдел</div>${chips(DEPTS, dept, setDept)}
    <div class="flbl">Клиент</div>${chips([''].concat(names), client, setClient)}
    <div class="flbl">Когда</div>${chips(['Сегодня', 'Потом'], when, setWhen)}`}</div>
  <div class="sh-foot"><button class="ghost" onClick=${close}>Отмена</button><button class="k ink" onClick=${saveIt}>Сохранить</button></div></div>`;
}

render(html`<${App} />`, document.getElementById('app'));
