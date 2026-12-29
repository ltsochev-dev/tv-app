import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@video/core';
import { webosPlatform } from '@video/core/platform/webos';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App platform={webosPlatform} />
  </StrictMode>,
);
