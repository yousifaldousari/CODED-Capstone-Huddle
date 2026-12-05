/* =========================================================================
   CODED Capstone Huddle — big classroom screen
   ========================================================================= */
(function () {
  'use strict';
  const CFG = window.HUDDLE_CONFIG, M = window.HUDDLE_MESSAGES, U = window.HuddleUtil;
  const $ = (id) => document.getElementById(id);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let room = { participants: {}, seats: {} };
  const demo = { on: false, people: {}, timer: null, shoutTimer: null };
  const seatEls = {}, seatOwner = {};
  let loaded = false;
  const liveFeed = [];

  // ---------------------------------------------------------------- BOOT
  function boot() {
    const lines = [
      '> mounting /coded/new-campus ............ OK',
      '> loading cohort: data_science ........... OK',
      '> loading cohort: cybersecurity .......... OK',
      '> weeks_completed = ' + CFG.currentWeek + '/' + CFG.totalWeeks + ' ............. OK',
      '> starting capstone_huddle --live ........ OK',
      '',
      '  أهلاً بكم في أسبوع المشروع النهائي',
    ];
    const pre = $('bootLog'); let i = 0;
    const tick = () => {
      if (i < lines.length) { pre.textContent += lines[i++] + '\n'; setTimeout(tick, 260); }
      else setTimeout(() => { $('boot').classList.add('done'); setTimeout(() => $('boot').remove(), 1000); Town.firework(); }, 700);
    };
    tick();
  }

  // ---------------------------------------------------------------- TOP BAR
  function topbar() {
    $('weekNow').textContent = CFG.currentWeek; $('weekTotal').textContent = CFG.totalWeeks;
    $('weekBar').innerHTML = Array.from({ length: CFG.totalWeeks }, (_, i) => `<i class="${i < CFG.currentWeek ? 'on' : ''} ${i === CFG.currentWeek - 1 ? 'now' : ''}"></i>`).join('');
    const tf = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kuwait' });
    let df; try { df = new Intl.DateTimeFormat('ar-KW', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kuwait' }); } catch (e) { df = null; }
    const demoAt = CFG.demoDay ? new Date(CFG.demoDay).getTime() : 0;
    if (demoAt) $('countdown').hidden = false;
    const upd = () => {
      const now = new Date();
      $('clock').textContent = tf.format(now);
      if (df) $('dateAr').textContent = df.format(now);
      if (demoAt) {
        let s = Math.floor((demoAt - now.getTime()) / 1000);
        if (s <= 0) $('cdVal').textContent = 'TODAY! 🎉';
        else { const d = Math.floor(s / 86400); s %= 86400; const p = (n) => String(n).padStart(2, '0'); $('cdVal').textContent = `${d}d ${p(Math.floor(s / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`; }
      }
    };
    upd(); setInterval(upd, 1000);
    const cmds = ['./huddle --live', 'python train.py --epochs final', 'nmap -sV capstone.local', 'git push origin main', 'docker compose up demo', 'jupyter nbconvert --to slides'];
    let ci = 0; setInterval(() => { $('cmd').textContent = cmds[ci = (ci + 1) % cmds.length]; }, 6000);
  }

  // ---------------------------------------------------------------- HERO
  function hero() {
    let i = 0, typing = null;
    const show = () => {
      const m = M.hero[i % M.hero.length]; i++;
      const h = document.querySelector('.hero');
      h.classList.remove('swap'); void h.offsetWidth; h.classList.add('swap');
      $('heroTag').textContent = m.tag; $('heroAr').textContent = m.ar; $('heroEn').textContent = m.en;
      clearInterval(typing); let k = 0; const el = $('heroCodeText'); el.textContent = '';
      typing = setInterval(() => { el.textContent = m.code.slice(0, ++k); if (k >= m.code.length) clearInterval(typing); }, 38);
    };
    show(); setInterval(show, 8000);
  }

  // ---------------------------------------------------------------- TICKER
  function ticker() {
    const el = $('ticker');
    const build = () => {
      const live = liveFeed.slice(-6).reverse().map((t) => `<span class="live">${esc(t)}</span>`);
      const base = M.ticker.map((t) => `<span>${esc(t)}</span>`);
      el.innerHTML = live.concat(base).join('');
    };
    build(); el.addEventListener('animationiteration', build);
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------- QR
  function drawQR() {
    const url = U.joinUrl();
    $('qrUrl').textContent = url.replace(/^https?:\/\//, '');
    const q = qrcode(0, 'Q'); q.addData(url); q.make();
    const n = q.getModuleCount(), cell = 10, cv = $('qr'), x = cv.getContext('2d');
    cv.width = cv.height = n * cell;
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) {
      const finder = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
      x.fillStyle = finder ? '#004AA3' : '#14243F';
      x.fillRect(c * cell, r * cell, cell, cell);
    }
    // centre badge
    const s = Math.round(n * .2) * cell, o = (cv.width - s) / 2;
    x.fillStyle = '#fff'; x.fillRect(o - cell * .6, o - cell * .6, s + cell * 1.2, s + cell * 1.2);
    x.fillStyle = '#14243F'; x.beginPath(); x.roundRect ? x.roundRect(o, o, s, s, cell * 1.2) : x.rect(o, o, s, s); x.fill();
    x.fillStyle = '#62FFE5'; x.font = `800 ${s * .42}px JetBrains Mono, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('</>', cv.width / 2, cv.height / 2 + 2);
  }

  // ---------------------------------------------------------------- SEATS
  function buildSeats() {
    const { rows, perRow, aisleAfter } = CFG.seats, g = $('seats');
    g.style.gridTemplateColumns = Array.from({ length: perRow + (aisleAfter ? 1 : 0) }, (_, i) => (aisleAfter && i === aisleAfter ? '.35fr' : '1fr')).join(' ');
    g.innerHTML = '';
    for (let r = 0; r < rows; r++) for (let c = 1; c <= perRow; c++) {
      if (aisleAfter && c === aisleAfter + 1) { const a = document.createElement('div'); a.className = 'aisle'; g.appendChild(a); }
      const id = String.fromCharCode(65 + r) + c, el = document.createElement('div');
      el.className = 'seat'; el.innerHTML = `<span class="id">${id}</span>`; g.appendChild(el); seatEls[id] = el;
    }
  }
  function bust(look, w) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 20; c.className = 'pixel';
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(PX.sprite(PX.normalizeLook(look), 'down', 0), 0, 0);
    if (w) c.style.width = w; return c;
  }

  function people() { return Object.assign({}, room.participants, demo.people); }
  function seats() {
    const s = Object.assign({}, room.seats);
    for (const [uid, p] of Object.entries(demo.people)) if (p.seat && !s[p.seat]) s[p.seat] = uid;
    return s;
  }

  function render() {
    const P = people(), S = seats();
    let taken = 0;
    for (const [id, el] of Object.entries(seatEls)) {
      const uid = S[id], p = uid && P[uid];
      const sig = p ? uid + JSON.stringify(p.look) + p.name : '';
      if (seatOwner[id] === sig) { if (p) taken++; continue; }
      const wasEmpty = !seatOwner[id];
      seatOwner[id] = sig;
      el.className = 'seat';
      el.innerHTML = `<span class="id">${id}</span>`;
      if (p) {
        taken++;
        el.classList.add('taken', p.track === 'cyber' ? 'cyber' : 'ds');
        el.appendChild(bust(p.look));
        const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = U.firstName(p.name); el.appendChild(nm);
        if (loaded && wasEmpty) el.classList.add('pop');
      }
    }
    $('seatCount').textContent = `${taken}/${Object.keys(seatEls).length}`;
    const list = Object.values(P);
    setStat('stTotal', list.length); setStat('stDs', list.filter((p) => p.track !== 'cyber').length); setStat('stCy', list.filter((p) => p.track === 'cyber').length);

    // town sync
    for (const [uid, p] of Object.entries(P)) {
      if (!p || !p.name) continue;
      if (!Town.chars.has(uid)) Town.addChar({ id: uid, name: p.name, track: p.track, look: p.look }, { arrive: loaded });
      else Town.addChar({ id: uid, name: p.name, track: p.track, look: p.look });
    }
    for (const uid of [...Town.chars.keys()]) if (!P[uid]) Town.removeChar(uid);
    loaded = true;
  }
  function setStat(id, v) { const el = $(id); if (el.textContent !== String(v)) { el.textContent = v; const s = el.parentElement; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); } }

  // ---------------------------------------------------------------- EVENTS
  function toast(p, line1, line2) {
    const t = document.createElement('div'); t.className = 'toast ' + (p && p.track === 'cyber' ? 'cyber' : 'ds');
    if (p && p.look) t.appendChild(bust(p.look));
    const box = document.createElement('div'); box.innerHTML = `<div class="t1">${line1}</div><div class="t2">${line2 || ''}</div>`; t.appendChild(box);
    const wrap = $('toasts'); wrap.appendChild(t);
    while (wrap.children.length > 3) wrap.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 450); }, 6500);
  }
  function onEvent(ev) {
    if (!ev || !ev.uid) return;
    const p = people()[ev.uid] || { name: ev.name };
    const first = esc(U.firstName(p.name || ev.name || ''));
    const tr = CFG.tracks[p.track] || CFG.tracks.ds;
    if (ev.type === 'join') {
      toast(p, `${first} joined the huddle`, `<span class="ar">${pick(M.welcomes)} يا ${first}!</span> · ${tr.en}`);
      liveFeed.push(`🎉 ${U.firstName(p.name || ev.name)} joined · انضم`);
      Town.firework(); setTimeout(() => Town.firework(), 500);
      setTimeout(() => Town.say(ev.uid, pick(M.welcomes) + '! 👋', 5), 600);
    } else if (ev.type === 'seat') {
      toast(p, `${first} → seat ${esc(ev.text)}`, `<span class="ar">اختار مقعده/مقعدها</span> · ${tr.icon} ${tr.en}`);
      liveFeed.push(`💺 ${U.firstName(p.name || ev.name)} · ${ev.text}`);
    } else if (ev.type === 'shout') {
      Town.say(ev.uid, ev.text, 8);
      liveFeed.push(`💬 ${U.firstName(p.name || ev.name)}: ${ev.text}`);
    } else if (ev.type === 'hype') {
      Town.say(ev.uid, '🔥 HYPE! 🔥', 4);
      for (let i = 0; i < 3; i++) setTimeout(() => Town.firework(), i * 350);
    }
  }

  // ---------------------------------------------------------------- DEMO
  const NAMES_M = ['Abdullah', 'Fahad', 'Yousif', 'Mohammad', 'Khaled', 'Ahmad', 'Hamad', 'Salem', 'Bader', 'Mishari', 'Nasser', 'Ali'];
  const NAMES_F = ['Fatima', 'Noura', 'Sara', 'Dana', 'Maryam', 'Lulwa', 'Hessa', 'Shaikha', 'Rawan', 'Ghala', 'Aisha', 'Reem'];
  function demoLook(f) {
    const style = f ? 'abaya' : pick(['dishdasha', 'dishdasha', 'suit']); const w = PX.WARDROBE[style];
    return PX.normalizeLook({ style, skin: Math.floor(Math.random() * 4), main: pick(w.main)[0], head: pick(w.head)[0], accent: pick(w.accent)[0] });
  }
  function toggleDemo() {
    demo.on = !demo.on; badge();
    clearInterval(demo.timer); clearInterval(demo.shoutTimer);
    if (!demo.on) { demo.people = {}; render(); return; }
    const free = U.seatIds().filter((s) => !room.seats[s]).sort(() => Math.random() - .5);
    let n = 0;
    demo.timer = setInterval(() => {
      if (n >= 18 || !free.length) return clearInterval(demo.timer);
      const f = Math.random() < .5, id = 'demo' + n++;
      const p = { name: pick(f ? NAMES_F : NAMES_M), track: Math.random() < .5 ? 'ds' : 'cyber', look: demoLook(f), seat: free.pop() };
      demo.people[id] = p; render();
      onEvent({ uid: id, type: 'join', name: p.name });
      setTimeout(() => onEvent({ uid: id, type: 'seat', name: p.name, text: p.seat }), 3500);
    }, 2200);
    demo.shoutTimer = setInterval(() => {
      const ids = Object.keys(demo.people); if (!ids.length) return;
      onEvent({ uid: pick(ids), type: Math.random() < .15 ? 'hype' : 'shout', text: pick(M.shouts) });
    }, 3200);
  }
  function badge() {
    const b = $('modeBadge');
    b.className = 'mode' + (demo.on ? ' demo' : Store.mode === 'local' ? ' local' : '');
    b.textContent = demo.on ? 'DEMO' : Store.mode === 'local' ? 'LOCAL' : 'LIVE';
    b.title = Store.mode === 'local' ? 'Local mode: add Firebase in js/config.js to receive phones live' : 'Connected live';
  }

  // ---------------------------------------------------------------- ADMIN & KEYS
  function admin() {
    const box = $('admin');
    const toggle = () => { box.hidden = !box.hidden; document.body.classList.toggle('show-cursor', !box.hidden); $('adminInfo').innerHTML =
      `Mode: <b>${Store.mode}</b> · Room: <b>${Store.ROOM}</b><br>Join link: <b>${esc(U.joinUrl())}</b>` +
      (Store.mode === 'local' ? '<br><span style="color:#FAAC37">Local mode — phones save on their own device but cannot reach this screen. Add your Firebase keys to js/config.js to go live.</span>' : ''); };
    $('btnDemo').onclick = toggleDemo; $('btnFire').onclick = () => { for (let i = 0; i < 5; i++) setTimeout(() => Town.firework(), i * 300); };
    $('btnFull').onclick = full;
    $('btnReset').onclick = async () => {
      if (!confirm('Reset this room? All seats and people will be cleared from the screen.')) return;
      try { if (Store.mode === 'firebase' && !Store.user) await Store.signIn(); await Store.adminReset(); Object.keys(seatOwner).forEach((k) => delete seatOwner[k]); for (const id of [...Town.chars.keys()]) Town.removeChar(id); render(); }
      catch (e) { alert('Reset failed: ' + (e.message || e) + '\nOnly the admin emails in the database rules can reset.'); }
    };
    addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (k === 'a') toggle(); else if (k === 'd') toggleDemo(); else if (k === 'f') full();
      else if (k === 'w') $('btnFire').onclick(); else if (k === 'h') document.body.classList.toggle('hide-panels');
      else if (k === 'escape') box.hidden = true;
    });
    let hideT; addEventListener('mousemove', () => { document.body.classList.add('show-cursor'); clearTimeout(hideT); hideT = setTimeout(() => box.hidden && document.body.classList.remove('show-cursor'), 2000); });
  }
  function full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }

  // ---------------------------------------------------------------- START
  Town.init($('town'));
  boot(); topbar(); hero(); ticker(); buildSeats(); admin();
  try { drawQR(); } catch (e) { console.error(e); }
  Store.on('room', (st) => { room = st; render(); });
  Store.on('event', onEvent);
  Store.init().then(() => { badge(); render(); }).catch((e) => { console.error(e); badge(); });
  if (new URLSearchParams(location.search).has('demo')) setTimeout(toggleDemo, 3000);
})();
