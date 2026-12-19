// «АР ІЛІМІ — адал сөз алаңы»: сервер (Google Apps Script + Google Sheets). Тегін.
// Орнату: кестеде «Ар ілімі → 1. Баптау» басыңыз (мұғалім PIN-ін сұрайды),
// сосын Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
// Баптаулар кодта емес, Script Properties-те сақталады (TEACHER_PIN, SALT, PHASE).

const MAX = [3, 2, 2, 2, 1]; // бағалау критерийлерінің ең жоғары балы (барлығы 10)
const SH = {
  students: ['id', 'token', 'name', 'cls', 'grade', 'pinHash', 'created', 'login', 'subj'],
  works: ['id', 'sid', 'name', 'cls', 'taskId', 'title', 'text', 'light', 'aiHow', 'checks', 'oral', 'self', 'crit', 'score', 'comment', 'oralCall', 'status', 'at', 'gradedAt', 'proc', 'rec', 'oralRes'],
  tasks: ['id', 'title', 'kind', 'grade', 'letter', 'due', 'note', 'created'],
  survey: ['sid', 'cls', 'phase', 'answers', 'at'],
  quiz: ['sid', 'cls', 'qid', 'choice', 'ok', 'at'],
  exams: ['id', 'kind', 'title', 'subject', 'grade', 'letter', 'minutes', 'open', 'items', 'created', 'code', 'until'],
  attempts: ['id', 'eid', 'sid', 'name', 'cls', 'ans', 'auto', 'man', 'score', 'max', 'status', 'leaves', 'ev', 'away', 'start', 'last', 'end'],
};
const NAMES = { students: 'Оқушылар', works: 'Жұмыстар', tasks: 'Тапсырмалар', survey: 'Сауалнама', quiz: 'Жағдаяттар', exams: 'БЖБ-ТЖБ', attempts: 'БЖБ нәтижелері' };

const P = () => PropertiesService.getScriptProperties();
function sheet_(k) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMES[k]);
  if (!sh) { sh = ss.insertSheet(NAMES[k]); sh.appendRow(SH[k]); sh.setFrozenRows(1); }
  else if (sh.getLastColumn() < SH[k].length) sh.getRange(1, 1, 1, SH[k].length).setValues([SH[k]]); // жаңа бағандар қосылды
  return sh;
}
function rows_(k) {
  const sh = sheet_(k), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, SH[k].length).getValues().map((r, i) => {
    const o = { _row: i + 2 }; SH[k].forEach((h, j) => o[h] = r[j]); return o;
  });
}
function clean(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // кестеде формула ретінде орындалмасын
  return s;
}
function nums_(a, max) { return max.map((m, i) => Math.max(0, Math.min(m, Math.round(+((a || [])[i]) || 0)))); }
function hash_(pin) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, (P().getProperty('SALT') || '') + pin);
  return Utilities.base64Encode(b);
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function isTeacher_(k) { return k && CacheService.getScriptCache().get('t_' + k) === '1'; }
function phase_() { return P().getProperty('PHASE') || 'pre'; }
function ts_(d) { return d instanceof Date ? d.getTime() : (+d || 0); }

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Ар ілімі')
    .addItem('1. Баптау (мұғалім PIN)', 'setup')
    .addItem('2. Күйін тексеру', 'status')
    .addToUi();
}
function setup() {
  const ui = SpreadsheetApp.getUi();
  const pin = ui.prompt('Мұғалім PIN', 'Мұғалім панеліне кіретін PIN ойлап табыңыз (4–8 сан):', ui.ButtonSet.OK_CANCEL);
  if (pin.getSelectedButton() !== ui.Button.OK) return;
  const p = pin.getResponseText().trim();
  if (!/^\d{4,8}$/.test(p)) { ui.alert('PIN 4–8 саннан тұруы керек.'); return; }
  const props = P();
  props.setProperty('TEACHER_PIN', p);
  if (!props.getProperty('SALT')) props.setProperty('SALT', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('PHASE')) props.setProperty('PHASE', 'pre');
  Object.keys(SH).forEach(sheet_);
  ui.alert('Дайын ✓\n\nЕнді: Deploy → New deployment → Web app\n(Execute as: Me, Who has access: Anyone)\nШыққан /exec сілтемесін adal/index.html ішіндегі CONFIG.endpoint-ке қойыңыз.');
}
function status() {
  SpreadsheetApp.getUi().alert('PIN: ' + (P().getProperty('TEACHER_PIN') ? 'қойылған ✓' : 'ЖОҚ ✗') +
    '\nСауалнама кезеңі: ' + phase_() +
    '\nОқушы: ' + rows_('students').length + ', жұмыс: ' + rows_('works').length + ', тапсырма: ' + rows_('tasks').length);
}

function doGet() { return out({ ok: true, service: 'ar-ilimi' }); }
function doPost(e) {
  let d;
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out({ ok: false, error: 'BAD_JSON' }); }
  const lock = LockService.getScriptLock();
  try {
    if (!/^(me|login|t_login|t_data|t_live|tasks|my_rec|t_rec)$/.test(d.action)) lock.waitLock(20000);
    return out(handle_(d));
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally { try { lock.releaseLock(); } catch (e) {} }
}

