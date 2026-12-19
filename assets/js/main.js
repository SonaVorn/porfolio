/* All interactions are local; no external scripts, analytics or AI services. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  root.classList.add('js');
  const theme = $('#theme');
  const moon = '<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>';
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
  function applyTheme(value) {
    root.dataset.theme = value;
    theme.setAttribute('aria-label', `Switch to ${value === 'dark' ? 'light' : 'dark'} mode`);
    theme.querySelector('svg').innerHTML = value === 'dark' ? sun : moon;
    $('meta[name="theme-color"]').content = '#081b21';
  }
  applyTheme(root.dataset.theme);
  theme.hidden = false;
  theme.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('sv-theme', next); } catch (_) {}
    applyTheme(next);
  });

  const menu = $('#menu');
  const nav = $('#nav');
  menu.hidden = false;
  function setMenu(open, focus = false) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.querySelector('svg').innerHTML = open ? '<path d="m6 6 12 12M18 6 6 18"/>' : '<path d="M4 7h16M4 12h16M4 17h16"/>';
    if (focus) menu.focus();
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('#nav a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.composedPath().includes(nav) && !e.composedPath().includes(menu)) setMenu(false); });
  matchMedia('(min-width: 981px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  const sections = $$('main section[id]');
  const links = $$('#nav a');
  let ticking = false;
  function updateScroll() {
    root.classList.toggle('reading', scrollY > 100);
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = `${max > 0 ? Math.min(100, Math.max(0, scrollY / max * 100)) : 0}%`;
    let active = sections[0]?.id;
    sections.forEach(s => { if (s.getClientRects().length && s.getBoundingClientRect().top <= 145) active = s.id; });
    links.forEach(link => {
      if (link.hash === `#${active}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    ticking = false;
  }
  function queueScroll() { if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); } }
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll);
  document.addEventListener('sv-mode-change', queueScroll);
  new ResizeObserver(queueScroll).observe($('#main'));
  updateScroll();
  $('#year').textContent = new Date().getFullYear();

  const filters = $('#filters');
  const cards = $$('#project-grid .project-card');
  filters.hidden = false;
  filters.addEventListener('click', e => {
    const btn = e.target.closest('button[data-filter]');
    if (!btn) return;
    const value = btn.dataset.filter;
    $$('#filters button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    let count = 0;
    cards.forEach(card => { card.hidden = value !== 'all' && card.dataset.category !== value; if (!card.hidden) count++; });
    $('#project-count').textContent = String(count).padStart(2, '0');
    queueScroll();
  });

  // Reset only keys owned by this portfolio, then discard the current session.
  $('#reset-local').addEventListener('click', () => {
    try {
      ['sv-theme', 'sv-effects-level', 'sv-mouse-effects'].forEach(key => localStorage.removeItem(key));
      location.reload();
    } catch (_) {
      $('#privacy-status').textContent = 'Storage is unavailable. Reload the page to discard the current session.';
    }
  });

  // Sona's Bot is a deterministic FAQ guide, not an AI chatbot.
  const launch = $('#guide-launch');
  const guide = $('#guide');
  const input = $('#guide-input');
  const log = $('#guide-log');
  launch.hidden = false;
  function setGuide(open) {
    guide.hidden = !open;
    launch.setAttribute('aria-expanded', String(open));
    if (open) input.focus(); else launch.focus();
  }
  launch.addEventListener('click', () => setGuide(guide.hidden));
  $('#guide-close').addEventListener('click', () => setGuide(false));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || $('dialog[open]')) return;
    if (!guide.hidden) setGuide(false);
    else if (nav.classList.contains('open')) setMenu(false, true);
  });
  const answers = [
    // Public FAQ only: no private information exists in the deployed data.
    [/\b(phone|mobile|address|postcode|birthday|dob|age|family|brother|sister|parent|password|passport|visa|roster|shift|home address|personal email|private email)\b|where do(?:es)? (?:you|he|sona) (?:live|work)/, 'I only share professional information. Please use LinkedIn to contact Sona.'],
    [/\bpals?\b|peer teach|teach|tutor/, 'Sona has been a PAL at Griffith College since October 2026. He teaches fellow students and leads the PAL team, building his communication and leadership skills.'],
    [/hik[- ]?partner|remote support|hvr|dvr/, 'Sona installed HVR and DVR recording equipment. He used Hik-Partner Pro for remote configuration and visited the site for physical checks and repairs.'],
    [/uniqlo|retail|seasonal|partner/, 'Sona works as a Partner at UNIQLO in a seasonal retail role in Australia. He helps customers and coordinates with his teammates during busy periods.'],
    [/leadership|lead a team/, 'Sona teaches students and leads a team as a PAL. He has also captained a football team.'],
    [/challenge|offline camera/, 'Try the offline camera challenge at the top of Cyber Lab. Work through the evidence, restore the link and check the video feed. All devices are simulated.'],
    [/certific|achievement/, 'See the achievements in Experience for peer teaching, completed education, independent CCTV work and football captaincy. The Diploma of IT is in progress.'],
    [/maorm|srae|guest ?house|caf[eé]|wi[ -]?fi|ruijie|router|access point/, 'At Maorm Srae in Cambodia, Sona installed the café system independently and worked with a senior technician and team at the guest house. The project covered 45+ cameras, two routers and four Wi-Fi access points. Explore the diagram in Projects.'],
    [/case stud|lab notes/, 'Open the Maorm Srae case study in Projects or choose Read lab notes on the Linux card for a walkthrough of permissions.'],
    [/internship|availab|volunteer|when can|start date|hire/, 'Sona is seeking full-time internship opportunities from February to June 2027, particularly in IT support, networking or cybersecurity. Message Sona on LinkedIn to discuss specific dates.'],
    [/contact|email|linkedin|reach|github/, 'Message Sona on LinkedIn using the contact section. The public CV and GitHub links are also available there.'],
    [/resume|\bcv\b/, 'Use the Download CV button in the hero or contact section to get the public PDF resume.'],
    [/cctv|hikvision|camera|technical experience/, 'From January 2023 to May 2026, Sona installed and supported Hikvision CCTV systems for homes and small businesses in Cambodia. His Maorm Srae project involved more than 45 cameras and Wi-Fi for a guest house and café.'],
    [/security|linux|seed|permissions|virtual machine/, 'Sona is developing cybersecurity skills through academic Linux and network security labs, including file permissions, user identities and virtual networking. These are controlled learning exercises, not professional security engagements.'],
    [/python|csv|wildlife/, 'The Python CSV data explorer is coursework involving record searches, filters, validation and debugging.'],
    [/sql|database/, 'Sona has practised SQL queries, primary and foreign keys, filtering, sorting and relational database structures.'],
    [/wedding|invitation/, 'Sona designed and maintained a digital event invitation. The original project is private to protect the people involved.'],
    [/game|grab|dash|p5/, 'Grab & Dash is a school-assessment game developed with JavaScript and p5.js. The project section links to its GitHub repository.'],
    [/project|portfolio|website|web development/, 'Sona’s projects include the Maorm Srae CCTV and Wi-Fi installation, Linux security labs, Python and SQL coursework, a digital event invitation, Grab & Dash and this website. Open Personal portfolio in More projects to preview the homepage.'],
    [/experience|journey/, 'Sona teaches students and leads the PAL team at Griffith College, works as a Partner at UNIQLO and has over three years of hands-on CCTV and networking experience. His cybersecurity experience comes from academic labs.'],
    [/education|study|studying|college|university|diploma/, 'Sona is studying a Diploma of Information Technology at Griffith College, with expected completion in February 2027. He completed a Foundation Year in International Business Management in 2025.'],
    [/skill|tool|programming|network|troubleshoot/, 'Sona has practical networking, CCTV and IT troubleshooting experience. He is developing skills in Linux, cybersecurity, Python, SQL, HTML, CSS, JavaScript and Git/GitHub.'],
    [/football|music|hobb|outside/, 'Sona has football captaincy experience and enjoys piano, guitar and traditional instruments.'],
    [/who is sona|about sona|career|goal|location|where/, 'Sona Vorn is an IT student based in Brisbane, Australia, working towards a cybersecurity and networking career.'],
    [/hello|\bhi\b|\bhey\b/, 'Hello! Ask me about Sona’s internship availability, experience, security labs, projects or education.'],
    [/thank/, 'You’re welcome! You can also use the contact section to message Sona on LinkedIn.']
  ];
  function addMessage(text, type) {
    const p = document.createElement('p');
    p.className = `guide-message ${type}`;
    p.textContent = text;
    log.append(p);
    log.scrollTop = log.scrollHeight;
  }
  let pendingReplies = 0;
  const typing = $('#guide-typing');

  function submit(question) {
    const cleaned = question.trim().slice(0, 180);
    if (!cleaned) return;
    addMessage(cleaned, 'user');
    input.value = '';
    const match = answers.find(([pattern]) => pattern.test(cleaned.toLowerCase()));
    const reply = match ? match[1] : 'I don’t have a predefined answer for that. Try asking about availability, experience, projects, skills or education, or contact Sona directly.';
    // A short visual typing cue; answers are still generated locally.
    if (root.dataset.effects === 'minimal' || matchMedia('(prefers-reduced-motion: reduce)').matches || guide.hidden) {
      addMessage(reply, 'bot');
      return;
    }
    pendingReplies++;
    typing.hidden = false;
    setTimeout(() => {
      addMessage(reply, 'bot');
      pendingReplies--;
      if (pendingReplies === 0) typing.hidden = true;
    }, 420);
  }
  $('#guide-form').addEventListener('submit', e => { e.preventDefault(); submit(input.value); });
  $$('.quick-replies button[data-question]').forEach(btn => btn.addEventListener('click', () => submit(btn.dataset.question)));
})();
