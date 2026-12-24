import { type ComponentType, StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import Hub from './Hub.tsx';

const pages: Record<string, ComponentType> = {
  compress: lazy(() => import('./tools/Compress.tsx')),
  trim: lazy(() => import('./tools/Trim.tsx')),
  convert: lazy(() => import('./tools/Convert.tsx')),
  'to-gif': lazy(() => import('./tools/ToGif.tsx')),
  'extract-audio': lazy(() => import('./tools/ExtractAudio.tsx')),
  'screen-recorder': lazy(() => import('./tools/ScreenRecorder.tsx')),
};

const el = document.getElementById('root');
if (!el) throw new Error('Missing #root element.');
const Page = pages[el.dataset.tool ?? ''] ?? Hub;
// Replace the static SEO shell with the app.
el.textContent = '';
createRoot(el).render(
  <StrictMode>
    <Suspense fallback={<p role="status" className="p-8 text-sm text-muted-foreground">Loading…</p>}>
      <Page />
    </Suspense>
  </StrictMode>,
);