/* LCORE:BEGIN — оқушы логинін жасау. index.html пен api.gs-те бірдей. */
var KZ_LAT = { 'а':'a','ә':'a','б':'b','в':'v','г':'g','ғ':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'i','к':'k','қ':'q','л':'l','м':'m','н':'n','ң':'n','о':'o','ө':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ұ':'u','ү':'u','ф':'f','х':'h','һ':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':'','ы':'y','і':'i','ь':'','э':'e','ю':'yu','я':'ya' };
var KZ_LET = { 'ә':'ae','ө':'oe','ү':'ue','ұ':'uu','ғ':'gh','ң':'ng','і':'ii' };
function lat_(s) { return String(s || '').toLowerCase().split('').map(function (c) { return KZ_LAT[c] !== undefined ? KZ_LAT[c] : (/[a-z0-9]/.test(c) ? c : ''); }).join(''); }
// «Тегі Аты» (не «Аты Т.») + сынып → aty.t7a
function loginBase(name, cls) {
  var p = String(name || '').trim().split(/\s+/), first = p[0], last = '';
  if (p.length > 1) { if (p[1].replace(/\./g, '').length <= 2) { first = p[0]; last = p[1]; } else { first = p[1]; last = p[0]; } }
  var g = String(cls || '').match(/^\d+/), l = String(cls || '').replace(/^\d+/, '').toLowerCase();
  var lt = l.split('').map(function (c) { return KZ_LET[c] || KZ_LAT[c] || (/[a-z]/.test(c) ? c : ''); }).join('');
  return (lat_(first).slice(0, 14) || 'oqushy') + (lat_(last).charAt(0) ? '.' + lat_(last).charAt(0) : '') + (g ? g[0] : '') + lt;
}
function loginMake(name, cls, taken) { var b = loginBase(name, cls), s = b, k = 2; while (taken[s]) s = b + (k++); taken[s] = 1; return s; }
function loginOk(l) { return /^[a-z0-9][a-z0-9._-]{2,23}$/.test(String(l || '')); }
function passOk(p) { return typeof p === 'string' && p.length >= 4 && p.length <= 20 && !/\s/.test(p); }
// Пән: «Қазақ тілі» → lang, «Қазақ әдебиеті» → lit. Оқушының subj бағаны бос болса — сыныптың барлық пәні.
function subjKey(s) { s = String(s || '').toLowerCase(); return /әдеб/.test(s) ? 'lit' : /тіл/.test(s) ? 'lang' : s.trim(); }
function subjOk(x, st) { const l = String(st.subj || '').split(',').filter(Boolean); return !l.length || !x.subject || l.some(v => subjKey(v) === subjKey(x.subject)); }
/* LCORE:END */
function setCell_(k, row, col, v) { sheet_(k).getRange(row._row, SH[k].indexOf(col) + 1).setValue(v); }
// Логині жоқ оқушыларға логин беру
function ensureLogins_() {
  const st = rows_('students'), taken = {};
  st.forEach(s => { if (s.login) taken[String(s.login)] = 1; });
  st.forEach(s => { if (!s.login) { s.login = loginMake(s.name, s.cls, taken); setCell_('students', s, 'login', s.login); } });
  return st;
}
function myClasses_() { return json_(P().getProperty('CLASSES'), []); }
// Жұмыс шынымен ашық па: мұғалім ашқан және жабылу уақыты өтпеген
function xOpen_(x) { return !!+x.open && (!+x.until || Date.now() < +x.until); }
function genCode_() { return String(1000 + Math.floor(Math.random() * 9000)); }
function student_(token) { return token ? rows_('students').find(s => s.token === token) : null; }
function taskOut_(t) { return { id: t.id, title: t.title, kind: t.kind, grade: +t.grade || 0, letter: t.letter, due: t.due, note: t.note }; }
function workOut_(w) {
  return { id: w.id, sid: w.sid, name: w.name, cls: w.cls, taskId: w.taskId, title: w.title, text: w.text, light: w.light, aiHow: w.aiHow,
    checks: String(w.checks), oral: !!+w.oral, self: String(w.self).split(',').map(Number), crit: w.crit === '' ? null : String(w.crit).split(',').map(Number),
    score: w.score === '' ? null : +w.score, proc: parseProc_(w.proc), comment: w.comment, oralCall: !!+w.oralCall, status: w.status, at: ts_(w.at), gradedAt: ts_(w.gradedAt),
    hasRec: !!w.rec && w.rec.charAt(0) === '{', oralRes: json_(w.oralRes, null) };
}

/* ---------- БЖБ / ТЖБ ---------- */
function json_(v, d) { try { return v === '' || v == null ? d : JSON.parse(v); } catch (e) { return d; } }
/* XCORE:BEGIN — БЖБ/ТЖБ тапсырмаларының ядросы. Бұл блок index.html пен api.gs-те бірдей болуы керек. */
// Тапсырма түрлері: mc — бір дұрыс жауап; multi — бірнеше дұрыс жауап; tf — дұрыс/бұрыс; match — сәйкестендіру;
// order — ретке келтіру; fill — бос орынды толтыру; short — қысқа жауап; open — ашық жауап/эссе (мұғалім бағалайды); info — мәтін (балсыз)
var XTYPES = { mc: 'Тест: бір дұрыс жауап', multi: 'Тест: бірнеше дұрыс жауап', tf: 'Дұрыс / бұрыс', match: 'Сәйкестендіру', order: 'Ретке келтіру',
  fill: 'Бос орынды толтыру', short: 'Қысқа жауап', open: 'Ашық жауап / эссе', info: 'Мәтін (оқуға, балсыз)' };
