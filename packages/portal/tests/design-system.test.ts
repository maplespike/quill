import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const layout = read('src/layouts/BaseLayout.astro');
const landing = read('src/components/LandingBody.astro');
const header = read('src/components/SiteHeader.astro');
const css = read('src/styles/editorial.css');
const script = read('public/script.js');
const agents = read('src/pages/agents.astro');
const workspace = read('src/pages/workspace.astro');
const claims = read('src/pages/claims.astro');
const verify = read('src/pages/verify.astro');
const signup = read('src/components/SignupForm.tsx');
const browserconfig = read('public/browserconfig.xml');
const ogSvg = read('public/og-image.svg');
const ogGenerator = read('scripts/gen-og-image.mjs');

describe('Public Record design contracts', () => {
  test('every route gets the same local-font theme and one main landmark', () => {
    expect(layout).toContain('data-theme="ink-and-paper" class="theme-ink-and-paper"');
    expect(layout).not.toContain('fonts.googleapis.com');
    expect(layout.match(/<main\b/g)).toHaveLength(1);
    expect(layout).toContain('id="main-content" tabindex="-1"');
    expect(layout).toContain('<SiteHeader ');
    expect(header).toContain('id="nav-auth-container"');
  });

  test('every routed page renders the shared layout, so every page has the toggle', () => {
    const walk = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? walk(path) : path.endsWith('.astro') ? [path] : [];
    });
    // The French catch-all re-renders its English sibling, so it inherits that
    // page's layout. api-reference.astro is the documented standalone Scalar
    // page: no site chrome, and therefore no toggle to carry.
    const inherit = new Set(['src/pages/fr/[...page].astro', 'src/pages/api-reference.astro']);
    for (const path of walk(join(process.cwd(), 'src/pages'))) {
      const rel = path.slice(process.cwd().length + 1);
      if (inherit.has(rel)) continue;
      const source = readFileSync(path, 'utf8');
      expect(source, `${rel} does not use BaseLayout, so it has no theme toggle`).toContain('BaseLayout');
    }
  });

  test('theme toggle switches the dark class and never renames the theme', () => {
    expect(layout).toContain('data-theme="ink-and-paper"');
    expect(script).toContain("classList.toggle('dark'");
    // data-theme must stay "ink-and-paper"; writing light/dark into it made
    // the design check flaky and produced a half-dark page.
    expect(script).not.toMatch(/setAttribute\(\s*['"]data-theme['"]/);
    expect(script).toContain('aria-pressed');
    expect(header).toContain('aria-pressed="false"');
  });

  test('header supports keyboard dismissal and idempotent SPA binding', () => {
    expect(header).toContain('href="#main-content"');
    expect(header).toContain('aria-controls="mobile-nav"');
    expect(header).toContain('toggle.dataset.menuBound');
    expect(header).toContain("event.key === 'Escape'");
    expect(header).toContain("document.addEventListener('astro:page-load', setupNavigation)");
    expect(header).toContain('no-js-navigation');
    expect(css).not.toMatch(/header-scrolled[\s\S]*opacity:\s*0/);
  });

  test('landing search and source directory use the existing query interface', () => {
    expect(landing).toContain('action={url(\'/explorer\')} method="GET"');
    expect(landing).toContain('name="query"');
    expect(landing).toContain('?query=${encodeURIComponent(category.query)}');
    expect(landing).not.toContain('?category=');
    expect(landing).toContain('https://mcp.maplespike.ca/sse');
    expect(landing).toContain('https://api.maplespike.ca/v1/gov/search');
    expect(landing).toContain('data-error-label');
    expect(landing).toContain('role="status" aria-live="polite"');
  });

  test('content visibility does not depend on animation or JavaScript', () => {
    expect(css).toMatch(/\.theme-ink-and-paper \.reveal-on-scroll,[\s\S]*?opacity:\s*1/);
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('.docs-content [data-slot="card-content"] { overflow-x: auto; }');
    expect(css).not.toMatch(/(?:html|body)\s*\{[^}]*overflow-x:\s*hidden/);
  });

  test('Astro pages pass React styling through className', () => {
    const walk = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? walk(path) : path.endsWith('.astro') ? [path] : [];
    });
    for (const path of walk(join(process.cwd(), 'src/pages'))) {
      const source = readFileSync(path, 'utf8');
      expect(source, `${path} passes class instead of className to a component`).not.toMatch(/<[A-Z][A-Za-z]*\b[^<>]*?\bclass=/);
    }
  });

  test('hero is the deterministic provenance chain diagram, EN and FR', () => {
    expect(landing).toContain('quill-provenance-chain-en.svg');
    expect(landing).toContain('quill-provenance-chain-fr.svg');
    expect(landing).toContain('Provenance chain from publisher record');
    expect(landing).toContain('Chaîne de provenance');
    expect(landing).toContain('Diagram · not a map or dataset');
    expect(landing).toContain('№ 002');
    expect(landing).not.toContain('AI-generated illustration');
    for (const lang of ['en', 'fr']) {
      const svg = read(`public/assets/quill-provenance-chain-${lang}.svg`);
      for (const field of ['publisher', 'record', 'source_url', 'retrieved_at', 'data_hash', 'licence', 'delivery']) {
        expect(svg).toContain(field);
      }
      expect(svg).toContain('207');
      expect(svg).toContain('186');
    }
  });

  test('imagery markers stay editorial, not emoji or stale social art', () => {
    const emojiMarkers = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{2712}\u{2714}-\u{27BF}]/u;
    for (const source of [agents, workspace, claims, verify, signup]) {
      expect(source).not.toMatch(emojiMarkers);
    }
    expect(browserconfig).toContain('/icon-512.png');
    expect(browserconfig).not.toContain('maplespike_logo_v2_00002_');
    expect(ogGenerator).toContain('${name}.svg');
    expect(ogSvg).toContain('#f4f2ec');
    expect(ogSvg).toContain('quill.maplespike.ca');
    expect(ogSvg).not.toContain('Inter');
    expect(ogSvg).not.toContain('144');
    expect(ogSvg).not.toContain('maplespike.lan');
  });
});
