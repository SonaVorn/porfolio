/* Cyber Lab: local terminal, network simulator, quizzes, demos and navigation. */
(() => {
    'use strict';
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)');
    let cyber = false, recruiter = false, motion = true;
    try {
        motion = localStorage.getItem('sv-mouse-effects') !== 'off';
    }
    catch (_) {
    }
    // 01. Pointer lighting and visual mode controls.
    function refresh() {
        root.classList.toggle('mouse-active', motion && fine.matches && !reduced.matches && root.dataset.effects !== 'minimal');
        $('#motion-toggle').setAttribute('aria-pressed', String(motion));
        $('#motion-toggle').textContent = 'Mouse effects: ' + (motion ? 'on' : 'off');
    }
    refresh();
    fine.addEventListener('change', refresh);
    reduced.addEventListener('change', refresh);
    document.addEventListener('sv-effects-change', refresh);
    $('#motion-toggle').onclick = () => {
        motion = !motion;
        try {
            localStorage.setItem('sv-mouse-effects', motion ? 'on' : 'off');
        }
        catch (_) {
        }
        refresh();
    };
    function setRecruiter(value) {
        recruiter = value;
        root.classList.toggle('recruiter-mode', value);
        $('#recruiter').setAttribute('aria-pressed', String(value));
        $('#recruiter span').textContent = value ? 'Exit recruiter view' : 'Recruiter view';
        $('#recruiter').title = value ? 'Exit recruiter mode' : 'Recruiter mode';
        if (!value)
            document.dispatchEvent(new Event('sv-mode-change'));
        if (value) {
            setCyber(false);
            $('#experience').scrollIntoView({ behavior: root.dataset.effects === 'minimal' ? 'instant' : 'smooth' });
        }
    }
    function setCyber(value) {
        cyber = value;
        root.classList.toggle('cyber-mode', value);
        $('#lab-mode').setAttribute('aria-pressed', String(value));
        $('#lab-mode').textContent = value ? 'Return to professional mode' : 'Enter Cyber Lab mode';
        if (value && recruiter)
            setRecruiter(false);
        document.dispatchEvent(new Event('sv-mode-change'));
    }
    $('#lab-mode').onclick = () => setCyber(!cyber);
    $('#recruiter').hidden = false;
    $('#recruiter').onclick = () => setRecruiter(!recruiter);
    // 02. Simulated terminal commands.
    const output = $('#terminal-output'), cmd = $('#terminal-command');
    const answers = { help: 'Commands: whoami, skills, projects, experience, pal, uniqlo, contact, availability, ls, date, clear, sudo hire, matrix', whoami: 'Sona Vorn | IT student | aspiring cybersecurity analyst', skills: 'CCTV, networking, Linux, Python, SQL, JavaScript', projects: 'Maorm Srae CCTV & Wi-Fi (45+ cameras, 2 routers, 4 access points) / Linux labs / Python CSV explorer / SQL / event invitation / game / personal portfolio', experience: 'PAL at Griffith College (Oct 2026–present), Partner at UNIQLO (2026–present) and self-employed CCTV and network technician (2023–2026).', pal: 'I teach students and lead the PAL team at Griffith College. I started in October 2026.', uniqlo: 'Partner at UNIQLO | Seasonal retail | Australia | 2026–present.', contact: 'Use the LinkedIn link in the contact section.', availability: 'Internship: February–June 2027.', ls: 'projects/  experience/  skills/  lab/  contact/', matrix: 'There is no spoon. Keep learning.', 'sudo hire': 'Permission granted to start a conversation! Try contact.' };
    function runCommand(raw) {
        const c = raw.trim().toLowerCase();
        if (!c)
            return;
        if (c === 'clear') {
            output.textContent = '';
            return;
        }
        const line = document.createElement('div');
        line.textContent = 'visitor@sona:~ $ ' + raw + '\n' + (c === 'date' ? new Date().toLocaleString() : Object.hasOwn(answers, c) ? answers[c] : 'Unknown command. Try help.');
        line.style.whiteSpace = 'pre-wrap';
        output.append(line);
        while (output.children.length > 50)
            output.firstElementChild.remove();
        output.scrollTop = output.scrollHeight;
    }
    $('#terminal-form').onsubmit = e => {
        e.preventDefault();
        runCommand(cmd.value);
        cmd.value = '';
    };
    $('#terminal-shortcuts').onclick = e => {
        if (e.target.tagName === 'BUTTON')
            runCommand(e.target.textContent);
    };
    // 03. Simulated network topology and connectivity.
    const devices = { router: ['Router', '1', 'Routes traffic between networks.', 170, 40], pc: ['Workstation', '10', 'A client device on the local network.', 55, 135], server: ['Server', '20', 'Provides services to clients.', 170, 135], camera: ['IP camera', '30', 'Sends surveillance video over the network.', 285, 135] };
    let selected = 'camera', offline = true;
    function selectNode(k) {
        selected = k;
        $$('[data-node]').forEach(n => {
            n.classList.toggle('selected', n.dataset.node === k);
            n.setAttribute('aria-pressed', String(n.dataset.node === k));
        });
        const d = devices[k];
        $('#node-info').textContent = d[0] + ' | 192.168.1.' + d[1] + ' | ' + (k === 'camera' && offline ? 'Offline. ' : 'Online. ') + d[2];
    }
    $$('[data-node]').forEach(n => n.onclick = () => selectNode(n.dataset.node));
    function renderConnection() {
        $('#fault').textContent = offline ? 'Reconnect camera' : 'Disconnect camera';
        $('#fault').setAttribute('aria-pressed', String(offline));
        $('.node.camera').classList.toggle('offline', offline);
        selectNode(selected);
        $('#ping-result').textContent = offline ? 'Simulated camera disconnected.' : 'Simulated camera reconnected.';
    }
    renderConnection();
    $('#fault').onclick = () => {
        offline = !offline;
        renderConnection();
    };
    let pingFrame;
    $('#ping').onclick = () => {
        const d = devices[selected], fail = selected === 'camera' && offline;
        $('#ping-result').textContent = 'PING 192.168.1.' + d[1] + ' (simulated)\n' + (fail ? 'Request timed out. 100% packet loss.' : 'Reply received. 0% packet loss.');
        cancelAnimationFrame(pingFrame);
        const p = $('#packet');
        p.setAttribute('opacity', '0');
        if (reduced.matches || root.dataset.effects === 'minimal' || fail)
            return;
        const start = performance.now();
        function animate(t) {
            const f = Math.min(1, (t - start) / 850), u = f < .5 ? f * 2 : (1 - f) * 2;
            p.setAttribute('cx', 170 + (d[3] - 170) * u);
            p.setAttribute('cy', 40 + (d[4] - 40) * u);
            p.setAttribute('opacity', f < 1 ? '1' : '0');
            if (f < 1)
                pingFrame = requestAnimationFrame(animate);
        }
        pingFrame = requestAnimationFrame(animate);
    };
    // 04. Security knowledge challenges.
    const quiz = [['Which Linux permission gives only the owner read and write access?', ['777', '755', '600', '644'], 2, '600 grants read/write to owner only.'], ['Which device routes traffic between networks?', ['Switch', 'Router', 'Keyboard', 'Monitor'], 1, 'A router forwards packets between networks.'], ['An unexpected email asks for your password. What should you do?', ['Reply with password', 'Open attachment', 'Verify independently and report', 'Forward to everyone'], 2, 'Use a trusted channel to verify and report suspicious messages.'], ['Which SQL clause filters rows?', ['ORDER BY', 'WHERE', 'SELECT', 'FROM'], 1, 'WHERE applies a condition to rows.'], ['Which practice helps protect accounts?', ['Reuse passwords', 'Disable updates', 'Enable MFA', 'Share credentials'], 2, 'MFA adds a second verification factor.']];
    quiz.push(
        ['A colleague only needs to read a report. Which access should you grant?', ['Full control', 'Read only', 'Write access', 'Administrator'], 1, 'Least privilege limits access to what the task needs.'],
        ['A camera replies to a ping. What have you confirmed?', ['Recording is working', 'The password is strong', 'It replied on the network', 'The image is clear'], 2, 'Verify the video and recorder separately.'],
        ['How can you check that a backup is usable?', ['Check its name', 'Count the files', 'Check the date only', 'Test a restore in an isolated location'], 3, 'A test restore checks whether the data can be recovered.']
    );
    let qi = 0, score = 0;
    function showQuiz() {
        const q = quiz[qi];
        $('#quiz-progress').textContent = 'Challenge ' + (qi + 1) + ' / ' + quiz.length + ' · Score ' + score;
        $('#quiz-question').textContent = q[0];
        $('#quiz-feedback').textContent = '';
        $('#quiz-next').disabled = true;
        $('#quiz-next').textContent = qi === quiz.length - 1 ? 'See result' : 'Next challenge';
        const box = $('#quiz-options');
        box.replaceChildren();
        q[1].forEach((a, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = a;
            b.onclick = () => {
                if (i === q[2])
                    score++;
                [...box.children].forEach(x => x.disabled = true);
                box.children[q[2]].classList.add('selected');
                $('#quiz-feedback').textContent = (i === q[2] ? 'Correct! ' : 'Not quite. ') + q[3];
                $('#quiz-next').disabled = false;
            };
            box.append(b);
        });
    }
    showQuiz();
    $('#quiz-next').onclick = () => {
        if (qi === quiz.length - 1) {
            $('#quiz-progress').textContent = 'Final score: ' + score + ' / ' + quiz.length;
            $('#quiz-question').textContent = 'Challenge complete.';
            $('#quiz-options').replaceChildren();
            $('#quiz-feedback').textContent = 'Try again anytime.';
            $('#quiz-next').textContent = 'Restart';
            qi++;
        }
        else if (qi === quiz.length) {
            qi = 0;
            score = 0;
            showQuiz();
        }
        else {
            qi++;
            showQuiz();
        }
    };
    // 05. Guided Python and SQL examples.
    const py = $('#py-example'), pi = $('#py-input');
    function pySetup() {
        const sum = py.value === 'sum';
        $('#py-code').textContent = sum ? 'numbers = [int(x) for x in input().split(",")]\nprint(sum(numbers))' : 'species = ["Rainbow bird", "Frog", "Bird of paradise"]\nquery = input().lower()\nprint([s for s in species if query in s.lower()])';
        pi.value = sum ? '3, 5, 7' : 'bird';
        $('#py-output').textContent = 'Ready.';
    }
    py.onchange = pySetup;
    pySetup();
    $('#py-run').onclick = () => {
        let result;
        if (py.value === 'sum') {
            const parts = pi.value.split(',').map(x => x.trim());
            result = parts.every(x => /^[+-]?\d{1,9}$/.test(x)) ? String(parts.reduce((a, x) => a + Number(x), 0)) : 'ValueError: enter comma-separated integers.';
        }
        else
            result = JSON.stringify(['Rainbow bird', 'Frog', 'Bird of paradise'].filter(s => s.toLowerCase().includes(pi.value.toLowerCase())));
        $('#py-output').textContent = result;
    };
    const rows = [[1, 'Camera', 'offline'], [2, 'Router', 'online'], [3, 'Server', 'online'], [4, 'PC', 'online']];
    $('#sql-run').onclick = () => {
        let r = rows.slice();
        if ($('#sql-query').value === 'online')
            r = r.filter(x => x[2] === 'online');
        if ($('#sql-query').value === 'sort')
            r.sort((a, b) => a[1].localeCompare(b[1]));
        const table = document.createElement('table'), head = table.createTHead().insertRow();
        ['ID', 'Name', 'Status'].forEach(s => {
            const th = document.createElement('th');
            th.scope = 'col';
            th.textContent = s;
            head.append(th);
        });
        const body = table.createTBody();
        r.forEach(row => {
            const tr = body.insertRow();
            row.forEach(v => tr.insertCell().textContent = v);
        });
        $('#sql-result').replaceChildren(table);
    };
    $('#sql-run').click();
    // 06. Command palette and site navigation.
    const palette = $('#palette'), search = $('#palette-input');
    const destinations = [['Home', 'home'], ['Projects', 'projects'], ['My journey · Experience and education', 'experience'], ['Maorm Srae · CCTV and Wi-Fi installation', 'maorm-srae'], ['PAL at Griffith College · Peer teaching and leadership', 'pal'], ['Partner at UNIQLO · Retail', 'uniqlo'], ['CCTV and network installation · Cambodia', 'cctv-work'], ['Barista and café work', 'barista'], ['Diploma of Information Technology', 'diploma'], ['Foundation year in business', 'foundation'], ['Next step · IT internship', 'internship'], ['Skills', 'skills'], ['About and interests', 'about'], ['Currently learning', 'learning'], ['Achievements', 'achievements'], ['Cyber Lab', 'lab'], ['CCTV camera challenge', 'camera-challenge'], ['Terminal', 'terminal'], ['Network simulation', 'network-demo'], ['Security quiz', 'quiz'], ['Python demo', 'python-demo'], ['SQL demo', 'sql-demo'], ['Roadmap', 'roadmap'], ['Privacy and visual effects', 'privacy'], ['Contact and CV', 'contact']];
    function renderSearch() {
        const box = $('#palette-results');
        box.replaceChildren();
        destinations.filter(([n]) => n.toLowerCase().includes(search.value.toLowerCase())).forEach(([n, id]) => {
            const a = document.createElement('a');
            a.href = '#' + id;
            a.textContent = n;
            a.onclick = () => {
                if (recruiter && document.getElementById(id)?.closest('#lab, #about'))
                    setRecruiter(false);
                palette.close();
            };
            box.append(a);
        });
        if (!box.children.length)
            box.textContent = 'No matching sections.';
    }
    function openSearch() {
        if ($('dialog[open]'))
            return;
        search.value = '';
        renderSearch();
        palette.showModal();
        search.focus();
    }
    search.addEventListener('keydown', e => {
        if (e.key === 'Enter') $('#palette-results a')?.click();
    });
    search.oninput = renderSearch;
    $('#search-open').onclick = openSearch;
    document.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openSearch();
        }
    });
    // 07. Portfolio guide shortcuts.
    $('#guide-lab').onclick = () => {
        if (recruiter)
            setRecruiter(false);
        $('#guide-close').click();
    };
    $('#guide-tour').onclick = () => {
        const p = document.createElement('p');
        p.className = 'guide-message bot';
        p.textContent = 'Start with my projects, then explore the Cyber Lab and finish with experience and contact.';
        const a = document.createElement('a');
        a.href = '#projects';
        a.textContent = ' Start tour →';
        a.onclick = () => {
            $('#guide-close').click();
        };
        p.append(a);
        $('#guide-log').append(p);
        $('#guide-log').scrollTop = $('#guide-log').scrollHeight;
    };
})();
