import { setUpInquiryForm } from './contact/form';
import { getLanguage, initLanguage, onLanguageChange, setLanguage, t, type MessageKey } from './i18n';
import { isLang } from './i18n/languages';
import { applyStatic } from './i18n/static';
import { setUpExplainer } from './page/explainer';
import { setUpThemes } from './page/theme';
import themes from './theme/generated/themes.json';

// Old links to the editor (/#editor, from before it had its own page) open that
// page in the same language (FR-P14, DESIGN §6). Pages can't redirect on the server.
if (location.hash === '#editor' && /^\/(index\.html)?$/.test(location.pathname)) {
  location.replace(`/projects/editor/${location.search}`);
}

function markCurrent() {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-lang]')) {
    link.setAttribute('aria-current', String(link.dataset['lang'] === getLanguage()));
  }
}

// The switch links work without JavaScript; with it they switch in place and
// drop ?lang= so a reload keeps the remembered choice (DESIGN §6).
document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-lang]');
  const lang = link?.dataset['lang'];
  if (!link || !isLang(lang)) return;
  event.preventDefault();
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  history.replaceState(history.state, '', url);
  setLanguage(lang);
});

/**
 * Links to the site's other page carry the current language (#79): a ?lang=
 * choice isn't remembered, so without it the next page could fall back to
 * the browser's language.
 */
function keepLanguage() {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-keep-lang]')) {
    const url = new URL(link.getAttribute('href')!, location.href);
    url.searchParams.set('lang', getLanguage());
    link.setAttribute('href', `${url.pathname}${url.search}${url.hash}`);
  }
}

onLanguageChange(() => {
  // Keys in the HTML are checked at build time (fillStaticHtml throws on unknown ones).
  applyStatic(document, (key) => t(key as MessageKey));
  markCurrent();
  keepLanguage();
});

initLanguage();

const themeSelect = document.querySelector<HTMLSelectElement>('#tema');
if (themeSelect) setUpThemes(themeSelect, themes.porDefecto);

const inquiry = document.querySelector<HTMLFormElement>('#inquiry');
if (inquiry) setUpInquiryForm(inquiry);

// The explainer and the release notes are both <details>; Escape closes them.
for (const details of document.querySelectorAll<HTMLDetailsElement>('#owo, #version')) setUpExplainer(details);

// The editor loads after the page has loaded and its first largest paint is on
// screen, when the browser is idle, so the page never waits for it (NFR-2, DESIGN
// §5.6). A frame alone isn't enough: under load, the frame can reach the screen
// after the next task (#103). Without an LCP entry within 2 s (no API, or a tab
// opened in the background), it waits one frame instead.
const editorRoot = document.getElementById('editor-root');
if (editorRoot) {
  editorRoot.querySelector<HTMLElement>('[data-i18n="editor.loading"]')?.removeAttribute('hidden');
  const load = () =>
    import('./editor').then(
      ({ mountEditor }) => mountEditor(editorRoot),
      (error: unknown) => {
        console.error(error);
        const p = document.createElement('p');
        p.textContent = t('editor.failed');
        editorRoot.replaceChildren(p);
      },
    );
  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 2000 }) : setTimeout(load, 200));
  const afterFrame = () => requestAnimationFrame(() => setTimeout(whenIdle, 0));
  const afterPaint = () => {
    if (typeof PerformanceObserver === 'undefined' || !PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')) return afterFrame();
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      clearTimeout(timer);
      afterFrame();
    };
    const observer = new PerformanceObserver(next);
    const timer = setTimeout(next, 2000);
    observer.observe({ type: 'largest-contentful-paint', buffered: true });
  };
  if (document.readyState === 'complete') afterPaint();
  else addEventListener('load', afterPaint, { once: true });
}
