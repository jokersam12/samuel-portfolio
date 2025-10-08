// Clean, working script for menu toggle and animated "multiple-text" with a fallback tag list

const menuIcon = document.getElementById('menu-icon') || document.querySelector('.bx-menu');
const navbar = document.querySelector('.navbar');

if (menuIcon && navbar) {
    menuIcon.addEventListener('click', () => {
        menuIcon.classList.toggle('bx-x');
        navbar.classList.toggle('active');
    });

    window.addEventListener('scroll', () => {
        menuIcon.classList.remove('bx-x');
        navbar.classList.remove('active');
    });

    // close menu when a nav link is clicked and smoothly scroll to section
    const navLinks = Array.from(navbar.querySelectorAll('a[href^="#"]'));
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // default anchor behavior will jump — intercept for smooth scroll
            e.preventDefault();
            const targetId = link.getAttribute('href').slice(1);
            const target = document.getElementById(targetId);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            // close the menu (useful on mobile)
            menuIcon.classList.remove('bx-x');
            navbar.classList.remove('active');
        });
    });
}

// Multiple texts to show with the typed animation
const MULTIPLE_TEXTS = [
    'Frontend Developer',
    'Backend Developer',
    'Web Designer',
    'UI/UX Enthusiast'
];

// Initialize Typed.js safely (only if library loaded)
function initTyped() {
    if (typeof Typed === 'undefined') {
        // if Typed.js isn't available, create a simple fallback
        createMultipleTextElementsFallback(MULTIPLE_TEXTS);
        return;
    }

    new Typed('.multiple-text', {
        strings: MULTIPLE_TEXTS,
        typeSpeed: 80,
        backSpeed: 50,
        backDelay: 1500,
        startDelay: 300,
        loop: true,
        smartBackspace: true,
        showCursor: true,
        cursorChar: '|'
    });

    // Also build an optional clickable tag list for quick selection
    createMultipleTextElementsFallback(MULTIPLE_TEXTS);
}

// Build a small list of clickable tags (fallback and shortcut)
function createMultipleTextElementsFallback(texts) {
    const container = document.querySelector('.home-content');
    if (!container) return;

    // avoid creating twice
    if (container.querySelector('.multiple-text-list')) return;

    const list = document.createElement('div');
    list.className = 'multiple-text-list';

    texts.forEach(t => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'multiple-text-item';
        item.textContent = t;
        item.setAttribute('aria-label', `Set role to ${t}`);
        item.addEventListener('click', () => {
            // If Typed.js exists, temporarily replace the displayed string
            const typedEl = document.querySelector('.multiple-text');
            if (typedEl) {
                typedEl.textContent = t;
            }
        });
        list.appendChild(item);
    });

    // place list under the heading where .multiple-text lives
    const typedParent = container.querySelector('h3');
    if (typedParent) typedParent.insertAdjacentElement('afterend', list);
}

// Run on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTyped);
} else {
    initTyped();
}

// Optional: highlight the active nav link based on scroll position
function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.navbar a'));

    function updateActive() {
        const scrollPos = window.scrollY + window.innerHeight / 3;
        let currentId = '';
        for (const sec of sections) {
            const top = sec.offsetTop;
            const bottom = top + sec.offsetHeight;
            if (scrollPos >= top && scrollPos < bottom) {
                currentId = sec.id;
                break;
            }
        }
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    }

    updateActive();
    window.addEventListener('scroll', updateActive);
}

initScrollSpy();

