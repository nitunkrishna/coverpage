(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  /* ---------- Data ---------- */
  const FACULTIES = [
    {
      name: 'Faculty of Engineering', depts: [
        { name: 'Computer Science and Engineering (CSE)', short: 'CSE', code: 'CSE' },
        { name: 'Information and Communication Technology (ICT)', short: 'ICT', code: 'ICT' },
        { name: 'Textile Engineering (TE)', short: 'TE', code: 'TE' },
        { name: 'Mechanical Engineering (ME)', short: 'ME', code: 'ME' },
      ]
    },
    {
      name: 'Faculty of Life Science', depts: [
        { name: 'Environmental Science and Resource Management (ESRM)', short: 'ESRM', code: 'ESRM' },
        { name: 'Criminology and Police Science (CPS)', short: 'CPS', code: 'CPS' },
        { name: 'Food Technology and Nutritional Science (FTNS)', short: 'FTNS', code: 'FTNS' },
        { name: 'Biotechnology and Genetic Engineering (BGE)', short: 'BGE', code: 'BGE' },
        { name: 'Biochemistry and Molecular Biology (BMB)', short: 'BMB', code: 'BMB' },
        { name: 'Pharmacy (PHAR)', short: 'PHAR', code: 'PHAR' },
      ]
    },
    {
      name: 'Faculty of Science', depts: [
        { name: 'Chemistry', short: 'CHEM', code: 'CHEM' },
        { name: 'Mathematics', short: 'MATH', code: 'MATH' },
        { name: 'Physics', short: 'PHY', code: 'PHY' },
        { name: 'Statistics', short: 'STAT', code: 'STAT' },
      ]
    },
    {
      name: 'Faculty of Business Studies', depts: [
        { name: 'Accounting', short: 'ACCT', code: 'ACC' },
        { name: 'Management', short: 'MGT', code: 'MGT' },
      ]
    },
    {
      name: 'Faculty of Social Science', depts: [
        { name: 'Economics', short: 'ECO', code: 'ECO' },
      ]
    },
    {
      name: 'Faculty of Arts', depts: [
        { name: 'English', short: 'ENG', code: 'ENG' },
      ]
    },
    {
      name: 'Faculty of Veterinary Medicine and Animal Sciences', depts: [
        { name: 'Veterinary Science and Animal Husbandry', short: 'Veterinary Science and Animal Husbandry', code: 'VSAH' },
      ]
    },
  ];

  const DEPT_BY_NAME = {};
  FACULTIES.forEach((f) => f.depts.forEach((d) => { DEPT_BY_NAME[d.name] = d; }));

  const TYPES = {
    'Assignment': { title: 'ASSIGNMENT', no: 'Assignment No', name: 'Name of Assignment', hasNo: true, hasName: true },
    'Lab Report': { title: 'LAB REPORT', no: 'Lab Report No', name: 'Name of Experiment', hasNo: true, hasName: true },
    'Project Proposal': { title: 'PROJECT PROPOSAL', no: '', name: 'Project Title', hasNo: false, hasName: false },
    'Thesis Proposal': { title: 'THESIS PROPOSAL', no: '', name: 'Thesis Title', hasNo: false, hasName: false },
  };

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
  const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const MIN_YEAR = 1990, MAX_YEAR = 2100;

  /* ---------- Department dropdowns ---------- */
  function fillDeptSelect(select, placeholder) {
    select.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = ''; ph.textContent = placeholder; ph.selected = true;
    if (select.required) ph.disabled = true;
    select.appendChild(ph);
    FACULTIES.forEach((f) => {
      const g = document.createElement('optgroup');
      g.label = f.name;
      f.depts.forEach((d) => {
        const o = document.createElement('option');
        o.value = d.name; o.textContent = d.name;
        g.appendChild(o);
      });
      select.appendChild(g);
    });
  }
  fillDeptSelect($('department'), 'Select your department…');
  fillDeptSelect($('teacherDept'), 'Same as my department');

  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  const chevron = (dir) =>
    `<svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true"><path d="${dir === 'l' ? 'M8 2L2 8l6 6' : 'M2 2l6 6-6 6'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  class DatePicker {
    constructor(root, onChange) {
      this.root = root;
      this.display = root.querySelector('.date-display');
      this.btn = root.querySelector('.select-btn');
      this.pop = root.querySelector('.calendar');
      this.onChange = onChange;
      this.value = null;
      this.view = 'days';
      const t = new Date();
      this.cursor = new Date(t.getFullYear(), t.getMonth(), 1);

      this.btn.addEventListener('click', () => this.toggle());
      this.display.addEventListener('click', () => this.toggle());
      this.pop.addEventListener('click', (e) => this.handle(e));
      document.addEventListener('pointerdown', (e) => {
        if (!this.pop.hidden && !this.root.contains(e.target)) this.close();
      });
      this.root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !this.pop.hidden) { this.close(); this.btn.focus(); }
      });
    }

    toggle() { this.pop.hidden ? this.open() : this.close(); }

    open() {
      const base = this.value || new Date();
      this.cursor = new Date(base.getFullYear(), base.getMonth(), 1);
      this.view = 'days';
      this.render();
      this.pop.hidden = false;
      this.btn.setAttribute('aria-expanded', 'true');
      this.pop.classList.remove('up');
      const r = this.pop.getBoundingClientRect();
      const above = this.root.getBoundingClientRect().top;
      if (r.bottom > window.innerHeight - 8 && above > r.height + 12) this.pop.classList.add('up');
      const focusEl = this.pop.querySelector('.selected, .today') || this.pop.querySelector('.cal-cell');
      if (focusEl) focusEl.focus({ preventScroll: true });
    }

    close() {
      this.pop.hidden = true;
      this.btn.setAttribute('aria-expanded', 'false');
    }

    set(date) {
      this.value = date;
      this.display.value = date ? fmt(date) : '';
      this.onChange(date);
    }

    handle(e) {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const act = el.dataset.act;
      const v = Number(el.dataset.v);
      const c = this.cursor;

      if (act === 'prev' || act === 'next') {
        const s = act === 'prev' ? -1 : 1;
        if (this.view === 'days') this.cursor = new Date(c.getFullYear(), c.getMonth() + s, 1);
        else if (this.view === 'months') this.cursor = new Date(c.getFullYear() + s, c.getMonth(), 1);
        else this.cursor = new Date(c.getFullYear() + s * 12, c.getMonth(), 1);
        this.clampCursor();
        this.render('nav-' + act);
      } else if (act === 'title') {
        this.view = this.view === 'days' ? 'months' : this.view === 'months' ? 'years' : 'days';
        this.render('title');
      } else if (act === 'month') {
        this.cursor = new Date(c.getFullYear(), v, 1);
        this.view = 'days';
        this.render('month');
      } else if (act === 'year') {
        this.cursor = new Date(v, c.getMonth(), 1);
        this.view = 'months';
        this.render('year');
      } else if (act === 'day') {
        this.set(new Date(c.getFullYear(), c.getMonth(), v));
        this.close();
        this.btn.focus();
      } else if (act === 'today') {
        this.set(new Date());
        this.close();
        this.btn.focus();
      } else if (act === 'clear') {
        this.set(null);
        this.close();
        this.btn.focus();
      }
    }

    clampCursor() {
      const y = Math.min(MAX_YEAR, Math.max(MIN_YEAR, this.cursor.getFullYear()));
      if (y !== this.cursor.getFullYear()) this.cursor = new Date(y, this.cursor.getMonth(), 1);
    }

    render(focusHint) {
      const c = this.cursor, y = c.getFullYear(), m = c.getMonth();
      const today = new Date();
      let title = '', body = '';

      if (this.view === 'days') {
        title = `${MONTHS[m]} ${y}`;
        const first = new Date(y, m, 1).getDay();
        const dim = new Date(y, m + 1, 0).getDate();
        body = '<div class="cal-grid">' + DOW.map((d) => `<div class="cal-dow">${d}</div>`).join('');
        for (let i = 0; i < first; i++) body += '<span class="cal-blank"></span>';
        for (let d = 1; d <= dim; d++) {
          const dt = new Date(y, m, d);
          const cls = ['cal-cell'];
          if (sameDay(dt, this.value)) cls.push('selected');
          if (sameDay(dt, today)) cls.push('today');
          body += `<button type="button" class="${cls.join(' ')}" data-act="day" data-v="${d}" aria-label="${d} ${MONTHS[m]} ${y}" aria-pressed="${sameDay(dt, this.value)}">${d}</button>`;
        }
        body += '</div>';
      } else if (this.view === 'months') {
        title = String(y);
        body = '<div class="cal-grid three">' + MONTHS_SHORT.map((n, i) => {
          const sel = this.value && this.value.getFullYear() === y && this.value.getMonth() === i;
          return `<button type="button" class="cal-cell${sel ? ' selected' : ''}" data-act="month" data-v="${i}" aria-label="${MONTHS[i]}">${n}</button>`;
        }).join('') + '</div>';
      } else {
        const start = Math.floor(y / 12) * 12;
        title = `${start} – ${start + 11}`;
        body = '<div class="cal-grid three">';
        for (let yy = start; yy < start + 12; yy++) {
          if (yy < MIN_YEAR || yy > MAX_YEAR) { body += '<span class="cal-blank"></span>'; continue; }
          const sel = this.value && this.value.getFullYear() === yy;
          const cur = yy === today.getFullYear();
          body += `<button type="button" class="cal-cell${sel ? ' selected' : ''}${cur ? ' today' : ''}" data-act="year" data-v="${yy}">${yy}</button>`;
        }
        body += '</div>';
      }

      this.pop.innerHTML =
        `<div class="cal-head">
           <button type="button" class="cal-nav" data-act="prev" aria-label="Previous">${chevron('l')}</button>
           <button type="button" class="cal-title" data-act="title" aria-label="Change view">${title}</button>
           <button type="button" class="cal-nav" data-act="next" aria-label="Next">${chevron('r')}</button>
         </div>${body}
         <div class="cal-foot">
           <button type="button" data-act="clear">Clear</button>
           <button type="button" data-act="today">Today</button>
         </div>`;

      if (focusHint) {
        const sel = focusHint.startsWith('nav-') ? '[data-act="' + focusHint.slice(4) + '"]'
          : focusHint === 'title' ? '[data-act="title"]'
            : '.selected, .today, .cal-cell';
        const f = this.pop.querySelector(sel);
        if (f) f.focus({ preventScroll: true });
      }
    }
  }

  /* ---------- Live preview ---------- */
  const text = (id, v) => { $(id).textContent = v; };
  const val = (id) => $(id).value.trim();
  const checked = (name) => {
    const r = document.querySelector(`input[name="${name}"]:checked`);
    return r ? r.value : '';
  };

  let perfDate = null, subDate = null;
  let prevPrefix = '';

  function update() {
    const dept = DEPT_BY_NAME[$('department').value];
    const tdept = DEPT_BY_NAME[$('teacherDept').value] || dept;
    const type = TYPES[$('coverType').value];

    const t = type || TYPES['Assignment'];
    document.querySelectorAll('[data-lbl="no"]').forEach((el) => { el.textContent = t.no; });
    document.querySelectorAll('[data-lbl="name"]').forEach((el) => { el.textContent = t.name; });
    $('assignNo').placeholder = 'e.g. 01';
    $('assignName').placeholder = 'Enter ' + t.name.toLowerCase();
    $('noField').hidden = !t.hasNo;
    $('pNoRow').hidden = !t.hasNo;
    $('nameField').hidden = !t.hasName;
    $('pNameRow').hidden = !t.hasName;

    text('pType', type ? type.title : '');
    text('pDept', dept ? dept.name : '');
    text('pNo', val('assignNo'));
    text('pCode', val('courseCode').replace(/^[A-Za-z]+-$/, '') ? val('courseCode') : '');
    text('pCourseTitle', val('courseTitle'));
    text('pAssignName', val('assignName'));

    text('pName', val('name'));
    text('pId', val('studentId'));
    text('pSession', val('session'));
    text('pYear', checked('year'));
    text('pSemester', checked('semester'));
    text('pDeptShort', dept ? dept.short : '');

    text('pTName', val('teacherName'));
    text('pTDesig', val('designation'));
    text('pTDept', tdept ? tdept.name.replace(/\s*\([^)]*\)/, '') : '');

    text('pPerf', perfDate ? fmt(perfDate) : '');
    text('pSub', subDate ? fmt(subDate) : '');
  }

  // department → auto course-code prefix (CSE-, ICT-, …)
  $('department').addEventListener('change', () => {
    const d = DEPT_BY_NAME[$('department').value];
    const input = $('courseCode');
    const next = d ? d.code + '-' : '';
    if (!input.value || (prevPrefix && input.value.startsWith(prevPrefix))) {
      input.value = next + input.value.slice(prevPrefix.length);
    }
    prevPrefix = next;
    update();
  });

  $('coverForm').addEventListener('input', (e) => {
    const f = e.target.closest('.field');
    if (f) f.classList.remove('invalid');
    update();
  });
  $('coverForm').addEventListener('change', update);

  new DatePicker(document.querySelector('[data-key="performance"]'), (d) => { perfDate = d; $('datePerf').closest('.field').classList.remove('invalid'); update(); });
  new DatePicker(document.querySelector('[data-key="submission"]'), (d) => { subDate = d; $('dateSub').closest('.field').classList.remove('invalid'); update(); });

  /* ---------- Fit the A4 sheet into its column ---------- */
  const scaler = $('scaler'), paper = $('paper');
  const PW = 794, PH = 1123;
  function fit() {
    const avail = scaler.parentElement.clientWidth;
    let s = avail / PW;
    if (window.matchMedia('(min-width: 980px)').matches) {
      s = Math.min(s, (window.innerHeight - 110) / PH);
    }
    s = Math.max(0.2, Math.min(1, s));
    paper.style.transform = `scale(${s})`;
    scaler.style.width = PW * s + 'px';
    scaler.style.height = PH * s + 'px';
  }
  new ResizeObserver(fit).observe(scaler.parentElement);
  window.addEventListener('resize', fit);
  fit();

  /* ---------- Generate ---------- */
  const REQUIRED = [
    'department', 'courseCode', 'assignNo', 'courseTitle', 'assignName',
    'name', 'studentId', 'session',
    'teacherName', 'designation',
    'datePerf', 'dateSub', 'coverType'
  ];

  $('coverForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('formError');
    let first = null;
    REQUIRED.forEach((id) => {
      const el = $(id);
      if (id === 'assignName' && $('nameField').hidden) {
        el.closest('.field').classList.remove('invalid');
        return;
      }
      let bad = !el.value.trim();
      if (id === 'courseCode') bad = bad || /^[A-Za-z]+-$/.test(el.value.trim());
      el.closest('.field').classList.toggle('invalid', bad);
      if (bad && !first) first = el;
    });
    ['year', 'semester'].forEach((n) => {
      const radio = document.querySelector(`input[name="${n}"]`);
      const bad = !checked(n);
      radio.closest('.field').classList.toggle('invalid', bad);
      if (bad && !first) first = radio;
    });
    if (first) {
      err.textContent = 'Please fill in the highlighted fields before generating.';
      err.hidden = false;
      first.focus();
      return;
    }
    err.hidden = true;

    const oldTitle = document.title;
    const who = (val('studentId') || 'student').replace(/\s+/g, '');
    document.title = `MBSTU_${$('coverType').value.replace(/\s+/g, '_')}_${who}`;
    window.addEventListener('afterprint', () => { document.title = oldTitle; }, { once: true });
    window.print();
  });

  update();
})();