function xStr_(v, n) { return String(v == null ? '' : v).trim().slice(0, n); }
function xArr_(v, n) { return Array.isArray(v) ? v.slice(0, n) : []; }
function xNorm(s) { return String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/[«»"'`.,!?;:()\[\]–—-]/g, ' ').replace(/\s+/g, ' ').trim(); }
// «Абай [Құнанбайұлы|Құнанбаев] 1845 жылы туған» → мәтін бөліктері мен әр бос орынның дұрыс нұсқалары
function xGaps(g) {
  var s = String(g || ''), parts = [], ans = [], last = 0, re = /\[([^\]]*)\]/g, m;
  while ((m = re.exec(s))) { parts.push(s.slice(last, m.index)); ans.push(m[1].split('|').map(function (x) { return x.trim(); }).filter(Boolean)); last = m.index + m[0].length; }
  parts.push(s.slice(last));
  return { parts: parts, ans: ans };
}
function xIsAuto(it) { return !!it && it.t !== 'open' && it.t !== 'info'; }
function xUnits(it) {
  switch (it.t) {
    case 'multi': return (it.c || []).length || 1;
    case 'tf': return (it.s || []).length || 1;
    case 'match': return (it.l || []).length || 1;
    case 'order': return (it.o || []).length || 1;
    case 'fill': return xGaps(it.g).ans.length || 1;
    default: return 1;
  }
}
// Мұғалім жіберген тапсырманы тазалау
function xClean(it) {
  it = it || {};
  var t = XTYPES[it.t] ? it.t : 'mc', o = { t: t, q: xStr_(it.q, 2000) };
  o.p = t === 'info' ? 0 : Math.max(1, Math.min(30, Math.round(+it.p || 1)));
  if (t === 'mc' || t === 'multi') {
    o.o = xArr_(it.o, 8).map(function (x) { return xStr_(x, 400); });
    if (t === 'mc') o.c = Math.max(0, Math.min(o.o.length - 1, Math.round(+it.c || 0)));
    else o.c = xArr_(it.c, 8).map(Number).filter(function (j, k, a) { return j >= 0 && j < o.o.length && a.indexOf(j) === k; }).sort();
  } else if (t === 'tf') o.s = xArr_(it.s, 15).map(function (x) { return { x: xStr_(x && x.x, 400), v: !!(x && x.v) }; }).filter(function (x) { return x.x; });
  else if (t === 'match') { o.l = xArr_(it.l, 12).map(function (x) { return xStr_(x, 300); }); var rr = xArr_(it.r, 15).map(function (x) { return xStr_(x, 300); }); o.r = rr.slice(0, o.l.length).concat(rr.slice(o.l.length).filter(Boolean)); }
  else if (t === 'order') o.o = xArr_(it.o, 12).map(function (x) { return xStr_(x, 300); }).filter(Boolean);
  else if (t === 'fill') o.g = xStr_(it.g, 3000);
  else if (t === 'short') o.a = xArr_(it.a, 10).map(function (x) { return xStr_(x, 200); }).filter(Boolean);
  else if (t === 'open') o.d = xStr_(it.d, 1500);
  else if (t === 'info') o.x = xStr_(it.x, 8000);
  return o;
}
// Тапсырма толық па (сақтау алдында тексеру). Қате болса — мәтін, болмаса — ''
function xBad(it) {
  if (it.t === 'info') return it.x ? '' : 'мәтінді жазыңыз';
  if (!it.q) return 'тапсырманың мәтінін жазыңыз';
  if (it.t === 'mc') return it.o.filter(Boolean).length >= 2 && it.o[it.c] ? '' : 'кемінде екі нұсқа жазып, дұрыс жауапты белгілеңіз';
  if (it.t === 'multi') return it.o.filter(Boolean).length >= 3 && it.c.length >= 1 && it.c.every(function (j) { return it.o[j]; }) ? '' : 'кемінде үш нұсқа жазып, дұрыс жауаптарды белгілеңіз';
  if (it.t === 'tf') return it.s.length >= 2 ? '' : 'кемінде екі тұжырым жазыңыз';
  if (it.t === 'match') return it.l.length >= 2 && it.l.every(Boolean) && it.r.length >= it.l.length && it.r.slice(0, it.l.length).every(Boolean) ? '' : 'кемінде екі жұп толтырыңыз';
  if (it.t === 'order') return it.o.length >= 3 ? '' : 'кемінде үш бөлік жазыңыз';
  if (it.t === 'fill') return xGaps(it.g).ans.filter(function (a) { return a.length; }).length === xGaps(it.g).ans.length && xGaps(it.g).ans.length ? '' : 'мәтінге [жауап] түрінде кемінде бір бос орын қойыңыз';
  if (it.t === 'short') return it.a.length ? '' : 'дұрыс жауапты жазыңыз';
  return '';
}
// Тұрақты араластыру (бір жұмыс үшін барлық оқушыда бірдей)
function xShuffle(n, seed) {
  var h = 2166136261, s = String(seed), i, k = [];
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  for (i = 0; i < n; i++) k.push(i);
  for (i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; var j = h % (i + 1), t = k[i]; k[i] = k[j]; k[j] = t; }
  if (n > 1 && k.every(function (v, idx) { return v === idx; })) k.push(k.shift());
  return k;
}
// Оқушыға жіберілетін нұсқа: дұрыс жауаптар, дескриптор жасырылады
function xPubItem(it, i) {
  var o = { t: it.t, q: it.q, p: it.p };
  if (it.t === 'mc') o.o = it.o;
  else if (it.t === 'multi') { o.o = it.o; o.n = it.c.length; }
  else if (it.t === 'tf') o.s = it.s.map(function (x) { return x.x; });
  else if (it.t === 'match') { o.l = it.l; o.r = xShuffle(it.r.length, it.q + i + it.r.join('|')).map(function (k) { return { k: k, x: it.r[k] }; }); }
  else if (it.t === 'order') o.o = xShuffle(it.o.length, it.q + i + it.o.join('|')).map(function (k) { return { k: k, x: it.o[k] }; });
  else if (it.t === 'fill') o.g = xGaps(it.g).parts;
  else if (it.t === 'info') o.x = it.x;
  return o;
}
function xR(v) { return Math.round(v * 2) / 2; }
// Бір тапсырманың автоматты балы (open/info үшін 0)
function xScore(it, a) {
  if (!xIsAuto(it) || a === null || a === undefined || a === '') return 0;
  var p = +it.p || 0, n = xUnits(it), k = 0, i;
  switch (it.t) {
    case 'mc': return +a === +it.c ? p : 0;
    case 'short': return it.a.some(function (v) { return xNorm(v) === xNorm(a); }) ? p : 0;
    case 'multi':
      if (!Array.isArray(a)) return 0;
      var right = a.filter(function (j) { return it.c.indexOf(+j) >= 0; }).length, wrong = a.length - right;
      return xR(p * Math.max(0, right - wrong) / n);
    case 'tf': if (!Array.isArray(a)) return 0; for (i = 0; i < it.s.length; i++) if (a[i] !== null && a[i] !== undefined && !!a[i] === it.s[i].v) k++; return xR(p * k / n);
    case 'match': if (!Array.isArray(a)) return 0; for (i = 0; i < it.l.length; i++) if (a[i] !== null && a[i] !== undefined && +a[i] === i) k++; return xR(p * k / n);
    case 'order': if (!Array.isArray(a)) return 0; for (i = 0; i < it.o.length; i++) if (+a[i] === i) k++; return xR(p * k / n);
    case 'fill':
      if (!Array.isArray(a)) return 0;
      var g = xGaps(it.g).ans;
      for (i = 0; i < g.length; i++) if (g[i].some(function (v) { return xNorm(v) === xNorm(a[i]); })) k++;
      return xR(p * k / n);
  }
  return 0;
}
function xMaxOf(items) { return (items || []).reduce(function (s, it) { return s + (it.t === 'info' ? 0 : +it.p || 0); }, 0); }
function xAutoMaxOf(items) { return (items || []).reduce(function (s, it) { return s + (xIsAuto(it) ? +it.p || 0 : 0); }, 0); }
function xAutoOf(items, ans) { return xR((items || []).reduce(function (s, it, i) { return s + xScore(it, (ans || [])[i]); }, 0)); }
function xHasOpen(items) { return (items || []).some(function (it) { return it.t === 'open'; }); }
// Оқушы жауабын тазалау (сан, мәтін немесе тізім)
function xAnsClean(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.slice(0, 30).map(function (x) { return x === null || x === undefined ? null : typeof x === 'number' || typeof x === 'boolean' ? x : String(x).slice(0, 300); });
  return String(v).slice(0, 6000);
}
function xAnswered(v) { return v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.some(function (x) { return x !== null && x !== undefined && x !== ''; })); }
/* XCORE:END */
function cleanItems_(items) { return (Array.isArray(items) ? items : []).slice(0, 60).map(xClean); }
function examFull_(x) {
  return { id: x.id, kind: x.kind, title: x.title, subject: x.subject, grade: +x.grade || 0, letter: x.letter, minutes: +x.minutes || 40, open: !!+x.open, items: json_(x.items, []), created: ts_(x.created), code: String(x.code || ''), until: ts_(x.until) };
}
// Оқушыға дұрыс жауаптар мен дескрипторлар берілмейді
function examPub_(x) {
  const e = examFull_(x);
  e.items = e.items.map(function (it, i) { return xPubItem(xClean(it), i); });
  return e;
}
function maxPts_(items) { return xMaxOf(items); }
function autoPts_(items, ans) { return xAutoOf(items.map(xClean), ans); }
function attOut_(a, full) {
  const o = { id: a.id, eid: a.eid, sid: a.sid, name: a.name, cls: a.cls, auto: +a.auto || 0, score: a.score === '' ? null : +a.score, max: +a.max || 0, status: a.status,
    leaves: +a.leaves || 0, away: !!+a.away, start: ts_(a.start), last: ts_(a.last), end: ts_(a.end), ev: json_(a.ev, []) };
  const ans = json_(a.ans, []); o.answered = ans.filter(xAnswered).length;
  if (full) { o.ans = ans; o.man = json_(a.man, []); }
  return o;
}
function classOk_(x, st) { const letter = String(st.cls).replace(/^\d+/, ''); return (!+x.grade || +x.grade === +st.grade) && (!x.letter || x.letter === letter) && subjOk(x, st); }
function myAtt_(st, aid) { return rows_('attempts').find(a => a.id === aid && a.sid === st.id); }
function setAtt_(a, fields) {
  const sh = sheet_('attempts');
  Object.keys(fields).forEach(k => sh.getRange(a._row, SH.attempts.indexOf(k) + 1).setValue(fields[k]));
}

