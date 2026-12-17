/**
 * ASCII Art (Delta Corps Priest 1) — style Tokyo Night / Omarchy
 */
(() => {
  const buttons = Array.from(document.querySelectorAll('.ws[data-page]'));
  const pages = Array.from(document.querySelectorAll('.page'));
  const windowEl = document.getElementById('window');
  const titleText = document.getElementById('window-title-text');
  const meta = document.getElementById('window-meta');
  const gotoButtons = Array.from(document.querySelectorAll('[data-goto]'));
  const themeSelect = document.getElementById('theme-select');
  const wallpaperImg = document.querySelector('.wallpaper-img');

  const inputEl = document.getElementById('taag-input');
  const outputEl = document.getElementById('taag-output');
  const layoutEl = document.getElementById('taag-layout');
  const copyBtn = document.getElementById('taag-copy');
  const statusEl = document.getElementById('taag-status');

  const I18N = {
    fr: {
      'site.name': 'omatype',
      'theme.label': 'thème',
      'page.home': 'générateur',
      'page.desktop': 'sommaire',
      'label.text': 'texte',
      'label.layout': 'layout',
      'label.font': 'police',
      'label.output': 'résultat',
      'btn.copy': 'Copier',
      'copied': 'Copié !',
      'copy.fail': 'Copie impossible',
      'loading': 'Chargement de la police...',
      'error': 'Erreur de rendu',
      'home.ov.title': 'Oma<span class="accent">type</span>.',
      'home.ov.text': 'Écris ton texte et génère-le en ASCII art avec la police Delta Corps Priest 1.',
      'placeholder': 'Tape ton texte...'
    },
    en: {
      'site.name': 'omatype',
      'theme.label': 'theme',
      'page.home': 'generator',
      'page.desktop': 'overview',
      'label.text': 'text',
      'label.layout': 'layout',
      'label.font': 'font',
      'label.output': 'output',
      'btn.copy': 'Copy',
      'copied': 'Copied!',
      'copy.fail': 'Copy failed',
      'loading': 'Loading font...',
      'error': 'Render error',
      'home.ov.title': 'Oma<span class="accent">type</span>.',
      'home.ov.text': 'Type your text and generate ASCII art with the Delta Corps Priest 1 font.',
      'placeholder': 'Type your text...'
    }
  };

  function detectLang() {
    const prefs = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (const l of prefs) {
      if (String(l).toLowerCase().startsWith('fr')) return 'fr';
    }
    return 'en';
  }

  let currentLang = detectLang();
  function t(key) { return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en && I18N.en[key]) || key; }

  function applyI18n() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach(el => { const v = t(el.getAttribute('data-i18n')); if (v) el.textContent = v; });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { const v = t(el.getAttribute('data-i18n-html')); if (v) el.innerHTML = v; });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const v = t(el.getAttribute('data-i18n-placeholder')); if (v) el.setAttribute('placeholder', v); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { const v = t(el.getAttribute('data-i18n-title')); if (v) el.setAttribute('title', v); });
    if (inputEl) inputEl.placeholder = t('placeholder');
  }

  const labels = {
    home: () => t('page.home'),
    desktop: () => t('page.desktop'),
  };

  function setActive(pageId, opts = {}) {
    const btn = buttons.find(b => b.dataset.page === pageId);
    if (!btn) return;
    const isDesktop = pageId === 'desktop';
    const overview = document.getElementById('overview');

    buttons.forEach(b => {
      const isActive = b.dataset.page === pageId;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    windowEl.classList.toggle('hidden-window', isDesktop);
    if (overview) overview.hidden = !isDesktop;

    if (isDesktop) {
      const pageName = typeof labels.desktop === 'function' ? labels.desktop() : 'sommaire';
      document.title = `${t('site.name')} — ${pageName}`;
      if (overview && !opts.silent) {
        overview.classList.remove('opening');
        void overview.offsetWidth;
        overview.classList.add('opening');
      }
    } else {
      pages.forEach(p => {
        const isActive = p.id === `page-${pageId}`;
        p.classList.toggle('active', isActive);
        p.hidden = !isActive;
      });
      const label = labels[pageId];
      const pageName = typeof label === 'function' ? label() : (label || pageId);
      titleText.textContent = pageName;
      meta.textContent = `${btn.dataset.index} / ${buttons.length}`;
      document.title = `${t('site.name')} — ${pageName}`;
      if (!opts.silent) {
        windowEl.classList.remove('opening');
        void windowEl.offsetWidth;
        windowEl.classList.add('opening');
      }
    }
    history.replaceState(null, '', `#${pageId}`);
  }

  buttons.forEach(btn => btn.addEventListener('click', () => setActive(btn.dataset.page)));
  gotoButtons.forEach(btn => btn.addEventListener('click', () => setActive(btn.dataset.goto)));

  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    const map = { '1': 'home', '2': 'desktop' };
    if (map[e.key]) { e.preventDefault(); setActive(map[e.key]); }
  });
  // ---------- FIGlet / ASCII Art ----------
  const FONT_NAME = 'Delta Corps Priest 1';
  let fontReady = false;

  async function loadFont() {
    if (typeof figlet === 'undefined') {
      outputEl.textContent = 'figlet.js not loaded.';
      return;
    }
    outputEl.textContent = t('loading');
    try {
      let data = window.DELTA_CORPS_FONT || null;
      if (!data) {
        const res = await fetch('assets/Delta%20Corps%20Priest%201.flf');
        data = await res.text();
      }
      figlet.parseFont(FONT_NAME, data);
      fontReady = true;
      renderAscii();
    } catch (e) {
      console.error(e);
      outputEl.textContent = t('error');
    }
  }

  function renderAscii() {
    if (!fontReady || !outputEl) return;
    const text = (inputEl && inputEl.value) || '';
    const layout = (layoutEl && layoutEl.value) || 'default';
    if (!text.trim()) { outputEl.textContent = ''; return; }
    try {
      // figlet.text can be callback-based or promise-based depending on version
      const opts = { font: FONT_NAME, horizontalLayout: layout, width: 200 };
      const maybe = figlet.text(text, opts, (err, result) => {
        if (err) {
          console.error(err);
          // fallback try sync
          try { outputEl.textContent = figlet.textSync(text, opts); }
          catch(e2) { outputEl.textContent = t('error'); }
          return;
        }
        outputEl.textContent = result || '';
      });
      // Promise-style support
      if (maybe && typeof maybe.then === 'function') {
        maybe.then(result => { outputEl.textContent = result || ''; }).catch(err => {
          console.error(err);
          try { outputEl.textContent = figlet.textSync(text, opts); } catch(e2) { outputEl.textContent = t('error'); }
        });
      }
    } catch (err) {
      console.error(err);
      try {
        outputEl.textContent = figlet.textSync(text, { font: FONT_NAME, horizontalLayout: layout });
      } catch (e2) {
        outputEl.textContent = t('error');
      }
    }
  }

  if (inputEl) inputEl.addEventListener('input', renderAscii);
  if (layoutEl) layoutEl.addEventListener('change', renderAscii);

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = outputEl ? outputEl.textContent : '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (statusEl) { statusEl.textContent = t('copied'); setTimeout(() => { if (statusEl.textContent === t('copied')) statusEl.textContent = ''; }, 1500); }
      } catch (_) {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          if (statusEl) { statusEl.textContent = t('copied'); setTimeout(() => { if (statusEl.textContent === t('copied')) statusEl.textContent = ''; }, 1500); }
        } catch (e) {
          if (statusEl) statusEl.textContent = t('copy.fail');
        }
        document.body.removeChild(ta);
      }
    });
  }
  // ---------- Thèmes Omarchy ----------
  const THEME_KEY = 'omarchy-site-theme';
  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    if (!m) return null;
    return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
  }
  function rgba(hex, a) {
    const rgb = hexToRgb(hex);
    if (!rgb) return `rgba(0,0,0,${a})`;
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})`;
  }
  function applyTheme(theme) {
    const root = document.documentElement;
    const isLight = theme.mode === 'light';
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--bg-dark', theme.bgDark);
    root.style.setProperty('--bg-darker', theme.bgDark);
    root.style.setProperty('--bg-lighter', theme.bgLighter);
    root.style.setProperty('--bg-selection', theme.selection);
    root.style.setProperty('--fg', theme.fg);
    root.style.setProperty('--fg-dark', theme.fgDark);
    root.style.setProperty('--fg-light', theme.fg);
    root.style.setProperty('--fg-bright', theme.fgBright);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--accent-soft', rgba(theme.accent, 0.14));
    root.style.setProperty('--accent-glow', rgba(theme.accent, 0.28));
    root.style.setProperty('--green', theme.green);
    root.style.setProperty('--cyan', theme.cyan);
    root.style.setProperty('--magenta', theme.magenta);
    root.style.setProperty('--border', theme.border);
    root.style.setProperty('--border-active', theme.accent);
    root.style.setProperty('--muted', theme.border);
    document.body.style.background = theme.bgDark;
    if (theme.wallpaper) { wallpaperImg.src = theme.wallpaper; wallpaperImg.alt = `Fond ${theme.name}`; }
    const overlay = document.querySelector('.wallpaper-overlay');
    if (overlay) {
      if (isLight) {
        overlay.style.background = `radial-gradient(ellipse 80% 60% at 50% 40%, ${rgba(theme.bg, 0.10)}, ${rgba(theme.bgDark, 0.35)}), linear-gradient(180deg, ${rgba(theme.bg, 0.10)} 0%, ${rgba(theme.bgDark, 0.30)} 100%)`;
        wallpaperImg.style.filter = 'saturate(0.85) brightness(0.95)';
      } else {
        overlay.style.background = `radial-gradient(ellipse 80% 60% at 50% 40%, ${rgba(theme.bgDark, 0.08)}, ${rgba(theme.bgDark, 0.35)}), linear-gradient(180deg, ${rgba(theme.bgDark, 0.08)} 0%, ${rgba(theme.bgDark, 0.28)} 100%)`;
        wallpaperImg.style.filter = 'saturate(0.9) brightness(0.88)';
      }
    }
    themeSelect.style.background = rgba(theme.bgLighter, 0.85);
    themeSelect.style.color = theme.fg;
    themeSelect.style.borderColor = theme.border;
    try { localStorage.setItem(THEME_KEY, theme.id); } catch (_) {}
  }

  async function initThemes() {
    if (!themeSelect) return;
    let themes = Array.isArray(window.OMARCHY_THEMES) ? window.OMARCHY_THEMES : [];
    if (!themes.length) {
      try { const res = await fetch('assets/themes.json'); themes = await res.json(); } catch (e) { console.warn('Impossible de charger les thèmes', e); return; }
    }
    themeSelect.innerHTML = '';
    themes.forEach(t => { const opt = document.createElement('option'); opt.value = t.id; opt.textContent = t.name; themeSelect.appendChild(opt); });
    const params = new URLSearchParams(location.search);
    const paramTheme = params.get('theme');
    const saved = (() => { try { return localStorage.getItem(THEME_KEY); } catch (_) { return null; } })();
    const defaultId = 'tokyo-night';
    const picked = paramTheme && themes.find(t => t.id === paramTheme) ? paramTheme : null;
    const initialId = picked || (themes.find(t => t.id === saved) ? saved : defaultId);
    themeSelect.value = initialId;
    const initialTheme = themes.find(t => t.id === initialId) || themes[0];
    if (initialTheme) applyTheme(initialTheme);
    themeSelect.addEventListener('change', () => { const t = themes.find(x => x.id === themeSelect.value); if (t) applyTheme(t); });
  }

  // ---------- Boot ----------
  applyI18n();
  const initial = (location.hash || '#home').replace('#', '');
  const valid = buttons.some(b => b.dataset.page === initial) ? initial : 'home';
  setActive(valid, { silent: false });
  initThemes();
  loadFont();
})();
