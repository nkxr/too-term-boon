import { render } from 'preact';
import { resolveSiteAdapter } from '../adapters';
import { OverlayApp } from './OverlayApp';
import { OVERLAY_CSS } from './overlayStyles';
import { loadBundledFonts } from '../shared/fontLoader';

function mountTermBoonOverlay(): void {
  const adapter = resolveSiteAdapter();
  if (!adapter) return;

  if (document.getElementById('termboon-overlay-host')) {
    return;
  }

  loadBundledFonts();

  const host = document.createElement('div');
  host.id = 'termboon-overlay-host';
  host.style.position = 'fixed';
  host.style.inset = '0';
  host.style.zIndex = '2147483646';
  host.style.pointerEvents = 'none';

  const shadow = host.attachShadow({ mode: 'open' });

  const styleEl = document.createElement('style');
  styleEl.textContent = OVERLAY_CSS;
  shadow.appendChild(styleEl);

  const appContainer = document.createElement('div');
  shadow.appendChild(appContainer);

  (document.body || document.documentElement).appendChild(host);
  render(<OverlayApp adapter={adapter} />, appContainer);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountTermBoonOverlay, { once: true });
} else {
  mountTermBoonOverlay();
}
