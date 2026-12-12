// «АР ІЛІМІ — адал сөз алаңы»: сервер (Google Apps Script + Google Sheets). Тегін.
// Орнату: кестеде «Ар ілімі → 1. Баптау» басыңыз (мұғалім PIN-ін сұрайды),
// сосын Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
// Баптаулар кодта емес, Script Properties-те сақталады (TEACHER_PIN, SALT, PHASE).

const MAX = [3, 2, 2, 2, 1]; // бағалау критерийлерінің ең жоғары балы (барлығы 10)
const SH = {
  students: ['id', 'token', 'name', 'cls', 'grade', 'pinHash', 'created'],
  works: ['id', 'sid', 'name', 'cls', 'taskId', 'title', 'text', 'light', 'aiHow', 'checks', 'oral', 'self', 'crit', 'score', 'comment', 'oralCall', 'status', 'at', 'gradedAt', 'proc'],
  tasks: ['id', 'title', 'kind', 'grade', 'letter', 'due', 'note', 'created'],
  survey: ['sid', 'cls', 'phase', 'answers', 'at'],
  quiz: ['sid', 'cls', 'qid', 'choice', 'ok', 'at'],
  exams: ['id', 'kind', 'title', 'subject', 'grade', 'letter', 'minutes', 'open', 'items', 'created'],
  attempts: ['id', 'eid', 'sid', 'name', 'cls', 'ans', 'auto', 'man', 'score', 'max', 'status', 'leaves', 'ev', 'away', 'start', 'last', 'end'],
};
const NAMES = { students: 'Оқушылар', works: 'Жұмыстар', tasks: 'Тапсырмалар', survey: 'Сауалнама', quiz: 'Жағдаяттар', exams: 'БЖБ-ТЖБ', attempts: 'БЖБ нәтижелері' };

const P = () => PropertiesService.getScriptProperties();
function sheet_(k) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMES[k]);
  if (!sh) { sh = ss.insertSheet(NAMES[k]); sh.appendRow(SH[k]); sh.setFrozenRows(1); }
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
    if (!/^(me|login|t_login|t_data|t_live|tasks)$/.test(d.action)) lock.waitLock(20000);
    return out(handle_(d));
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally { try { lock.releaseLock(); } catch (e) {} }
}

function student_(token) { return token ? rows_('students').find(s => s.token === token) : null; }
function taskOut_(t) { return { id: t.id, title: t.title, kind: t.kind, grade: +t.grade || 0, letter: t.letter, due: t.due, note: t.note }; }
function workOut_(w) {
  return { id: w.id, sid: w.sid, name: w.name, cls: w.cls, taskId: w.taskId, title: w.title, text: w.text, light: w.light, aiHow: w.aiHow,
    checks: String(w.checks), oral: !!+w.oral, self: String(w.self).split(',').map(Number), crit: w.crit === '' ? null : String(w.crit).split(',').map(Number),
    score: w.score === '' ? null : +w.score, proc: parseProc_(w.proc), comment: w.comment, oralCall: !!+w.oralCall, status: w.status, at: ts_(w.at), gradedAt: ts_(w.gradedAt) };
}

