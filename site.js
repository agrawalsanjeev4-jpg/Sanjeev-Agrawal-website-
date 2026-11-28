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
      [5, 31, 'TDS return, January to March', 'Every deductor'],
      [6, 15, 'Advance tax, 1st instalment', 'Tax payable over ₹10,000'],
      [7, 31, 'ITR-1 and ITR-2; TDS return, April to June', 'Salaried, investors, deductors'],
      [8, 31, 'ITR for business without audit', 'Proprietors, firms, professionals'],
      [9, 15, 'Advance tax, 2nd instalment', 'Tax payable over ₹10,000'],
      [9, 30, 'Tax audit report and DIR-3 KYC', 'Audit cases, directors'],
      [10, 30, 'LLP Form 8', 'LLPs'],
      [10, 31, 'ITR for audit cases; TDS return, July to September', 'Audit cases, deductors'],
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
    let drawn = false;
    const draw = () => {
      const W = box.clientWidth, H = box.clientHeight;
      if (!W) return;
      const L = 8, R = 8, y0 = H - 46, span = fyE - fyS;
      const X = d => L + (W - L - R) * ((d - fyS) / span);
      const xt = X(today);
      const narrow = W < 520;
      let s = `<rect x="${L}" y="${y0 - 5}" width="${W - L - R}" height="10" rx="5" fill="var(--line)"/>`;
      s += `<rect x="${L}" y="${y0 - 5}" width="${Math.max(0, xt - L)}" height="10" rx="5" fill="var(--muted)" opacity=".55"/>`;
      for (let i = 0; i <= 12; i++) {
        const x = X(new Date(fy, 3 + i, 1));
        s += `<line x1="${x}" x2="${x}" y1="${y0 + 8}" y2="${y0 + 18}" stroke="var(--muted)" stroke-width="1.5"/>`;
        if (i < 12) {
          const xm = X(new Date(fy, 3 + i, 15));
          s += `<text x="${xm}" y="${y0 + 36}" text-anchor="middle" font-size="14" fill="var(--muted)">${narrow ? MONTHS[i][0] : MONTHS[i]}</text>`;
        }
      }
      const lab = 'Today, ' + fmt(today);
      const anchor = xt > W - 110 ? 'end' : xt < 110 ? 'start' : 'middle';
      s += `<g id="ptr" style="--from:${(L - xt).toFixed(0)}px"><line x1="${xt}" x2="${xt}" y1="34" y2="${y0 + 14}" stroke="var(--acc)" stroke-width="3"/>`;
      s += `<path d="M${xt - 7} 26 L${xt + 7} 26 L${xt} 36 Z" fill="var(--acc)"/>`;
      s += `<text x="${xt}" y="18" text-anchor="${anchor}" font-size="14" font-weight="600" fill="var(--ink)">${lab}</text></g>`;
      thisYear.forEach(e => {
        const x = X(e.date), past = e.date < today, isNext = e === nextAnnual;
        if (isNext) s += `<circle cx="${x}" cy="${y0}" r="10" fill="var(--acc)" stroke="var(--surface)" stroke-width="3"/>`;
        else if (past) s += `<circle cx="${x}" cy="${y0}" r="6" fill="var(--muted)" stroke="var(--surface)" stroke-width="2"/>`;
        else s += `<circle cx="${x}" cy="${y0}" r="7" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.5"/>`;
      });
      svg.innerHTML = s;
      if (drawn) { const p = svg.querySelector('#ptr'); if (p) p.style.animation = 'none'; }
      drawn = true;
    };
    const ro = new ResizeObserver(draw);
    ro.observe(box);
  }

  // Contact form
  const form = document.getElementById('enq');
  if (form) {
    const out = document.getElementById('enq-out');
    const txt = document.getElementById('enq-text');
    const wa = document.getElementById('enq-wa');
    const copy = document.getElementById('enq-copy');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(form);
      const msg = 'Enquiry for Sanjeev Agrawal & Co.\nName: ' + f.get('name') + '\nMobile: ' + f.get('phone') +
        '\nService: ' + f.get('svc') + (f.get('msg') ? '\n\n' + f.get('msg') : '');
      txt.textContent = msg;
      wa.href = 'https://wa.me/919039873316?text=' + encodeURIComponent(msg);
      out.hidden = false;
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(txt.textContent); copy.textContent = 'Copied'; }
      catch (err) { copy.textContent = 'Select the text above to copy'; }
    });
  }
}