/* Chatbot widget behavior: draggable, open/minimize, simple replies */
function initChatbot() {
    const bot = document.getElementById('chatbot');
    if (!bot) return;

    const header = document.getElementById('chatbotHeader');
    const minimizeBtn = document.getElementById('chatbotMinimize');
    const closeBtn = document.getElementById('chatbotClose');
    const form = document.getElementById('chatForm');
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');

    // Restore position
    const saved = localStorage.getItem('chatbot_pos');
    if (saved) {
        try { const pos = JSON.parse(saved); bot.style.right = 'auto'; bot.style.left = pos.x + 'px'; bot.style.top = pos.y + 'px'; }
        catch (e) { /* ignore */ }
    }

    // open when header clicked
    function openBot() { bot.classList.remove('minimized'); bot.setAttribute('aria-hidden', 'false'); }
    function minimizeBot() { bot.classList.add('minimized'); bot.setAttribute('aria-hidden', 'true'); }
    function closeBot() { bot.remove(); }

    header.addEventListener('click', () => openBot());
    header.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openBot(); });
    minimizeBtn.addEventListener('click', (e) => { e.stopPropagation(); minimizeBot(); });
    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeBot(); });

    // simple message helper (with avatar for bot)
    function pushMessage(text, who = 'bot') {
        const wrap = document.createElement('div');
        wrap.className = `chatbot-message ${who}`;

        if (who === 'bot') {
            const img = document.createElement('img');
            img.src = 'image/for buildup img.jpg';
            img.alt = 'Samuel';
            wrap.appendChild(img);
            const bubble = document.createElement('div'); bubble.className = 'msg'; bubble.textContent = text; wrap.appendChild(bubble);
        } else {
            const bubble = document.createElement('div'); bubble.className = 'msg'; bubble.textContent = text; wrap.appendChild(bubble);
        }

        messages.appendChild(wrap);
        messages.scrollTop = messages.scrollHeight;
        // persist
        try {
            const stored = JSON.parse(localStorage.getItem('chatbot_msgs') || '[]');
            stored.push({ who, text, ts: Date.now() });
            localStorage.setItem('chatbot_msgs', JSON.stringify(stored));
        } catch (err) { }
    }

    // load persisted messages
    function loadMessages() {
        try {
            const stored = JSON.parse(localStorage.getItem('chatbot_msgs') || '[]');
            stored.forEach(m => pushMessage(m.text, m.who));
        } catch (err) { }
    }
    loadMessages();

    // naive bot: keyword responses
    function botReply(text) {
        const t = text.toLowerCase();
        if (t.includes('hello') || t.includes('hi')) return "Hey — I'm Samuel's assistant. Ask about his skills or projects.";
        if (t.includes('portfolio') || t.includes('projects')) return "I build frontend and backend web applications, and I enjoy creating dashboards and interactive sites for football fans.";
        if (t.includes('football')) return "Samuel loves football — he builds match trackers and stats dashboards as side projects.";
        if (t.includes('frontend')) return "Frontend: responsive interfaces, HTML/CSS, JavaScript and frameworks for great UX.";
        if (t.includes('backend')) return "Backend: APIs, databases, and deployment — Node.js, Python, or your preferred stack.";
        return "Sorry, I didn't catch that. Try asking about 'frontend', 'backend', 'football', or 'projects'.";
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        pushMessage(text, 'user');
        input.value = '';
        setTimeout(() => { const reply = botReply(text); pushMessage(reply, 'bot'); }, 500 + Math.random() * 600);
    });

    // Drag to move (pointer events)
    let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0;

    header.addEventListener('pointerdown', (e) => {
        dragging = true; header.setPointerCapture(e.pointerId);
        startX = e.clientX; startY = e.clientY;
        const rect = bot.getBoundingClientRect(); origX = rect.left; origY = rect.top;
        bot.style.transition = 'none';
    });
    window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX; const dy = e.clientY - startY;
        bot.style.left = (origX + dx) + 'px'; bot.style.top = (origY + dy) + 'px'; bot.style.right = 'auto';
    });
    window.addEventListener('pointerup', (e) => {
        if (!dragging) return; dragging = false;
        bot.style.transition = '';
        // persist position
        const rect = bot.getBoundingClientRect();
        try { localStorage.setItem('chatbot_pos', JSON.stringify({ x: rect.left, y: rect.top })); } catch (err) {}
    });
}

// export chat
const exportBtn = document.getElementById('chatbotExport');
if (exportBtn) exportBtn.addEventListener('click', () => {
    try {
        const stored = JSON.parse(localStorage.getItem('chatbot_msgs') || '[]');
        if (!stored.length) return alert('No messages to export');
        // build plain text
        const plain = stored.map(m => `${new Date(m.ts).toLocaleString()} [${m.who}] ${m.text}`).join('\n');
        const blob = new Blob([plain], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'chat-transcript.txt'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    } catch (err) { alert('Export failed'); }
});

// initialize chatbot when DOM ready
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initChatbot); else initChatbot();

// openChatbot helper used by the Chat section button or header link
function openChatbot() {
    const bot = document.getElementById('chatbot');
    if (!bot) return;
    bot.classList.remove('minimized');
    bot.setAttribute('aria-hidden', 'false');
    const input = document.getElementById('chatInput');
    if (input) { input.focus(); }
}

// wire the Open Chat button if present
const openChatBtn = document.getElementById('openChatBtn');
if (openChatBtn) openChatBtn.addEventListener('click', (e) => { e.preventDefault(); openChatbot(); });

// When user clicks the header Chat link, smooth-scroll and open the chat widget
const headerChatLink = document.querySelector('.navbar a[href="#chat"]');
if (headerChatLink) headerChatLink.addEventListener('click', (e) => { e.preventDefault(); const sec = document.getElementById('chat'); if (sec) sec.scrollIntoView({ behavior: 'smooth'}); openChatbot(); });
