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
};
const NAMES = { students: 'Оқушылар', works: 'Жұмыстар', tasks: 'Тапсырмалар', survey: 'Сауалнама', quiz: 'Жағдаяттар' };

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
    if (!/^(me|login|t_login|t_data|tasks)$/.test(d.action)) lock.waitLock(20000);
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
      return { ok: true, me: { name: st.name, cls: st.cls, grade: +st.grade }, tasks: tasks, works: works, phase: ph, surveyDone: surveyDone, quiz: quiz };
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
        quiz: rows_('quiz').map(q => ({ sid: q.sid, cls: q.cls, qid: q.qid, choice: +q.choice, ok: !!+q.ok })) };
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