/* ---------- БЖБ / ТЖБ ---------- */
function json_(v, d) { try { return v === '' || v == null ? d : JSON.parse(v); } catch (e) { return d; } }
// Мұғалім құрастырған сұрақтарды тазалау: mc — таңдау (o нұсқалар, c дұрыс индекс), open — ашық жауап
function cleanItems_(items) {
  return (Array.isArray(items) ? items : []).slice(0, 40).map(it => {
    const t = it && it.t === 'open' ? 'open' : 'mc';
    const o = { t: t, q: String(it.q || '').trim().slice(0, 1500), p: Math.max(1, Math.min(20, Math.round(+it.p || 1))) };
    if (t === 'mc') { o.o = (Array.isArray(it.o) ? it.o : []).slice(0, 6).map(x => String(x || '').trim().slice(0, 400)); o.c = Math.max(0, Math.min(o.o.length - 1, Math.round(+it.c || 0))); }
    else o.d = String(it.d || '').trim().slice(0, 800); // дескриптор (тек мұғалімге)
    return o;
  }).filter(o => o.q && (o.t === 'open' || o.o.filter(Boolean).length >= 2));
}
function examFull_(x) {
  return { id: x.id, kind: x.kind, title: x.title, subject: x.subject, grade: +x.grade || 0, letter: x.letter, minutes: +x.minutes || 40, open: !!+x.open, items: json_(x.items, []), created: ts_(x.created) };
}
// Оқушыға дұрыс жауаптар мен дескрипторлар берілмейді
function examPub_(x) {
  const e = examFull_(x);
  e.items = e.items.map(it => it.t === 'mc' ? { t: 'mc', q: it.q, o: it.o, p: it.p } : { t: 'open', q: it.q, p: it.p });
  return e;
}
function maxPts_(items) { return items.reduce((a, it) => a + (+it.p || 0), 0); }
function autoPts_(items, ans) { return items.reduce((a, it, i) => a + (it.t === 'mc' && ans[i] !== null && ans[i] !== undefined && ans[i] !== '' && +ans[i] === +it.c ? +it.p : 0), 0); }
function attOut_(a, full) {
  const o = { id: a.id, eid: a.eid, sid: a.sid, name: a.name, cls: a.cls, auto: +a.auto || 0, score: a.score === '' ? null : +a.score, max: +a.max || 0, status: a.status,
    leaves: +a.leaves || 0, away: !!+a.away, start: ts_(a.start), last: ts_(a.last), end: ts_(a.end), ev: json_(a.ev, []) };
  const ans = json_(a.ans, []); o.answered = ans.filter(x => x !== null && x !== '' && x !== undefined).length;
  if (full) { o.ans = ans; o.man = json_(a.man, []); }
  return o;
}
function classOk_(x, st) { const letter = String(st.cls).replace(/^\d+/, ''); return (!+x.grade || +x.grade === +st.grade) && (!x.letter || x.letter === letter); }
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

