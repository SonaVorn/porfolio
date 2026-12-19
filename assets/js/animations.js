/* ============================================================
   V9: PORTFOLIO NETWORK
   One animation loop for data packets, with viewport and motion
   controls. No dependencies, requests, or tracking.
   ============================================================ */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const svgNS = 'http://www.w3.org/2000/svg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const levelSelect = $('#effects-level');
  const validLevels = ['minimal', 'balanced', 'immersive'];
  const main = $('#main');
  const rail = $('#section-network');

  let preference = 'balanced';
  let explicitPreference = false;
  try {
    const saved = localStorage.getItem('sv-effects-level');
    if (validLevels.includes(saved)) {
      preference = saved;
      explicitPreference = true;
    }
  } catch (_) { /* Private browsing can disable storage. */ }

  let level = 'minimal';
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let layoutFrame = 0;
  let bootTimer = 0;
  let wasCyber = false;
  let activePointerCard = null;
  let pointerFrame = 0;

  // 01. Preferences: recruiter mode and reduced motion take precedence.
  function applyEffects() {
    const recruiter = root.classList.contains('recruiter-mode');
    const cyber = root.classList.contains('cyber-mode');
    level = reduced.matches || recruiter
      ? 'minimal'
      : cyber && !explicitPreference ? 'immersive' : preference;

    root.dataset.effects = level;
    levelSelect.value = level;
    levelSelect.disabled = reduced.matches || recruiter;
    $('#network-status').textContent = level === 'minimal' ? '/ STATIC' : '/ ONLINE';
    $('#effects-note').textContent = reduced.matches
      ? 'Visual motion disabled by your device preference.'
      : recruiter ? 'Recruiter mode uses minimal effects.' : `Visual effects: ${level}.`;
    levelSelect.title = $('#effects-note').textContent;
    document.dispatchEvent(new Event('sv-effects-change'));

    if (level === 'minimal') {
      stopLoop();
      clearPointer();
      $$('.packet-arrival').forEach(node => node.classList.remove('packet-arrival'));
      $$('.flow-active').forEach(node => node.classList.remove('flow-active'));
      finishBoot();
    } else {
      startLoop();
    }
    queueLayout();
  }

  levelSelect.addEventListener('change', () => {
    preference = levelSelect.value;
    explicitPreference = true;
    try { localStorage.setItem('sv-effects-level', preference); } catch (_) {}
    applyEffects();
  });
  reduced.addEventListener('change', applyEffects);
  $('#effects-settings').hidden = false;

  // 02. Watch only the animated elements currently in view.
  const watched = $$('[data-fx-watch]');
  const visible = new Set();
  const visibilityObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('fx-visible', entry.isIntersecting);
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    startLoop();
  }, { threshold: 0 });
  watched.forEach(element => visibilityObserver.observe(element));

  const hero = $('.hero-visual');
  const learning = $('.learning-flow');
  const cctv = $('.feature-art');
  const learningPath = $('#learning-route');
  const learningPacket = $('#learning-packet');
  const learningSteps = $$('.flow-steps li');
  let stepPositions = [];

  const routes = $$('[data-route]').map(packet => ({
    packet,
    path: document.getElementById(packet.dataset.route),
    destination: document.getElementById(packet.dataset.arrival),
    phase: Number(packet.dataset.phase),
    length: document.getElementById(packet.dataset.route).getTotalLength()
  }));

  const projectRoutes = $$('[data-project-route]').map(packet => {
    const path = document.getElementById(packet.dataset.projectRoute);
    return { packet, path, length: path.getTotalLength(), phase: Number(packet.dataset.phase) };
  });

  function movePacket(packet, path, distance) {
    const point = path.getPointAtLength(distance);
    packet.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
  }

  // 03. The system diagram: packets follow the exact SVG route.
  function animateSystem(delta) {
    if (!visible.has(hero)) return;
    routes.forEach(route => {
      const hovered = route.destination.matches(':hover, :focus-visible');
      const duration = level === 'immersive' ? 2300 : 3500;
      // Keep a brief pulse at the destination rather than snapping immediately.
      route.phase = (route.phase + delta / duration * (hovered ? 1.6 : 1)) % 1;
      const progress = route.phase;
      const travel = Math.min(1, progress / .86);
      movePacket(route.packet, route.path, route.length * travel);
      route.packet.setAttribute('opacity', progress > .86 ? String((1 - progress) / .14) : '1');
      route.destination.classList.toggle('packet-arrival', progress > .79 || hovered);
    });
  }

  // A short, one-time count when the project figures come into view.
  // The source HTML and assistive technology always have the final counts.
  const totals = $$('.ms-counts [data-count]').map(node => {
    const total = Number(node.textContent);
    const stable = document.createElement('span');
    stable.className = 'sr-only';
    stable.textContent = String(total);
    node.before(stable);
    node.setAttribute('aria-hidden', 'true');
    return {node, total};
  });
  const counterObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    counterObserver.disconnect();
    if (level === 'minimal') return;
    const start = performance.now();
    function count(now) {
      const fraction = level === 'minimal' ? 1 : Math.max(0, Math.min(1, (now - start) / 780));
      totals.forEach(({node,total}) => {
        const n = Math.round(total * (1 - (1 - fraction) ** 3));
        if (node.textContent !== String(n)) node.textContent = String(n);
      });
      if (fraction < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  }, {threshold: .4});
  counterObserver.observe($('.ms-counts'));

  // Illustrated Wi-Fi and recorder links use the existing motion settings.
  function animateCCTV() {
    if (!visible.has(cctv)) return;
    const speed = level === 'immersive' ? .055 : .032;
    projectRoutes.forEach(route => {
      const distance = (elapsed * speed + route.phase * route.length) % route.length;
      movePacket(route.packet, route.path, distance);
    });
  }

  // 04. Learning by doing: learn → build → test → improve → repeat.
  // Measure the cards in CSS pixels so the dots stay round at every width.
  function layoutLearning() {
    const graphic = $('.flow-diagram');
    const bounds = graphic.getBoundingClientRect();
    if (!bounds.width) return;
    stepPositions = learningSteps.map(step => {
      const box = step.getBoundingClientRect();
      return box.left + box.width / 2 - bounds.left;
    });
    const svg = graphic.querySelector('svg');
    svg.setAttribute('viewBox', `0 0 ${bounds.width} 70`);
    const first = stepPositions[0];
    const last = stepPositions[3];
    learningPath.setAttribute('d', `M${first} 48 H${last} Q${last + 5} 48 ${last + 5} 53 Q${last + 5} 61 ${last - 3} 61 H${first + 3} Q${first - 5} 61 ${first - 5} 53 Q${first - 5} 48 ${first} 48Z`);
    const mid = (first + last) / 2;
    $('.flow-return').setAttribute('d', `M${mid + 8} 61h-16m5-4-5 4 5 4`);
  }

  function animateLearning() {
    if (!visible.has(learning) || stepPositions.length !== 4) return;
    const duration = level === 'immersive' ? 4800 : 6700;
    const phase = (elapsed % duration) / duration;
    const distance = learningPath.getTotalLength() * phase;
    const point = learningPath.getPointAtLength(distance);
    movePacket(learningPacket, learningPath, distance);
    const onTop = point.y < 53;
    const nearest = stepPositions.reduce((best, x, i) =>
      Math.abs(x - point.x) < Math.abs(stepPositions[best] - point.x) ? i : best, 0);
    learningSteps.forEach((step, i) => step.classList.toggle('flow-active', onTop && nearest === i));
  }

  // 05. Connect the real page sections using a narrow vertical SVG rail.
  // Rebuild only when layout changes, not on every animation frame.
  let spineNodes = [];
  let spineSegments = [];
  let railTop = 0;
  let railHeight = 0;
  let currentSection = null;

  function svgElement(tag, attributes) {
    const element = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function layoutSpine() {
    const mainBox = main.getBoundingClientRect();
    const homeBox = $('#home').getBoundingClientRect();
    railTop = mainBox.top + scrollY;
    railHeight = mainBox.height;
    const gutter = homeBox.left;
    const left = Math.max(0, gutter - (gutter <= 25 ? 23 : Math.min(44, gutter - 2)));
    rail.style.left = `${left - mainBox.left}px`;
    rail.style.height = `${railHeight}px`;
    rail.setAttribute('viewBox', `0 0 22 ${Math.max(railHeight, 1)}`);
    rail.replaceChildren();
    spineNodes = [];
    spineSegments = [];

    const sections = $$('main > section[id]').filter(section => section.getClientRects().length > 0);
    sections.forEach(section => {
      const heading = section.querySelector('.eyebrow, .section-head, h2') || section;
      const box = heading.getBoundingClientRect();
      const y = Math.round(box.top + Math.min(box.height, 18) / 2 - mainBox.top);
      const ring = svgElement('circle', { cx: 9, cy: y, r: 8, class: 'spine-ring' });
      const node = svgElement('circle', { cx: 9, cy: y, r: 3.4, class: 'spine-node' });
      spineNodes.push({ y, section, ring, node });
    });
    for (let i = 0; i < spineNodes.length - 1; i++) {
      const from = spineNodes[i].y;
      const to = spineNodes[i + 1].y;
      const path = `M9 ${from} V${to}`;
      const track = svgElement('path', { d: path, class: 'spine-track' });
      const active = svgElement('path', { d: path, class: 'spine-active' });
      rail.append(track, active);
      // A packet every ~300px makes even long project sections feel connected.
      const count = Math.max(1, Math.ceil((to - from) / 300));
      const packets = Array.from({ length: count }, () => {
        const group = svgElement('g', { opacity: 0 });
        group.append(svgElement('circle', { r: 6, class: 'spine-halo' }), svgElement('circle', { r: 2.6, class: 'spine-packet' }));
        rail.append(group);
        return group;
      });
      spineSegments.push({ from, to, active, packets });
    }
    spineNodes.forEach(({ ring, node }) => rail.append(ring, node));
    currentSection = null;
    updateActiveSection();
  }

  function updateActiveSection() {
    if (!spineNodes.length) return;
    const marker = scrollY - railTop + Math.min(innerHeight * .32, 210);
    let index = 0;
    spineNodes.forEach((item, i) => { if (item.y <= marker) index = i; });
    if (index === currentSection) return;
    currentSection = index;
    spineNodes.forEach((item, i) => {
      item.node.classList.toggle('active', i <= index);
      item.ring.classList.toggle('active', i === index);
    });
    spineSegments.forEach((segment, i) => segment.active.style.opacity = i < index ? '.85' : '.2');
  }

  function animateSpine() {
    const top = scrollY - railTop;
    const bottom = top + innerHeight;
    const speed = level === 'immersive' ? .14 : .085;
    spineSegments.forEach(segment => {
      if (segment.to < top - 12 || segment.from > bottom + 12) return;
      const length = Math.max(1, segment.to - segment.from);
      segment.packets.forEach((packet, i) => {
        const y = segment.from + ((elapsed * speed + length * i / segment.packets.length) % length);
        const onscreen = y > top - 12 && y < bottom + 12;
        packet.setAttribute('opacity', onscreen ? '1' : '0');
        if (onscreen) packet.setAttribute('transform', `translate(9 ${y.toFixed(1)})`);
      });
    });
  }

  function queueLayout() {
    if (layoutFrame) return;
    layoutFrame = requestAnimationFrame(() => {
      layoutFrame = 0;
      layoutLearning();
      layoutSpine();
      startLoop();
    });
  }
  const resizeObserver = new ResizeObserver(queueLayout);
  resizeObserver.observe(main);
  resizeObserver.observe($('.flow-diagram'));
  addEventListener('resize', queueLayout, { passive: true });
  addEventListener('scroll', () => {
    updateActiveSection();
    startLoop();
  }, { passive: true });

  // 06. Shared animation scheduler. No animation when backgrounded or off-screen.
  function shouldAnimate() {
    if (level === 'minimal' || document.hidden) return false;
    const mainVisible = scrollY + innerHeight > railTop && scrollY < railTop + railHeight;
    return mainVisible || visible.has(hero) || visible.has(learning);
  }

  function stopLoop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function startLoop() {
    if (!frame && shouldAnimate()) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (!shouldAnimate()) { previousTime = 0; return; }
    const delta = previousTime ? Math.min(now - previousTime, 64) : 0;
    elapsed += delta;
    previousTime = now;
    animateSystem(delta);
    animateCCTV();
    animateLearning();
    animateSpine();
    frame = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('fx-page-hidden', document.hidden);
    if (document.hidden) { stopLoop(); clearPointer(); }
    else { queueLayout(); startLoop(); }
  });

  // 07. A brief, skippable Cyber Lab boot sequence, without blocking controls.
  function finishBoot() {
    clearTimeout(bootTimer);
    $('#lab-boot').hidden = true;
  }

  function startBoot() {
    finishBoot();
    if (level === 'minimal') return;
    const panel = $('#lab-boot');
    const message = $('#boot-message');
    const steps = ['Initializing local simulation…', 'Connecting virtual devices…', 'Cyber Lab ready.'];
    let index = 0;
    panel.hidden = false;
    function next() {
      if (index >= steps.length) { finishBoot(); return; }
      message.textContent = steps[index++];
      bootTimer = setTimeout(next, 500);
    }
    next();
  }
  $('#boot-skip').addEventListener('click', finishBoot);
  document.addEventListener('sv-mode-change', () => {
    applyEffects();
    const cyber = root.classList.contains('cyber-mode');
    if (cyber && !wasCyber) startBoot();
    if (!cyber) finishBoot();
    wasCyber = cyber;
  });

  // Recruiter mode hides the lab; a hero diagram link must still work.
  $('#system-lab').addEventListener('click', () => {
    if (root.classList.contains('recruiter-mode')) $('#recruiter').click();
  });

  // 08. Paint the nearest border while leaving text and its background stationary.
  const targets = '.button,.icon-button,.highlights>div,.view-switch button,.project-card,.skill,.lab-card,.featured,.read-link,.filters button';

  function clearPointer() {
    cancelAnimationFrame(pointerFrame);
    if (!activePointerCard) return;
    activePointerCard.classList.remove('edgeActive');
    activePointerCard.style.removeProperty('--edge-x');
    activePointerCard.style.removeProperty('--edge-y');
    activePointerCard = null;
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !root.classList.contains('mouse-active') || level === 'minimal') {
      clearPointer();
      return;
    }
    const item = event.target.closest('.site-card') || event.target.closest(targets);
    if (item !== activePointerCard) clearPointer();
    if (!item) return;
    const {clientX, clientY} = event;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      const rect = item.getBoundingClientRect();
      activePointerCard = item;
      item.style.setProperty('--edge-x', (clientX - rect.left) + 'px');
      item.style.setProperty('--edge-y', (clientY - rect.top) + 'px');
      item.classList.add('edgeActive');
    });
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', clearPointer);
  finePointer.addEventListener('change', clearPointer);
  $('#motion-toggle').addEventListener('click', clearPointer);
  addEventListener('scroll', clearPointer, {passive:true});
  addEventListener('blur', clearPointer);

  applyEffects();
  queueLayout();
})();