function parseProc_(v) { try { return v ? JSON.parse(v) : null; } catch (e) { return null; } }
// Жазу процесі: уақыт (мс), терілген және қойылған таңбалар саны. Тек сандар сақталады.
function cleanProc_(p) {
  p = p || {};
  const n = (x, m) => Math.max(0, Math.min(m, Math.round(+x || 0)));
  return JSON.stringify({ ms: n(p.ms, 36e6), typed: n(p.typed, 1e6), pasted: n(p.pasted, 1e6), pastes: n(p.pastes, 1e4), maxPaste: n(p.maxPaste, 1e6) });
}

// Жазу процесінің жазбасы (қайта ойнату үшін): мәтіннің өзгерістер тізімі. Тек осы жұмыстың мәтіні сақталады.
function cleanRec_(r, text) {
  try {
    if (!r || typeof r !== 'object' || !Array.isArray(r.ops)) return '';
    const ops = r.ops.slice(0, 20000).filter(o => Array.isArray(o) && o.length >= 4).map(o => [
      Math.max(0, Math.min(600, Math.round(+o[0] || 0))), Math.max(0, Math.round(+o[1] || 0)), Math.max(0, Math.round(+o[2] || 0)),
      String(o[3] == null ? '' : o[3]).slice(0, 9000), Math.max(0, Math.min(36000, Math.round(+o[4] || 0))), o[5] ? 1 : 0]);
    const out = JSON.stringify({ v: 1, base: String(r.base || '').slice(0, 9000), ops: ops });
    if (out.length > 49000) return '';
    // жазба соңғы мәтінмен сәйкес келуі керек
    let t = String(r.base || '');
    ops.forEach(o => { t = t.slice(0, o[1]) + o[3] + t.slice(o[1] + o[2]); });
    return t.replace(/\r/g, '').trim() === String(text).replace(/\r/g, '').trim() ? out : '';
  } catch (e) { return ''; }
}
function cleanOral_(o) {
  o = o || {};
  const v = /^(ok|more|no)$/.test(o.v) ? o.v : 'more';
  return JSON.stringify({ v: v, m: (Array.isArray(o.m) ? o.m : []).slice(0, 8).map(x => Math.max(-1, Math.min(2, Math.round(+x)))),
    q: (Array.isArray(o.q) ? o.q : []).slice(0, 8).map(x => clean(x, 400)), note: clean(o.note, 800), ms: Math.max(0, Math.min(36e5, Math.round(+o.ms || 0))), at: Date.now() });
}