function handle_(d) {
  switch (d.action) {
    case 'register': {
      const name = clean(d.name, 40), letter = clean(d.letter, 2).toUpperCase(), grade = +d.grade;
      if (name.length < 2 || !(grade >= 5 && grade <= 11) || !letter || !/^\d{4}$/.test(d.pin)) return { ok: false, error: 'Деректер толық емес.' };
      const cls = grade + letter;
      if (rows_('students').some(s => String(s.name).toLowerCase() === name.toLowerCase() && s.cls === cls))
        return { ok: false, error: 'Бұл сыныпта осындай есім бар. Тегіңнің бірінші әрпін қос (мысалы: Аружан С.).' };
      const token = Utilities.getUuid();
      sheet_('students').appendRow(['s' + Date.now() + Math.floor(Math.random() * 1000), token, name, cls, grade, hash_(d.pin), new Date()]);
      return { ok: true, token: token };
    }
    case 'login': {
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
      const exams = rows_('exams').filter(x => classOk_(x, st) && (+x.open || atts.some(a => a.eid === x.id))).map(x => {
        const e = examPub_(x), a = atts.find(y => y.eid === x.id);
        return { id: e.id, kind: e.kind, title: e.title, subject: e.subject, minutes: e.minutes, open: e.open, n: e.items.length, max: maxPts_(e.items),
          att: a ? { id: a.id, status: a.status, auto: +a.auto || 0, score: a.score === '' ? null : +a.score, leaves: +a.leaves || 0 } : null };
      });
      return { ok: true, me: { name: st.name, cls: st.cls, grade: +st.grade }, tasks: tasks, works: works, phase: ph, surveyDone: surveyDone, quiz: quiz, exams: exams };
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
        d.light, d.light === 'g' ? '' : clean(d.aiHow, 1500), "'" + checks, d.oral ? 1 : 0, nums_(d.self, MAX).join(','), '', '', '', 0, 'new', new Date(), '', cleanProc_(d.proc)];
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
      if (!+x.open) return { ok: false, error: 'Жұмыс әзірге жабық. Мұғалім ашқанын күт.' };
      const now = new Date();
      if (!a) {
        const items = json_(x.items, []);
        const row = ['a' + Date.now() + Math.floor(Math.random() * 1000), x.id, st.id, st.name, st.cls, JSON.stringify(items.map(() => null)), 0, '[]', '', maxPts_(items), 'active', 0, '[]', 0, now, now, ''];
        sheet_('attempts').appendRow(row);
        a = rows_('attempts').find(y => y.id === row[0]);
      }
      return { ok: true, exam: examPub_(x), att: attOut_(a, true), now: now.getTime() };
    }
    case 'x_save': {
      const st = student_(d.token); if (!st) return { ok: false, error: 'AUTH' };
      const a = myAtt_(st, d.aid); if (!a) return { ok: false, error: 'Жұмыс табылмады.' };
      const x = rows_('exams').find(e => e.id === a.eid);
      if (a.status !== 'active') return { ok: true, done: true };
      const n = json_(x && x.items, []).length;
      const ans = (Array.isArray(d.ans) ? d.ans : []).slice(0, n).map(v => v === null || v === undefined ? null : typeof v === 'number' ? v : clean(v, 3000));
      setAtt_(a, { ans: JSON.stringify(ans), last: new Date() });
      return { ok: true, open: !!(x && +x.open), now: Date.now() };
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
      const ans = (Array.isArray(d.ans) ? d.ans : json_(a.ans, [])).slice(0, items.length).map(v => v === null || v === undefined ? null : typeof v === 'number' ? v : clean(v, 3000));
      const auto = autoPts_(items, ans), hasOpen = items.some(it => it.t === 'open');
      setAtt_(a, { ans: JSON.stringify(ans), auto: auto, score: hasOpen ? '' : auto, status: hasOpen ? 'done' : 'graded', away: 0, last: new Date(), end: new Date() });
      return { ok: true, auto: auto, max: maxPts_(items), hasOpen: hasOpen };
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
        students: rows_('students').map(s => ({ id: s.id, name: s.name, cls: s.cls, grade: +s.grade })),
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
      const old = x.id ? rows_('exams').find(e => e.id === x.id) : null;
      const row = [old ? old.id : 'x' + Date.now(), x.kind === 'ТЖБ' ? 'ТЖБ' : 'БЖБ', title, clean(x.subject, 60), Math.max(0, Math.min(11, +x.grade || 0)), clean(x.letter, 2).toUpperCase(),
        Math.max(5, Math.min(180, Math.round(+x.minutes || 40))), old ? +old.open || 0 : 0, JSON.stringify(items), old ? old.created : new Date()];
      const sh = sheet_('exams');
      if (old) sh.getRange(old._row, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
      return { ok: true, id: row[0] };
    }
    case 't_exam_open': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      const x = rows_('exams').find(e => e.id === d.id); if (!x) return { ok: false, error: 'Жұмыс табылмады.' };
      sheet_('exams').getRange(x._row, SH.exams.indexOf('open') + 1).setValue(d.open ? 1 : 0);
      return { ok: true };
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
      const man = items.map((it, i) => it.t === 'open' ? Math.max(0, Math.min(+it.p, Math.round(+((d.man || [])[i]) || 0))) : 0);
      const auto = autoPts_(items, json_(a.ans, []));
      setAtt_(a, { man: JSON.stringify(man), auto: auto, score: auto + man.reduce((s, v) => s + v, 0), status: 'graded', max: maxPts_(items) });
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
    case 't_phase': {
      if (!isTeacher_(d.tkey)) return { ok: false, error: 'AUTH' };
      if (!/^(pre|post|off)$/.test(d.phase)) return { ok: false };
      P().setProperty('PHASE', d.phase); return { ok: true };
    }
  }
  return { ok: false, error: 'UNKNOWN' };
}
