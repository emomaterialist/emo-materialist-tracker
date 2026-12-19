// ============================================
// DEMO MODE (emomaterialist.github.io/emo-materialist-tracker/demo)
// Only runs when the address has ?demo in it (the /demo page sends people there).
// It swaps the real database for a pretend one in the browser, filled with example data.
// Nothing touches your real Supabase project, and everything resets when the page reloads.
// ============================================
(function () {
  if (!/[?&]demo\b/.test(location.search)) return;   // normal visitors: do nothing at all
  window.EMO_DEMO = true;

  // Demo settings (theme, layout, toggles…) live only in memory, so trying the demo
  // never changes the real tracker's settings saved in this same browser.
  var mem = {};
  var fakeStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
    setItem: function (k, v) { mem[k] = String(v); },
    removeItem: function (k) { delete mem[k]; },
    clear: function () { mem = {}; },
    key: function (i) { return Object.keys(mem)[i] || null; },
    get length() { return Object.keys(mem).length; }
  };
  try { Object.defineProperty(window, 'localStorage', { value: fakeStorage, configurable: true }); } catch (e) {}

    var ETSY_URL = 'https://www.etsy.com/listing/4556310218/emo-materialist-habit-tracker-web-app';   // ← your listing link

  // ---------- helpers ----------
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }   // same "random" data every visit
  var today = new Date(); today.setHours(12, 0, 0, 0);
  function daysAgo(n) { var d = new Date(today); d.setDate(d.getDate() - n); return d; }
  var nextId = 100000; function newId() { return ++nextId; }
  var UID = 'demo-user';

  // ---------- example habits (day_of_week: 0 = Mon … 6 = Sun) ----------
  var H = [
    [1, 'Floss', '🦷', 'Health', 'easy', [0, 1, 2, 3, 4, 5, 6], .9],
    [2, 'Skincare AM + PM', '🧴', 'Skincare', 'easy', [0, 1, 2, 3, 4, 5, 6], .85],
    [3, 'Workout', '💪', 'Fitness', 'hard', [0, 2, 4, 6], .7],
    [4, 'Read 20 pages', '📚', 'Mind', 'medium', [0, 1, 3, 4, 6], .75],
    [5, 'Drink 8 glasses', '💧', 'Health', 'easy', [0, 1, 2, 3, 4, 5, 6], .8],
    [6, 'Journal', '✍️', 'Mind', 'medium', [1, 3, 5], .65],
    [7, 'Stretch', '🤸', 'Fitness', 'medium', [1, 5, 6], .7],
    [8, 'Red light therapy', '🔴', 'Skincare', 'medium', [1, 3, 6], .6]
  ];
  var start = daysAgo(90), created = start.toISOString();
  var T = { habits: [], habit_schedule: [], habit_schedule_versions: [], habit_logs: [], weekly_tasks: [], sleep_logs: [], mood_logs: [],
    memory_logs: [], money_logs: [], money_plans: [], money_goals: [], money_funds: [], money_debts: [], money_envelopes: [],
    shop_items: [], shop_purchases: [], user_settings: [] };
  H.forEach(function (x) {
    T.habits.push({ id: x[0], user_id: UID, name: x[1], icon: x[2], category: x[3], difficulty: x[4], color: 'auto', created_at: created, archived: false });
    x[5].forEach(function (d) { T.habit_schedule.push({ id: newId(), habit_id: x[0], day_of_week: d, times_required: 1, is_flexible: false }); });
  });
  // Check-ins: about 75% done, some near-perfect days, and today almost finished (one habit left to tick).
  var tdow = (today.getDay() + 6) % 7;
  for (var d = new Date(start); d < today; d.setDate(d.getDate() + 1)) {
    var dow = (d.getDay() + 6) % 7, good = rnd() < .25;
    H.forEach(function (x) {
      var due = x[5].indexOf(dow) >= 0, p = due ? (good ? .97 : x[6]) : .08;
      if (rnd() < p) T.habit_logs.push({ id: newId(), user_id: UID, habit_id: x[0], log_date: iso(d), times_completed: 1 });
    });
  }
  var dueToday = H.filter(function (x) { return x[5].indexOf(tdow) >= 0; });
  dueToday.slice(0, -1).forEach(function (x) { T.habit_logs.push({ id: newId(), user_id: UID, habit_id: x[0], log_date: iso(today), times_completed: 1 }); });   // the last one is left for the visitor to tick

  // Weekly tasks for this month
  var texts = ['Fold laundry', 'Meal prep', 'Call mom', 'Clean desk', 'Plan next week', 'Deep clean bathroom', 'Water plants', 'Pay bills'];
  for (var w = 1; w <= 5; w++) for (var i = 0; i < 4; i++)
    T.weekly_tasks.push({ id: newId(), user_id: UID, month: today.getMonth() + 1, year: today.getFullYear(), week_number: w, task_index: i,
      task_text: texts[(w + i) % texts.length], is_checked: w * 7 < today.getDate() || (w * 7 - 7 < today.getDate() && i < 2), is_pinned: false, difficulty: ['easy', 'medium', 'hard'][i % 3] });

  // Sleep + mood
  var tagsAll = ['Late scroll', 'Workout day', 'Melatonin', 'Stress', 'Wine'];
  function hhmm(h, m) { return String(h % 24).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
  for (var d2 = new Date(start); d2 < today; d2.setDate(d2.getDate() + 1)) {
    var bedH = 22 + Math.floor(rnd() * 3), bedM = [0, 15, 30, 45][Math.floor(rnd() * 4)], hrs = 5.5 + rnd() * 3.5;
    var wake = new Date(2000, 0, 1, bedH, bedM); wake.setMinutes(wake.getMinutes() + Math.round(hrs * 60));
    T.sleep_logs.push({ id: newId(), user_id: UID, log_date: iso(d2), bed_time: hhmm(bedH, bedM), wake_time: hhmm(wake.getHours(), wake.getMinutes()),
      hours: Math.round(hrs * 10) / 10, quality: Math.min(4, Math.max(0, Math.round(hrs - 5 + rnd() * 1.5))), notes: null,
      took_meds: rnd() < .2, screen_before_bed: rnd() < .5, caffeine_late: rnd() < .2, tags: tagsAll.filter(function () { return rnd() < .18; }) });
    T.mood_logs.push({ id: newId(), user_id: UID, log_date: iso(d2), mood: Math.min(4, Math.max(0, Math.round(1.4 + (rnd() - .5) * 2.6))) });
  }

  // Memory dump
  [['Felt so productive today. Finally organized the craft closet!', ['win', 'home']], ['Idea: bundle the planner with sticker sheets for the holidays', ['idea']],
   ['Tired, skipped the gym but stretched for 10 min', ['health']], ['Coffee with Jess, need to send her the recipe', ['friends']],
   ['New nail set came out SO good 💅', ['win']], ['Remember: renew library books by Friday', ['todo']]].forEach(function (n, i) {
    var dd = daysAgo(i * 2); T.memory_logs.push({ id: newId(), user_id: UID, log_date: iso(dd), body: n[0], tags: n[1], created_at: dd.toISOString() });
  });

  // Money (this month)
  [['expense', 'Rent', 1450, 'Rent', 'Chase Checking', 1], ['income', 'Paycheck', 2350, 'Salary', 'Chase Checking', 1], ['income', 'Paycheck', 2350, 'Salary', 'Chase Checking', 15],
   ['income', 'Side hustle', 386.5, 'Side income', 'Chase Checking', 6], ['expense', "Trader Joe's", 86.4, 'Groceries / Food', 'Amex Card', 2],
   ['expense', 'Electric bill', 72, 'Bills', 'Chase Checking', 4], ['expense', 'Movie night', 32, 'Fun', 'Amex Card', 9], ['expense', 'Train pass', 33, 'Travel', 'Amex Card', 11],
   ['expense', 'Makeup', 58.2, 'Shopping', 'Amex Card', 12], ['expense', 'Groceries', 64.75, 'Groceries / Food', 'Amex Card', 8], ['expense', 'Music app', 11.99, 'Bills', 'Amex Card', 5],
   ['expense', 'Thai takeout', 27.5, 'Groceries / Food', 'Amex Card', 13], ['expense', 'Nail supplies', 41.3, 'Shopping', 'Amex Card', 14], ['expense', 'Pharmacy', 18.6, 'Health', 'Chase Checking', 10]
  ].forEach(function (x) {
    var day = Math.min(x[5], today.getDate());
    T.money_logs.push({ id: newId(), user_id: UID, kind: x[0], item: x[1], amount: x[2], category: x[3], account: x[4], log_date: iso(new Date(today.getFullYear(), today.getMonth(), day, 12)) });
  });

  // Reward shop
  [['tiny', 'Fancy coffee', 20], ['tiny', 'Bath bomb', 15], ['tiny', '30 min guilt-free scrolling', 25], ['small', 'Takeout', 70], ['small', 'New nail polish', 50],
   ['small', 'Movie night', 60], ['medium', 'Skincare product', 200], ['medium', 'Craft supplies', 150], ['medium', 'A lazy day off', 250],
   ['big', 'Clothing item', 600], ['big', 'Concert ticket', 700], ['big', 'Day trip', 500], ['epic', 'Gadget / big purchase', 1500]
  ].forEach(function (s) { T.shop_items.push({ id: newId(), user_id: UID, tier: s[0], name: s[1], price: s[2] }); });
  T.shop_purchases.push({ id: newId(), user_id: UID, item_name: 'Fancy coffee', tier: 'tiny', price: 20, redeemed: true, bought_at: daysAgo(12).toISOString() });

  // ---------- pretend user ----------
  var meta = { theme: 'vaporwave', xp_mode: true, victory_anim: true, highlight_days: true, show_optional: true, interval_dates_local: true,
    sleep_tags: tagsAll, shop_seeded: true, gold_start: iso(start), money_accounts: ['Chase Checking', 'Amex Card'] };
  var user = { id: UID, email: 'demo@emomaterialist.com', user_metadata: meta };
  var session = { user: user, access_token: 'demo' };

  // ---------- pretend database (supports the filters the app uses) ----------
  var CONFLICT = { habit_logs: ['habit_id', 'log_date'], mood_logs: ['log_date'], sleep_logs: ['log_date'], user_settings: ['key'],
    weekly_tasks: ['week_number', 'task_index', 'month', 'year'] };
  function Q(t) { this.t = t; this.op = 'select'; this.f = []; this.payload = null; this.one = false; this.ord = null; this.lim = null; this.conf = null; this.cols = '*'; }
  function cmp(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  Q.prototype._f = function (fn) { this.f.push(fn); return this; };
  Q.prototype.select = function (c) { if (this.op === 'select') this.cols = c || '*'; else this.ret = true; return this; };
  Q.prototype.eq = function (k, v) { return this._f(function (r) { return String(r[k]) === String(v); }); };
  Q.prototype.neq = function (k, v) { return this._f(function (r) { return String(r[k]) !== String(v); }); };
  Q.prototype.gte = function (k, v) { return this._f(function (r) { return r[k] >= v; }); };
  Q.prototype.lte = function (k, v) { return this._f(function (r) { return r[k] <= v; }); };
  Q.prototype.gt = function (k, v) { return this._f(function (r) { return r[k] > v; }); };
  Q.prototype.lt = function (k, v) { return this._f(function (r) { return r[k] < v; }); };
  Q.prototype.in = function (k, vs) { vs = (vs || []).map(String); return this._f(function (r) { return vs.indexOf(String(r[k])) >= 0; }); };
  Q.prototype.is = function (k, v) { return this._f(function (r) { return (r[k] == null ? null : r[k]) === v; }); };
  Q.prototype.not = function (k, op, v) { return this._f(function (r) { return op === 'is' ? (r[k] == null ? null : r[k]) !== v : String(r[k]) !== String(v); }); };
  ['or', 'match', 'filter', 'contains', 'ilike', 'like', 'range', 'returns', 'abortSignal'].forEach(function (m) { Q.prototype[m] = function () { return this; }; });
  Q.prototype.order = function (k, o) { this.ord = [k, !(o && o.ascending === false)]; return this; };
  Q.prototype.limit = function (n) { this.lim = n; return this; };
  Q.prototype.single = Q.prototype.maybeSingle = function () { this.one = true; return this; };
  Q.prototype.insert = function (p) { this.op = 'insert'; this.payload = p; return this; };
  Q.prototype.upsert = function (p, o) { this.op = 'upsert'; this.payload = p; this.conf = o && o.onConflict ? o.onConflict.split(',').map(function (s) { return s.trim(); }).filter(function (s) { return s !== 'user_id'; }) : null; return this; };
  Q.prototype.update = function (p) { this.op = 'update'; this.payload = p; return this; };
  Q.prototype.delete = function () { this.op = 'delete'; return this; };
  Q.prototype._run = function () {
    var t = this.t, rows = T[t] = T[t] || [], f = this.f, match = function (r) { return f.every(function (fn) { return fn(r); }); }, out;
    var stamp = function (r) { return Object.assign({ id: newId(), user_id: UID, created_at: new Date().toISOString() }, r); };
    if (this.op === 'select') {
      out = rows.filter(match);
      if (t === 'habits' && /habit_schedule/.test(this.cols)) out = out.map(function (h) { return Object.assign({}, h, { habit_schedule: T.habit_schedule.filter(function (s) { return String(s.habit_id) === String(h.id); }) }); });
      else out = out.map(function (r) { return Object.assign({}, r); });
    } else if (this.op === 'insert') {
      out = [].concat(this.payload).map(stamp); out.forEach(function (r) { rows.push(r); });
    } else if (this.op === 'upsert') {
      var keys = this.conf || CONFLICT[t] || ['id'];
      out = [].concat(this.payload).map(function (r) {
        var e = rows.filter(function (x) { return keys.every(function (k) { return String(x[k]) === String(r[k]); }); })[0];
        if (e) { Object.assign(e, r); return e; } var n = stamp(r); rows.push(n); return n;
      });
    } else if (this.op === 'update') {
      var p = this.payload; out = rows.filter(match); out.forEach(function (r) { Object.assign(r, p); });
    } else if (this.op === 'delete') {
      out = rows.filter(match); T[t] = rows.filter(function (r) { return !match(r); });
    }
    if (this.ord) { var k = this.ord[0], asc = this.ord[1]; out = out.slice().sort(function (a, b) { return asc ? cmp(a[k], b[k]) : cmp(b[k], a[k]); }); }
    if (this.lim != null) out = out.slice(0, this.lim);
    return { data: this.one ? (out[0] || null) : out, error: null, count: out.length };
  };
  Q.prototype.then = function (res, rej) { var r; try { r = this._run(); } catch (e) { r = { data: null, error: { message: e.message } }; } return Promise.resolve(r).then(res, rej); };

  var listeners = [];
  var client = {
    from: function (t) { return new Q(t); },
    rpc: function (name) { return Promise.resolve({ data: name === 'has_access' || name === 'claim_order' ? true : null, error: null }); },
    auth: {
      getSession: function () { return Promise.resolve({ data: { session: session }, error: null }); },
      getUser: function () { return Promise.resolve({ data: { user: user }, error: null }); },
      onAuthStateChange: function (cb) { listeners.push(cb); return { data: { subscription: { unsubscribe: function () {} } } }; },
      updateUser: function (p) { if (p && p.data) Object.assign(meta, p.data); return Promise.resolve({ data: { user: user }, error: null }); },
      signInWithPassword: function () { return Promise.resolve({ data: { user: user, session: session }, error: null }); },
      signUp: function () { return Promise.resolve({ data: { user: user, session: session }, error: null }); },
      resetPasswordForEmail: function () { return Promise.resolve({ data: {}, error: null }); },
      signOut: function () { location.href = location.pathname.replace(/demo\/?$/, ''); return Promise.resolve({ error: null }); }   // leaving the demo goes to the real login page
    }
  };
  window.supabase = { createClient: function () { return client; } };

  // ---------- demo banner ----------
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div');
    b.id = 'demo-banner';
    b.innerHTML = '✨ <b>Demo</b> with example data. Try anything! Nothing is saved and it resets when you reload. ' +
      '<a href="' + ETSY_URL + '" target="_blank" rel="noopener">Get your own tracker ▸</a><button type="button" aria-label="Hide">✕</button>';
    b.querySelector('button').onclick = function () { b.remove(); };
    document.body.appendChild(b);
  });
})();
