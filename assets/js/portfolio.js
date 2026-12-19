/* Profile views, project readers, career timeline and the offline camera exercise. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;

  const toggle = $('#show-map');
  const diagram = $('#map-panel');
  $('.view-switch').hidden = false;
  function showMap(open) {
    diagram.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'Back to photo' : 'Network map';
  }
  toggle.addEventListener('click', () => showMap(diagram.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !diagram.hidden && !document.querySelector('dialog[open]') && document.activeElement.closest('.spotlight')) {
      showMap(false);
      toggle.focus();
    }
  });
  function revealRole(hash) {
    if (!hash?.startsWith('#')) return;
    const item = document.getElementById(hash.slice(1));
    if (!item?.classList.contains('milestone')) return;
    if (item.hidden) $('#timeline-filters [data-track="all"]').click();
    item.open = true;
  }
  document.addEventListener('click', event => revealRole(event.target.closest('a')?.getAttribute('href')), true);
  addEventListener('hashchange', () => revealRole(location.hash));
  revealRole(location.hash);

  // A deliberate jump to a full-view section should work even from recruiter view.
  function revealTarget(hash) {
    if (!hash || !root.classList.contains('recruiter-mode')) return;
    const target = document.getElementById(hash.slice(1));
    if (target?.closest('#about, #lab')) $('#recruiter').click();
  }
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href^="#"]');
    if (a) revealTarget(a.getAttribute('href'));
  }, true);
  window.addEventListener('hashchange', () => revealTarget(location.hash));

  const reader = $('#reader');
  $$('[data-read]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const record = document.getElementById('case-' + trigger.dataset.read);
      $('#reader-category').textContent = record.dataset.label;
      $('#reader-content').replaceChildren(record.content.cloneNode(true));
      $('#reader-content h2').id = 'reader-heading';
      reader.setAttribute('aria-labelledby', 'reader-heading');
      reader.showModal();
      reader.scrollTop = 0;
      $('#reader-close').focus({preventScroll: true});
    });
  });
  $('#reader-close').addEventListener('click', () => reader.close());
  reader.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]')) reader.close();
  });
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  });

  $('#timeline-filters').hidden = false;
  $$('#timeline-filters button').forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.track;
      $$('#timeline-filters button').forEach(b => b.setAttribute('aria-pressed', String(button === b)));
      $('#timeline').dataset.view = filter;
      $$('#timeline [data-group]').forEach(group => {
        group.hidden = filter !== 'all' && filter !== group.dataset.group;
      });
      $$('.milestone').forEach(item => {
        item.hidden = filter !== 'all' && filter !== item.dataset.kind;
      });
      const visible = $$('.milestone:not([hidden])');
      if (!visible.some(item => item.open)) visible[0].open = true;
    });
  });

  // The system overview is a descriptive illustration. All information stays local.
  const devices = $$('.ms-device');
  const readout = $('#device-detail p');
  $('.ms-hint').hidden = false;
  function showDevice(device) {
    if (device.getAttribute('aria-pressed') === 'true') return;
    devices.forEach(node => node.setAttribute('aria-pressed', String(node === device)));
    readout.textContent = device.dataset.info;
  }
  devices.forEach(device => {
    device.disabled = false;
    device.addEventListener('click', () => showDevice(device));
    device.addEventListener('focus', () => showDevice(device));
    device.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') showDevice(device);
    });
  });

  // Scenario actions reuse the same simulated devices as the free-play lab.
  const steps = [
    {
      question: 'The monitor shows “No signal”. What would you check first?',
      options: ['Reset every device', 'Compare the camera and server connections', 'Change the recording schedule'],
      correct: 1,
      clue: 'Start by checking the scope of the problem. A reset would erase useful evidence.',
      result: 'The server replies. The camera times out. The rest of the network appears to be working.'
    },
    {
      question: 'Only the camera is unreachable. What should you inspect?',
      options: ['Check camera power and the Ethernet link', 'Replace the recorder', 'Change the monitor resolution'],
      correct: 0,
      clue: 'A missing network reply makes a physical connection check more useful than a display change.',
      result: 'Power is on. The link light is off and the Ethernet plug is loose.'
    },
    {
      question: 'You have found a loose plug. How would you restore the link?',
      options: ['Restart the server', 'Change every IP address', 'Reseat the cable and check the link light'],
      correct: 2,
      clue: 'Fix the physical fault first. The other devices are already working.',
      result: 'The link light is back and the camera now replies. The picture still needs checking.'
    },
    {
      question: 'The camera responds again. How do you confirm the fix?',
      options: ['Close the job after one ping', 'Check live video and play back a new recording', 'Turn off recording'],
      correct: 1,
      clue: 'A ping confirms connectivity. The customer also needs usable video and recordings.',
      result: 'Live video and playback both work. You isolated a loose cable, restored the link and verified the recording.'
    }
  ];
  let step = 0;
  const question = $('#incident-question');
  const feedback = $('#incident-feedback');
  const controls = $('#incident-actions');
  const feed = $('#incident-feed');
  const fault = $('#fault');
  const setCamera = offline => {
    if ((fault.getAttribute('aria-pressed') === 'true') !== offline) fault.click();
    $('[data-node="camera"]').click();
    $('#ping').click();
  };
  function renderStage(focus) {
    const done = step === steps.length;
    $('#incident-count').textContent = done ? '4 of 4 · Complete' : 'Step ' + (step + 1) + ' of 4';
    feed.textContent = done ? 'Verified' : step >= 3 ? 'Online' : 'Offline';
    feed.classList.toggle('restored', step >= 3);
    question.textContent = done ? 'Camera back online' : steps[step].question;
    controls.replaceChildren();
    if (done) {
      const link = document.createElement('a');
      link.href = '#network-demo';
      link.className = 'text-link';
      link.textContent = 'Explore the network simulator ↓';
      controls.append(link);
    } else {
      const stage = steps[step];
      stage.options.forEach((option,index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = option;
        button.addEventListener('click', () => {
          if (index !== stage.correct) {
            feedback.textContent = stage.clue;
            return;
          }
          if (step === 0) {
            $('[data-node="server"]').click();
            $('#ping').click();
          }
          setCamera(step < 2);
          step++;
          feedback.textContent = stage.result;
          renderStage(true);
        });
        controls.append(button);
      });
    }
    if (focus) question.focus({preventScroll:true});
  }
  $('#incident-reset').addEventListener('click', () => {
    step = 0;
    feedback.textContent = '';
    setCamera(true);
    renderStage(true);
  });
  renderStage(false);
})();