function handle_(d) {
  switch (d.action) {
    case 'register': return { ok: false, error: 'Логин мен парольді мұғалім береді.' };
    case 't_register': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const letter = clean(d.letter, 2).toUpperCase(), grade = +d.grade;
      if (!(grade >= 1 && grade <= 11) || !letter) return { ok: false, error: 'Сыныпты таңдаңыз.' };
      const cls = grade + letter, all = ensureLogins_(), taken = {}, outRows = [], sh = sheet_('students');
      all.forEach(s => taken[String(s.login)] = 1);
      const subj = (Array.isArray(d.subj) ? d.subj : []).slice(0, 4).map(x => clean(x, 40)).filter(Boolean);
      (Array.isArray(d.list) ? d.list : []).slice(0, 60).forEach(it => {
        const name = clean(it && it.name, 40), pin = String(it && it.pin || '');
        if (name.length < 2) { outRows.push({ name: name, ok: false, error: 'Аты жазылмаған' }); return; }
        if (!/^\d{4}$/.test(pin)) { outRows.push({ name: name, ok: false, error: 'PIN қате' }); return; }
        const ex = all.find(s => String(s.name).toLowerCase() === name.toLowerCase() && s.cls === cls);
        if (ex) {
          const cur = String(ex.subj || '').split(',').filter(Boolean), add = subj.filter(v => !cur.some(c => subjKey(c) === subjKey(v)));
          if (cur.length && add.length) { ex.subj = cur.concat(add).join(','); if (ex._row) setCell_('students', ex, 'subj', ex.subj); }
          outRows.push({ name: name, cls: cls, login: ex.login, ok: false, had: true, error: cur.length && add.length ? 'Бар · пәні қосылды' : 'Бұл сыныпта бар' }); return;
        }
        const login = loginMake(name, cls, taken);
        sh.appendRow(['s' + Date.now() + Math.floor(Math.random() * 1000), Utilities.getUuid(), name, cls, grade, hash_(pin), new Date(), login, subj.join(',')]);
        all.push({ name: name, cls: cls, login: login, subj: subj.join(',') });
        outRows.push({ name: name, cls: cls, login: login, pin: pin, ok: true });
      });
      return { ok: true, rows: outRows };
    }
    case 'login': {
      if (d.login) {
        const l = String(d.login).trim().toLowerCase(), st = rows_('students').find(s => String(s.login).toLowerCase() === l && s.pinHash === hash_(String(d.pin || '')));
        if (!st) { Utilities.sleep(600); return { ok: false, error: 'Логин немесе пароль қате.' }; }
        return { ok: true, token: st.token };
      }
      const st = rows_('students').find(s => String(s.name).toLowerCase() === String(d.name || '').trim().toLowerCase() &&
        s.cls === String(d.cls || '').trim().toUpperCase() && s.pinHash === hash_(String(d.pin || '')));
      return st ? { ok: true, token: st.token } : { ok: false, error: 'Аты, сыныбы немесе PIN қате.' };
    }
    case 'me': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const letter = String(st.cls).replace(/^\d+/, '');
      const tasks = rows_('tasks').filter(t => (!+t.grade || +t.grade === +st.grade) && (!t.letter || t.letter === letter)).map(taskOut_);
      const works = rows_('works').filter(w => w.sid === st.id).map(workOut_);
      const ph = phase_();
      const surveyDone = rows_('survey').filter(s => s.sid === st.id).map(s => s.phase);
      const quiz = {}; rows_('quiz').filter(q => q.sid === st.id).forEach(q => quiz[q.qid] = +q.choice);
      const atts = rows_('attempts').filter(a => a.sid === st.id);
      const exams = rows_('exams').filter(x => classOk_(x, st) && (xOpen_(x) || atts.some(a => a.eid === x.id))).map(x => {
        const e = examPub_(x), a = atts.find(y => y.eid === x.id);
        return { id: e.id, kind: e.kind, title: e.title, subject: e.subject, minutes: e.minutes, open: xOpen_(x), lock: !!x.code, until: ts_(x.until), n: e.items.filter(it => it.t !== 'info').length, max: maxPts_(e.items), amax: xAutoMaxOf(e.items),
          att: a ? { id: a.id, status: a.status, auto: +a.auto || 0, score: a.score === '' ? null : +a.score, leaves: +a.leaves || 0, man: a.status === 'graded' && a.man ? xR(json_(a.man, []).reduce((s, v) => s + (+v || 0), 0)) : null } : null };
      });
      return { ok: true, me: { name: st.name, cls: st.cls, grade: +st.grade, login: st.login }, tasks: tasks, works: works, phase: ph, surveyDone: surveyDone, quiz: quiz, exams: exams };
    }
    case 'me_cred': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      if (st.pinHash !== hash_(String(d.pin || ''))) { Utilities.sleep(600); return { ok: false, error: 'Қазіргі пароль қате.' }; }
      const nl = String(d.login || '').trim().toLowerCase();
      if (nl && nl !== String(st.login)) {
        if (!loginOk(nl)) return { ok: false, error: 'Логин 3–24 таңба: латын әрпі, сан, нүкте, сызықша.' };
        if (rows_('students').some(s => String(s.login).toLowerCase() === nl)) return { ok: false, error: 'Бұл логин бос емес, басқасын ойлап тап.' };
        setCell_('students', st, 'login', nl);
      }
      if (d.newPin) { if (!passOk(String(d.newPin))) return { ok: false, error: 'Пароль 4–20 таңба, бос орынсыз.' }; setCell_('students', st, 'pinHash', hash_(String(d.newPin))); }
      return { ok: true, login: nl || st.login };
    }
    case 'submit': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const text = clean(d.text, 8000);
      if (text.length < 20) return { ok: false, error: 'Мәтін тым қысқа.' };
      if (!/^[gyr]$/.test(d.light)) return { ok: false, error: 'Бағдаршам түсін таңдаңыз.' };
      const all = rows_('works'), old = d.id ? all.find(w => w.id === d.id && w.sid === st.id) : null;
      if (old && old.status === 'graded') return { ok: false, error: 'Мұғалім бағалап қойған, өзгертуге болмайды.' };
      const checks = (Array.isArray(d.checks) ? d.checks : []).slice(0, 6).map(x => x ? '1' : '0').join('').padEnd(6, '0');
      const row = [old ? old.id : 'w' + Date.now() + Math.floor(Math.random() * 1000), st.id, st.name, st.cls, clean(d.taskId, 40), clean(d.title, 160), text,
        d.light, d.light === 'g' ? '' : clean(d.aiHow, 1500), "'" + checks, d.oral ? 1 : 0, nums_(d.self, MAX).join(','), '', '', '', 0, 'new', new Date(), '', cleanProc_(d.proc), cleanRec_(d.rec, String(d.text == null ? '' : d.text).trim().slice(0, 8000)), old ? old.oralRes : ''];
      const sh = sheet_('works');
      if (old) sh.getRange(old._row, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
      return { ok: true, id: row[0] };
    }
    case 'survey': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const ph = phase_();
      if (ph === 'off') return { ok: false, error: 'Сауалнама қазір жабық.' };
      if (rows_('survey').some(s => s.sid === st.id && s.phase === ph)) return { ok: false, error: 'Бұл кезеңде сауалнаманы толтырып қойдың.' };
      const ans = (Array.isArray(d.answers) ? d.answers : []).slice(0, 12).map(x => Math.max(1, Math.min(5, Math.round(+x) || 3)));
      sheet_('survey').appendRow([st.id, st.cls, ph, ans.join(','), new Date()]);
      return { ok: true };
    }
    case 'quiz': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const qid = clean(d.qid, 10);
      if (rows_('quiz').some(q => q.sid === st.id && q.qid === qid)) return { ok: true };
      sheet_('quiz').appendRow([st.id, st.cls, qid, +d.choice || 0, d.ok ? 1 : 0, new Date()]);
      return { ok: true };
    }
    case 'x_start': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const x = rows_('exams').find(e => e.id === d.eid);
      if (!x || !classOk_(x, st)) return { ok: false, error: 'Жұмыс табылмады.' };
      let a = rows_('attempts').find(y => y.eid === x.id && y.sid === st.id);
      if (a && a.status !== 'active') return { ok: false, error: 'Бұл жұмысты тапсырып қойдың.' };
      if (!xOpen_(x)) return { ok: false, error: 'Жұмыс жабық. Мұғалім ашқанын күт.' };
      const now = new Date();
      if (!a && x.code) {
        const ck = 'xc_' + st.id + '_' + x.id, c = CacheService.getScriptCache(), tries = +(c.get(ck) || 0);
        if (tries >= 6) return { ok: false, error: 'Код тым көп рет қате жазылды. 10 минуттан кейін қайталап көр.' };
        if (String(d.code || '').trim() !== String(x.code)) { c.put(ck, String(tries + 1), 600); return { ok: false, error: 'Код қате. Мұғалім тақтаға жазған кодты енгіз.', code: true }; }
      }
      if (!a) {
        const items = json_(x.items, []);
        const row = ['a' + Date.now() + Math.floor(Math.random() * 1000), x.id, st.id, st.name, st.cls, JSON.stringify(items.map(() => null)), 0, '[]', '', maxPts_(items), 'active', 0, '[]', 0, now, now, ''];
        sheet_('attempts').appendRow(row);
        a = rows_('attempts').find(y => y.id === row[0]);
      }
      const pub = examPub_(x); pub.until = ts_(x.until);
      return { ok: true, exam: pub, att: attOut_(a, true), now: now.getTime() };
    }
    case 'x_save': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const a = myAtt_(st, d.aid); if (!a) return { ok: false, error: 'Жұмыс табылмады.' };
      const x = rows_('exams').find(e => e.id === a.eid);
      if (a.status !== 'active') return { ok: true, done: true };
      const n = json_(x && x.items, []).length;
      const ans = (Array.isArray(d.ans) ? d.ans : []).slice(0, n).map(xAnsClean);
      setAtt_(a, { ans: JSON.stringify(ans), last: new Date() });
      return { ok: true, open: !!(x && xOpen_(x)), now: Date.now() };
    }
    case 'x_event': {
      // Оқушы тест бетінен шықты (out) немесе қайта оралды (in)
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const a = myAtt_(st, d.aid); if (!a || a.status !== 'active') return { ok: true };
      const ev = json_(a.ev, []);
      if (d.kind === 'out') {
        if (+a.away) return { ok: true };
        ev.push({ at: Date.now(), ms: 0, how: clean(d.how, 12) });
        setAtt_(a, { leaves: (+a.leaves || 0) + 1, away: 1, ev: JSON.stringify(ev.slice(-100)), last: new Date() });
      } else {
        if (ev.length && !ev[ev.length - 1].ms) ev[ev.length - 1].ms = Math.max(0, Math.min(36e5, Math.round(+d.ms || 0)));
        setAtt_(a, { away: 0, ev: JSON.stringify(ev.slice(-100)), last: new Date() });
      }
      return { ok: true };
    }
    case 'x_submit': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const a = myAtt_(st, d.aid); if (!a) return { ok: false, error: 'Жұмыс табылмады.' };
      if (a.status !== 'active') return { ok: true, auto: +a.auto || 0, max: +a.max || 0 };
      const x = rows_('exams').find(e => e.id === a.eid), items = json_(x && x.items, []);
      const ans = (Array.isArray(d.ans) ? d.ans : json_(a.ans, [])).slice(0, items.length).map(xAnsClean);
      const auto = autoPts_(items, ans), hasOpen = xHasOpen(items);
      setAtt_(a, { ans: JSON.stringify(ans), auto: auto, score: hasOpen ? '' : auto, status: hasOpen ? 'done' : 'graded', away: 0, last: new Date(), end: new Date() });
      return { ok: true, auto: auto, max: maxPts_(items), amax: xAutoMaxOf(items), hasOpen: hasOpen };
    }
    case 't_classes': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const list = (Array.isArray(d.classes) ? d.classes : []).slice(0, 20).map(c => ({ cls: clean(c && c.cls, 4).toUpperCase(), subj: (Array.isArray(c && c.subj) ? c.subj : []).slice(0, 4).map(x => clean(x, 40)).filter(Boolean) }))
        .filter(c => /^\d{1,2}[A-ZА-ЯӘҒҚҢӨҰҮҺІ]{1,2}$/.test(c.cls));
      P().setProperty('CLASSES', JSON.stringify(list));
      return { ok: true, classes: list };
    }
    case 't_pin': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const all = rows_('students'), list = Array.isArray(d.list) ? d.list.slice(0, 60) : [];
      if (list.some(x => !/^\d{4}$/.test(String(x && x.pin || '')))) return { ok: false, error: 'PIN қате.' };
      let n = 0;
      list.forEach(x => { const st = all.find(s => s.id === x.sid); if (st) { setCell_('students', st, 'pinHash', hash_(String(x.pin))); n++; } });
      return n ? { ok: true, n: n } : { ok: false, error: 'Оқушы табылмады.' };
    }
    case 't_st_subj': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const st = rows_('students').find(s => s.id === d.sid); if (!st) return { ok: false, error: 'Оқушы табылмады.' };
      const v = (Array.isArray(d.subj) ? d.subj : []).slice(0, 4).map(x => clean(x, 40)).filter(Boolean).join(',');
      setCell_('students', st, 'subj', v); return { ok: true, subj: v };
    }
    case 't_student_del': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const st = rows_('students').find(s => s.id === d.sid); if (st) sheet_('students').deleteRow(st._row);
      return { ok: true };
    }
    case 't_login': {
      const pin = P().getProperty('TEACHER_PIN');
      if (!pin || String(d.pin) !== pin) { Utilities.sleep(800); return { ok: false, error: 'PIN қате.' }; }
      const k = Utilities.getUuid(); CacheService.getScriptCache().put('t_' + k, '1', 6 * 3600);
      return { ok: true, tkey: k };
    }
    case 't_data': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      return { ok: true, phase: phase_(),
        students: ensureLogins_().map(s => ({ id: s.id, name: s.name, cls: s.cls, grade: +s.grade, login: s.login, subj: String(s.subj || '') })), classes: myClasses_(),
        tasks: rows_('tasks').map(taskOut_),
        works: rows_('works').map(workOut_),
        survey: rows_('survey').map(s => ({ sid: s.sid, cls: s.cls, phase: s.phase, answers: String(s.answers).split(',').map(Number) })),
        quiz: rows_('quiz').map(q => ({ sid: q.sid, cls: q.cls, qid: q.qid, choice: +q.choice, ok: !!+q.ok })),
        exams: rows_('exams').map(examFull_),
        attempts: rows_('attempts').map(a => attOut_(a, true)) };
    }
    case 't_live': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      return { ok: true, now: Date.now(), attempts: rows_('attempts').filter(a => a.eid === d.eid).map(a => attOut_(a, false)) };
    }
    case 't_exam': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const x = d.exam || {}, title = clean(x.title, 160), items = cleanItems_(x.items);
      if (title.length < 3) return { ok: false, error: 'Жұмыстың атауын жазыңыз.' };
      if (!items.length) return { ok: false, error: 'Кемінде бір сұрақ қосыңыз.' };
      const bad = items.findIndex(it => xBad(it));
      if (bad >= 0) return { ok: false, error: (bad + 1) + '-тапсырма: ' + xBad(items[bad]) + '.' };
      if (!xMaxOf(items)) return { ok: false, error: 'Балды тапсырмаларға бөліңіз.' };
      const old = x.id ? rows_('exams').find(e => e.id === x.id) : null;
      const row = [old ? old.id : 'x' + Date.now(), x.kind === 'ТЖБ' ? 'ТЖБ' : 'БЖБ', title, clean(x.subject, 60), Math.max(0, Math.min(11, +x.grade || 0)), clean(x.letter, 2).toUpperCase(),
        Math.max(5, Math.min(180, Math.round(+x.minutes || 40))), old ? +old.open || 0 : 0, JSON.stringify(items), old ? old.created : new Date(), old ? old.code : '', old ? old.until : ''];
      const sh = sheet_('exams');
      if (old) sh.getRange(old._row, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
      return { ok: true, id: row[0] };
    }
    case 't_exam_open': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const x = rows_('exams').find(e => e.id === d.id); if (!x) return { ok: false, error: 'Жұмыс табылмады.' };
      const until = d.open ? Math.max(0, Math.min(Date.now() + 12 * 3600e3, +d.until || 0)) : 0;
      const code = d.open ? (d.noCode ? '' : genCode_()) : String(x.code || '');
      setCell_('exams', x, 'open', d.open ? 1 : 0); setCell_('exams', x, 'until', until || ''); setCell_('exams', x, 'code', code);
      return { ok: true, code: d.open ? code : '', until: until };
    }
    case 't_exam_del': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const x = rows_('exams').find(e => e.id === d.id); if (x) sheet_('exams').deleteRow(x._row);
      return { ok: true };
    }
    case 't_x_grade': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const a = rows_('attempts').find(y => y.id === d.aid); if (!a) return { ok: false, error: 'Жұмыс табылмады.' };
      const x = rows_('exams').find(e => e.id === a.eid), items = json_(x && x.items, []);
      const man = items.map((it, i) => it.t === 'open' ? Math.max(0, Math.min(+it.p, xR(+((d.man || [])[i]) || 0))) : 0);
      const auto = autoPts_(items, json_(a.ans, []));
      setAtt_(a, { man: JSON.stringify(man), auto: auto, score: xR(auto + man.reduce((s, v) => s + v, 0)), status: 'graded', max: maxPts_(items) });
      return { ok: true };
    }
    case 't_x_reset': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const a = rows_('attempts').find(y => y.id === d.aid); if (a) sheet_('attempts').deleteRow(a._row);
      return { ok: true };
    }
    case 't_grade': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const w = rows_('works').find(x => x.id === d.id); if (!w) return { ok: false, error: 'Жұмыс табылмады.' };
      const crit = nums_(d.crit, MAX);
      const sh = sheet_('works'), c = SH.works.indexOf('crit') + 1;
      sh.getRange(w._row, c, 1, 5).setValues([[crit.join(','), crit.reduce((a, b) => a + b, 0), clean(d.comment, 1500), d.oralCall ? 1 : 0, 'graded']]);
      sh.getRange(w._row, SH.works.indexOf('gradedAt') + 1).setValue(new Date());
      return { ok: true };
    }
    case 't_task': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const t = d.task || {};
      const title = clean(t.title, 160); if (title.length < 3) return { ok: false, error: 'Тапсырма атауын жазыңыз.' };
      const row = [t.id || 't' + Date.now(), title, clean(t.kind, 30), Math.max(0, Math.min(11, +t.grade || 0)), clean(t.letter, 2).toUpperCase(), clean(t.due, 10), clean(t.note, 1500), new Date()];
      const old = t.id ? rows_('tasks').find(x => x.id === t.id) : null, sh = sheet_('tasks');
      if (old) sh.getRange(old._row, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
      return { ok: true, id: row[0] };
    }
    case 't_task_del': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const old = rows_('tasks').find(x => x.id === d.id); if (old) sheet_('tasks').deleteRow(old._row);
      return { ok: true };
    }
    case 'my_rec': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const w = rows_('works').find(x => x.id === d.id && x.sid === st.id); if (!w) return { ok: false, error: 'Жұмыс табылмады.' };
      return { ok: true, rec: json_(w.rec, null) };
    }
    case 't_rec': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const w = rows_('works').find(x => x.id === d.id); if (!w) return { ok: false, error: 'Жұмыс табылмады.' };
      return { ok: true, rec: json_(w.rec, null) };
    }
    case 't_oral': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const w = rows_('works').find(x => x.id === d.id); if (!w) return { ok: false, error: 'Жұмыс табылмады.' };
      const v = cleanOral_(d.res); setCell_('works', w, 'oralRes', v);
      return { ok: true, oralRes: JSON.parse(v) };
    }
    case 't_phase': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      if (!/^(pre|post|off)$/.test(d.phase)) return { ok: false };
      P().setProperty('PHASE', d.phase); return { ok: true };
    }
  }
  return { ok: false, error: 'UNKNOWN' };
}
