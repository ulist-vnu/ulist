/* ULIST: nói chuyện với máy chủ. D giữ bản sao dữ liệu mà người đang đăng nhập được phép xem. */
const CFG = window.ULIST || {};
const ready = /^https?:\/\//.test(CFG.url) && CFG.key;
const sb = ready ? supabase.createClient(CFG.url, CFG.key, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;

const D = { me: null, ppl: {}, pr: [], mem: [], tasks: [], apps: [], dms: [], badges: [], reports: [], board: [], evWait: [], adjOpen: [], myVotes: [], myPeer: [], myConf: [], tries: [], R: null };
const ON = new Set(); let PRES = {}; let live = false;
const me = () => D.me || { id: '', color: 'grey', wear: {}, own: [], roles: [], free: [], xp: 0, bread: 0 };

/* Lỗi từ máy chủ, đổi sang câu dễ hiểu */
function vi(e) {
  const m = e?.message || String(e);
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Mất kết nối mạng. Bạn thử lại sau vài giây nhé.';
  if (/ULIST chỉ nhận|Database error saving new user/i.test(m)) return `ULIST chỉ nhận email @${CFG.domain}.`;
  if (/Invalid login credentials/i.test(m)) return 'Email hoặc mật khẩu chưa đúng.';
  if (/Email not confirmed/i.test(m)) return 'Bạn mở email VNU và bấm vào đường dẫn xác nhận trước nhé.';
  if (/already registered/i.test(m)) return 'Email này đã có tài khoản. Bạn đăng nhập nhé.';
  if (/Password should be/i.test(m)) return 'Mật khẩu cần ít nhất 8 ký tự.';
  if (/JWT|expired/i.test(m)) return 'Phiên đăng nhập đã hết. Bạn đăng nhập lại nhé.';
  if (/row-level security|permission denied/i.test(m)) return 'Bạn không có quyền làm việc này.';
  if (/violates check constraint/i.test(m)) return 'Nội dung quá dài hoặc chưa hợp lệ.';
  return m;
}
const ok = async q => { const { data, error } = await q; if (error) throw error; return data; };
const rpc = (n, a) => ok(sb.rpc(n, a));
const T = t => sb.from(t);

/* ===== Tải dữ liệu ===== */
const short = n => { const w = n.trim().split(/\s+/); return w.length > 2 ? w.slice(-2).join(' ') : n; };
const kh = k => k.replace('Ngôn ngữ và Văn hóa', 'NN&VH').replace('Ngôn ngữ - Văn hóa', 'NN-VH').replace('Đông Nam Á', 'ĐNÁ');
async function loadMe() { D.me = await rpc('me'); return D.me; }
async function loadAll() {
  const id = me().id, [pp, pr, mem, tasks, apps, dms, badges, reports, evWait, adj, votes, peer, conf, tries] = await Promise.all([
    ok(T('profiles').select('id,name,kind,khoa,year,roles,style,free,color,wear,race,seeking').limit(1000)),
    ok(T('projects').select('*').order('created_at', { ascending: false }).limit(500)),
    ok(T('members').select('project_id,user_id,joined_at').order('joined_at').limit(3000)),
    ok(T('tasks').select('*').order('created_at').limit(3000)),
    ok(T('applications').select('*').order('created_at', { ascending: false }).limit(500)),
    ok(T('dms').select('*').order('id', { ascending: false }).limit(600)),
    ok(T('badges').select('*').order('created_at', { ascending: false }).limit(1000)),
    ok(T('reports').select('*').order('sent_at', { ascending: false }).limit(200)),
    ok(T('evidence').select('*').eq('confirmer', id).eq('ok', false)),
    ok(T('adjusts').select('*').eq('status', 'open')),
    ok(T('adjust_votes').select('*').eq('user_id', id)),
    ok(T('peer').select('project_id,ratee')),
    ok(T('confirms').select('project_id').eq('user_id', id)),
    ok(T('tryouts').select('part,score,max,detail,at'))]);
  D.ppl = Object.fromEntries(pp.map(p => [p.id, { ...p, n: p.name, s: short(p.name), k: kh(p.khoa) || (p.kind === 'gv' ? 'Giảng viên' : 'Sinh viên'), c: p.color, w: p.wear || {} }]));
  Object.assign(D, { pr, mem, tasks, apps, dms: dms.reverse(), badges, reports, evWait, adjOpen: adj, myVotes: votes, myPeer: peer, myConf: conf, tries });
}
async function loadRoom(id) {
  const p = proj(id); if (!p || !inTeam(id)) { D.R = null; return; }
  const by = (t, o = 'created_at', c = '*') => ok(T(t).select(c).eq('project_id', id).order(o));
  const [msgs, secs, cms, meets, files, ev, log, adj, conf, done, peer, share] = await Promise.all([
    ok(T('messages').select('*').eq('project_id', id).order('id', { ascending: false }).limit(200)), by('sections', 'pos'), by('comments'), by('meetings', 'starts_at', '*,attendance(user_id)'),
    by('files'), by('evidence'), by('ailog'), by('adjusts', 'created_at', '*,adjust_votes(user_id)'), by('confirms', 'at'), p.phase === 'work' ? [] : rpc('peer_done', { p: id }), ok(T('peer').select('ratee,score').eq('project_id', id)), rpc('my_share', { p: id })]);
  const all = ['propose', 'done'].includes(p.phase) ? await rpc('all_shares', { p: id }) : null;
  D.R = { id, msgs: msgs.reverse(), secs, cms, meets, files, ev, log, adj, conf: conf.map(c => c.user_id), peerDone: done, peer: Object.fromEntries(peer.map(x => [x.ratee, x.score])), my: share, all };
}

/* ===== Tra nhanh ===== */
const proj = id => D.pr.find(p => p.id === id);
const team = id => D.mem.filter(m => m.project_id === id).map(m => m.user_id);
const inTeam = id => D.mem.some(m => m.project_id === id && m.user_id === me().id);
const mineP = () => D.pr.filter(p => inTeam(p.id));
const tasksOf = id => D.tasks.filter(t => t.project_id === id);
const isLead = p => p?.lead === me().id;
const prog = id => { const a = tasksOf(id), s = sum(a.map(t => t.pt)); return s ? Math.round(sum(a.map(t => t.status === 'done' ? +t.pt : t.status === 'review' ? t.pt * .8 : t.status === 'doing' ? t.pt * .4 : 0)) / s * 100) : 0; };
const unread = id => D.dms.filter(m => m.to_id === me().id && !m.seen && (!id || m.from_id === id)).length;

/* Những việc đang chờ mình trả lời, dùng cho chuông và trang chủ */
function waiting() {
  const id = me().id, a = [], q = (t, act, k, x = {}) => a.push({ t, act, k, ...x });
  D.apps.filter(x => x.status === 'new').forEach(x => { const p = proj(x.project_id); if (!p) return; if (x.kind === 'apply' && isLead(p)) q(`${P(x.user_id).n} xin vào “${p.title}”`, 'app', x.id, { app: x }); if (x.kind === 'invite' && x.user_id === id) q(`${P(x.from_id).n} mời bạn vào “${p.title}”`, 'app', x.id, { app: x }); });
  D.tasks.filter(t => t.status === 'review' && t.reviewer === id).forEach(t => q(`${P(t.who).s} nhờ bạn xem “${t.title}”`, 'totask', t.project_id + '|' + t.id));
  D.evWait.forEach(e => q(`${P(e.user_id).s} nhờ bạn xác nhận “${e.title}”`, 'tocp', e.project_id));
  D.adjOpen.filter(x => x.user_id !== id && !D.myVotes.some(v => v.adjust_id === x.id)).forEach(x => q(`${P(x.user_id).s} đề nghị sửa tỉ lệ thành ${x.to_pct}%`, 'tocp', x.project_id));
  mineP().forEach(p => { const n = team(p.id).length - 1; if (p.phase === 'remind' && D.myPeer.filter(x => x.project_id === p.id).length < n) q(`“${p.title}” sắp chốt, bạn trả lời câu hỏi về đồng đội nhé`, 'tocp', p.id); if (p.phase === 'propose' && !D.myConf.some(c => c.project_id === p.id) && !D.adjOpen.some(x => x.project_id === p.id)) q(`“${p.title}” chờ bạn xác nhận tỉ lệ đóng góp`, 'tocp', p.id); });
  const un = [...new Set(D.dms.filter(m => m.to_id === id && !m.seen).map(m => m.from_id))]; un.forEach(u => q(`${P(u).n} nhắn cho bạn`, 'dm', u));
  return a;
}

/* ===== Làm mới: theo thời gian thực, có tự hỏi lại nếu mất kênh ===== */
const heard = {};                                 // tin nhắn, lời xin mới tới thì báo một tiếng
function hear() {
  const id = me().id, k = { dm: D.dms.filter(m => m.to_id === id).at(-1)?.id || 0, cho: waiting().length }; if (D.R) k[D.R.id] = D.R.msgs.filter(m => m.user_id !== id).at(-1)?.id || 0;
  if (Object.keys(k).some(x => heard[x] !== undefined && k[x] > heard[x])) snd('msg'); Object.assign(heard, k);
}
let snap = '', busy = null, again = false;
async function refresh(force) {
  if (!D.me) return; if (busy) { again = true; return busy; }
  busy = (async () => {
    try {
      await Promise.all([loadMe(), loadAll()]); if (S.route === 'cuoc-dua') D.board = await rpc('board');
      const rid = S.route === 'du-an' ? S.pid : S.route === 'dong-gop' ? S.cp : null; if (rid) await loadRoom(rid); else D.R = null;
      hear(); net(''); const n = JSON.stringify([D, S.route, S.tab]); if (force || n !== snap) { snap = n; soft(); }
    } catch (e) { if (/JWT|expired|invalid claim/i.test(e?.message || '')) return signOut(); net(vi(e)); }
  })();
  await busy; busy = null; if (again) { again = false; return refresh(); }
}
let deb; const poke = () => { clearTimeout(deb); deb = setTimeout(refresh, 250); };
function net(t) { let e = $('.net'); if (!t) return e?.remove(); if (!e) { e = document.createElement('div'); e.className = 'net'; document.body.append(e); } e.textContent = t; }
let chan = null;
function listen() {
  if (chan) return;
  chan = sb.channel('ulist', { config: { presence: { key: me().id } } }).on('postgres_changes', { event: '*', schema: 'public' }, poke)
    .on('presence', { event: 'sync' }, () => { PRES = Object.fromEntries(Object.entries(chan.presenceState()).map(([k, v]) => [k, v.at(-1)])); ON.clear(); Object.keys(PRES).forEach(k => ON.add(k)); drawPresence(); })
    .subscribe(s => { live = s === 'SUBSCRIBED'; if (live) here(); });
}
const here = (x = {}) => { if (live) chan.track({ at: S.pos, pid: S.route === 'du-an' ? S.pid : null, ...x }).catch(() => {}); };
let tick = 0; setInterval(() => { if (document.hidden || !D.me) return; if (++tick % (live ? 8 : 1) === 0) refresh(); }, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

async function signOut() { try { await sb.auth.signOut(); } catch (e) {} if (chan) { sb.removeChannel(chan); chan = null; live = false; } D.me = null; D.R = null; snap = ''; closeModal(); history.replaceState(null, '', location.pathname); render(); }

/* ===== Trợ lý AI: gọi hàm “ai” trên Supabase nếu đội đã đặt khóa, không thì dùng cách tính có sẵn ===== */
let aiOff = false;
async function askAI(body, fallback) {
  if (!aiOff) try { const { data, error } = await sb.functions.invoke('ai', { body }); if (!error && data?.text) return { t: data.text, live: true }; if (error?.context?.status === 404 || data?.off) aiOff = true; } catch (e) {}
  return { t: fallback, live: false };
}
