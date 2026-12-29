import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@video/core';
import { desktopPlatform } from '@video/core/platform/desktop';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App platform={desktopPlatform} />
  </StrictMode>,
);
