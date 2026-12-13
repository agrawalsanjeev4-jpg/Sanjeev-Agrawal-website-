{
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
  });
  document.querySelectorAll('.yr').forEach(e => { e.textContent = new Date().getFullYear(); });

  // Table cell labels for phone layout
  document.querySelectorAll('table.stack').forEach(t => {
    const heads = [...t.rows[0].cells].map(c => c.textContent);
    [...t.tBodies[0].rows].forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = heads[i] || ''; }));
  });

  // Compliance year instrument (home page)
  const svg = document.getElementById('scale-svg');
  if (svg) {
    const ANNUAL = [
      [5, 30, 'LLP Form 11 annual return', 'LLPs'],
      [5, 30, 'PAS-6 for October to March half-year', 'Unlisted public and non-small private companies'],
      [5, 31, 'TDS return, January to March', 'Every deductor'],
      [6, 15, 'Advance tax, 1st instalment', 'Tax payable over ₹10,000'],
      [6, 30, 'DPT-3 return of deposits', 'Companies'],
      [7, 15, 'FLA annual return to RBI (FLAIR portal)', 'Entities with foreign investment'],
      [7, 31, 'ITR-1 and ITR-2; TDS return, April to June', 'Salaried, investors, deductors'],
      [8, 31, 'ITR for business without audit', 'Proprietors, firms, professionals'],
      [9, 15, 'Advance tax, 2nd instalment', 'Tax payable over ₹10,000'],
      [9, 30, 'Tax audit report', 'Audit cases'],
      [10, 30, 'LLP Form 8', 'LLPs'],
      [10, 31, 'ITR for audit cases; TDS return, July to September', 'Audit cases, deductors'],
      [11, 29, 'PAS-6 for April to September half-year', 'Unlisted public and non-small private companies'],
      [11, 30, 'ITR for transfer pricing cases', 'International transactions'],
      [12, 15, 'Advance tax, 3rd instalment', 'Tax payable over ₹10,000'],
      [12, 31, 'GSTR-9 and GSTR-9C annual return', 'GST registered'],
      [12, 31, 'AOC-4 for FY 2025-26 (extended)', 'Companies'],
      [1, 31, 'TDS return, October to December', 'Every deductor'],
      [1, 31, 'MGT-7 / MGT-7A for FY 2025-26 (extended)', 'Companies'],
      [3, 15, 'Advance tax, 4th instalment', 'Tax payable over ₹10,000']
    ];
    const MONTHLY = [[7, 'TDS and TCS deposit', 'Every deductor'], [11, 'GSTR-1', 'Monthly GST filers'], [20, 'GSTR-3B', 'Monthly GST filers']];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const fy = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
    const fyS = new Date(fy, 3, 1), fyE = new Date(fy + 1, 3, 1);
    const fmt = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const at = (y, m, d) => new Date(m >= 4 ? y : y + 1, m - 1, d);
    const thisYear = ANNUAL.map(([m, d, what, who]) => ({ date: at(fy, m, d), what, who }));
    const all = thisYear.concat(ANNUAL.map(([m, d, what, who]) => ({ date: at(fy + 1, m, d), what, who })));
    for (let k = 0; k < 3; k++) {
      const y = today.getFullYear(), mo = today.getMonth() + k;
      MONTHLY.forEach(([d, what, who]) => {
        let date = new Date(y, mo, d);
        if (d === 7 && date.getMonth() === 3) date = new Date(date.getFullYear(), 3, 30);
        all.push({ date, what: what + ' for ' + new Date(y, mo - 1, 1).toLocaleDateString('en-IN', { month: 'long' }), who });
      });
    }
    const next = all.filter(e => e.date >= today).sort((a, b) => a.date - b.date).slice(0, 4);
    const inDays = d => { const n = Math.round((d - today) / 864e5); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'; };
    const first = next[0];
    document.getElementById('fy').textContent = '· FY ' + fy + '-' + String(fy + 1).slice(2);
    document.getElementById('nd-date').textContent = fmt(first.date);
    document.getElementById('nd-what').textContent = first.what;
    document.getElementById('nd-in').textContent = inDays(first.date);
    const list = document.getElementById('upnext');
    next.forEach(e => {
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = fmt(e.date) + ' · ' + inDays(e.date);
      const s = document.createElement('span'); s.textContent = e.what;
      const sm = document.createElement('small'); sm.textContent = e.who;
      li.append(b, s, sm); list.append(li);
    });

    const box = document.getElementById('scale');
    const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
    const nextAnnual = thisYear.filter(e => e.date >= today).sort((a, b) => a.date - b.date)[0];
    const fmtY = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const status = d => d < today ? 'Passed' : inDays(d);
    // Group annual events by date
    const groups = [];
    thisYear.slice().sort((a, b) => a.date - b.date).forEach(e => {
      const g = groups.find(x => +x.date === +e.date);
      if (g) g.items.push(e); else groups.push({ date: e.date, items: [e] });
    });
    // Everything due in a given month: monthly returns + annual events
    const monthItems = i => {
      const y = fy + (i >= 9 ? 1 : 0), m = (3 + i) % 12;
      const prev = new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long' });
      const list = MONTHLY.map(([d, what, who]) => {
        let date = new Date(y, m, d);
        if (d === 7 && m === 3) date = new Date(y, 3, 30);
        return { date, what: what + ' for ' + prev, who };
      });
      thisYear.forEach(e => { if (e.date.getMonth() === m && e.date.getFullYear() === y) list.push(e); });
      return { title: new Date(y, m, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), list: list.sort((a, b) => a.date - b.date) };
    };
    const tip = document.createElement('div');
    tip.className = 'tip'; tip.hidden = true; tip.setAttribute('role', 'tooltip');
    box.appendChild(tip);
    const row = (e, showDate) => {
      const li = document.createElement('li');
      const top = document.createElement('span'); top.className = 'tw';
      top.textContent = (showDate ? fmt(e.date) + ' · ' : '') + e.what;
      const sub = document.createElement('span'); sub.className = 'ts';
      sub.textContent = e.who + ' · ' + status(e.date);
      li.append(top, sub); return li;
    };
    const showTip = (key, x, y) => {
      tip.textContent = '';
      const h = document.createElement('b');
      const ul = document.createElement('ul');
      if (key[0] === 'g') {
        const g = groups[+key.slice(1)];
        h.textContent = fmtY(g.date);
        g.items.forEach(e => ul.append(row(e, false)));
      } else {
        const mi = monthItems(+key.slice(1));
        h.textContent = 'Due in ' + mi.title;
        mi.list.forEach(e => ul.append(row(e, true)));
      }
      tip.append(h, ul);
      tip.hidden = false;
      const W = box.clientWidth, tw = tip.offsetWidth;
      tip.style.left = Math.min(Math.max(x, tw / 2 + 4), W - tw / 2 - 4) + 'px';
      tip.style.top = y + 'px';
    };
    const hideTip = () => { tip.hidden = true; current = null; };
    let current = null, geo = {};
    const target = ev => ev.target.closest && ev.target.closest('[data-k]');
    svg.addEventListener('pointerover', ev => { const t = target(ev); if (t && t.dataset.k !== current) { current = t.dataset.k; showTip(current, geo[current][0], geo[current][1]); } });
    svg.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') hideTip(); });
    svg.addEventListener('click', ev => { const t = target(ev); if (t) { current = t.dataset.k; showTip(current, geo[current][0], geo[current][1]); } });
    svg.addEventListener('focusin', ev => { const t = target(ev); if (t) { current = t.dataset.k; showTip(current, geo[current][0], geo[current][1]); } });
    svg.addEventListener('focusout', hideTip);
    document.addEventListener('pointerdown', ev => { if (!box.contains(ev.target)) hideTip(); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') hideTip(); });
    let drawn = false;
    const draw = () => {
      const W = box.clientWidth, H = box.clientHeight;
      if (!W) return;
      const L = 8, R = 8, y0 = H - 46, span = fyE - fyS;
      const X = d => L + (W - L - R) * ((d - fyS) / span);
      const xt = X(today);
      const narrow = W < 520;
      geo = {};
      let s = `<rect x="${L}" y="${y0 - 5}" width="${W - L - R}" height="10" rx="5" fill="var(--line)"/>`;
      s += `<rect x="${L}" y="${y0 - 5}" width="${Math.max(0, xt - L)}" height="10" rx="5" fill="var(--muted)" opacity=".55"/>`;
      for (let i = 0; i < 12; i++) {
        const x1 = X(new Date(fy, 3 + i, 1)), x2 = X(new Date(fy, 4 + i, 1));
        geo['m' + i] = [(x1 + x2) / 2, y0 - 16];
        s += `<rect class="mo" data-k="m${i}" tabindex="0" aria-label="${MONTHS[i]}: what is due" x="${x1}" y="28" width="${x2 - x1}" height="${H - 28}"/>`;
      }
      for (let i = 0; i <= 12; i++) {
        const x = X(new Date(fy, 3 + i, 1));
        s += `<line x1="${x}" x2="${x}" y1="${y0 + 8}" y2="${y0 + 18}" stroke="var(--muted)" stroke-width="1.5" pointer-events="none"/>`;
        if (i < 12) {
          const xm = X(new Date(fy, 3 + i, 15));
          s += `<text x="${xm}" y="${y0 + 36}" text-anchor="middle" font-size="14" fill="var(--muted)" pointer-events="none">${narrow ? MONTHS[i][0] : MONTHS[i]}</text>`;
        }
      }
      const lab = 'Today, ' + fmt(today);
      const anchor = xt > W - 110 ? 'end' : xt < 110 ? 'start' : 'middle';
      s += `<g id="ptr" pointer-events="none" style="--from:${(L - xt).toFixed(0)}px"><line x1="${xt}" x2="${xt}" y1="34" y2="${y0 + 14}" stroke="var(--acc)" stroke-width="3"/>`;
      s += `<path d="M${xt - 7} 26 L${xt + 7} 26 L${xt} 36 Z" fill="var(--acc)"/>`;
      s += `<text x="${xt}" y="18" text-anchor="${anchor}" font-size="14" font-weight="600" fill="var(--ink)">${lab}</text></g>`;
      groups.forEach((g, i) => {
        const x = X(g.date), past = g.date < today, isNext = g.items.includes(nextAnnual);
        geo['g' + i] = [x, y0 - 16];
        let c;
        if (isNext) c = `<circle class="v" cx="${x}" cy="${y0}" r="10" fill="var(--acc)" stroke="var(--surface)" stroke-width="3"/>`;
        else if (past) c = `<circle class="v" cx="${x}" cy="${y0}" r="6" fill="var(--muted)" stroke="var(--surface)" stroke-width="2"/>`;
        else c = `<circle class="v" cx="${x}" cy="${y0}" r="7" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`;
        s += `<g class="ev" data-k="g${i}" tabindex="0" aria-label="${fmtY(g.date)}: ${g.items.map(e => e.what).join('; ')}"><circle cx="${x}" cy="${y0}" r="15" fill="transparent"/>${c}</g>`;
      });
      svg.innerHTML = s;
      if (drawn) { const p = svg.querySelector('#ptr'); if (p) p.style.animation = 'none'; }
      if (current && geo[current]) showTip(current, geo[current][0], geo[current][1]); else hideTip();
      drawn = true;
    };
    const ro = new ResizeObserver(draw);
    ro.observe(box);
  }

  // Contact form: sends the enquiry to the Google Sheet receiver
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwEKq7hA6LBQW-9G-cARRsfOFbs6uhL0vo0PPnCEDO5KX6G9TK4wrNRDL9pAD2Dl9uZ/exec';
  const form = document.getElementById('enq');
  if (form) {
    const status = document.getElementById('f-status');
    const done = document.getElementById('enq-done');
    const send = document.getElementById('f-send');
    const svc = document.getElementById('f-svc');
    const msg = document.getElementById('f-msg');
    let topic = '';
    try { topic = new URLSearchParams(location.search).get('topic') || ''; } catch (e) {}
    if (topic) {
      topic = topic.slice(0, 150);
      msg.value = 'Regarding: ' + topic;
      const t = topic.toLowerCase();
      const map = [['gst', 'GST'], ['tds', 'Income tax'], ['income', 'Income tax'], ['itr', 'Income tax'], ['audit', 'Audit and assurance'], ['fema', 'FEMA and RBI'], ['fdi', 'FEMA and RBI'], ['fla', 'FEMA and RBI'], ['company', 'Company and LLP law'], ['llp', 'Company and LLP law'], ['director', 'Company and LLP law'], ['share', 'Company and LLP law'], ['tally', 'Accounting and business setup'], ['payroll', 'Accounting and business setup']];
      const hit = map.find(([k]) => t.includes(k));
      if (hit) [...svc.options].forEach(o => { if (o.text === hit[1]) svc.value = o.value || o.text; });
    }
    document.getElementById('f-page').value = topic ? 'Contact page, topic: ' + topic : 'Contact page';
    const say = (text, bad) => { status.textContent = text; status.classList.toggle('bad', !!bad); };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = form.elements['name'].value.trim(), mobile = form.elements['mobile'].value.trim();
      if (!name) { say('Please enter your name.', true); form.elements['name'].focus(); return; }
      if (!/^(\+?91[\s-]?)?[6-9]\d{9}$/.test(mobile.replace(/[\s-]/g, ''))) { say('Please enter a valid 10-digit mobile number.', true); form.elements['mobile'].focus(); return; }
      if (SCRIPT_URL.indexOf('https://script.google.com/') !== 0) { say('The enquiry form is being set up. Please call +91 90398 73316 meanwhile.', true); return; }
      send.disabled = true; send.textContent = 'Sending...'; say('');
      try {
        await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(form)) });
        form.hidden = true; done.hidden = false;
        done.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (err) {
        say('Could not send right now. Please check your internet connection, or call +91 90398 73316.', true);
      } finally {
        send.disabled = false; send.textContent = 'Send enquiry';
      }
    });
    document.getElementById('f-again').addEventListener('click', () => {
      form.reset(); form.hidden = false; done.hidden = true; say('');
    });
  }

  // Language toggle and printable checklist (Govt TDS page)
  const lt = document.querySelector('[data-langtoggle]');
  if (lt) {
    const root = document.documentElement;
    const set = l => { root.dataset.lang = l; try { localStorage.setItem('govtLang', l); } catch (e) {} };
    let saved = 'en'; try { saved = localStorage.getItem('govtLang') || 'en'; } catch (e) {}
    if (saved === 'hi') root.dataset.lang = 'hi';
    lt.addEventListener('click', () => set(root.dataset.lang === 'hi' ? 'en' : 'hi'));
    document.querySelectorAll('.print-ck').forEach(b => b.addEventListener('click', () => {
      root.classList.add('pc');
      try { window.print(); } catch (e) {}
      setTimeout(() => root.classList.remove('pc'), 500);
    }));
    window.addEventListener('afterprint', () => root.classList.remove('pc'));
  }
}
