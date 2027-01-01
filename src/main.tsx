import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import App from '@/App';
import '@/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
import '@fontsource/instrument-serif/latin-400-italic.css';
import './folio/folio.css';

import './folio/content.css';

import './folio/story.css';
import './folio/themes.css';
import './folio/eclipse.css';

import './folio/motion.css';
import './folio/glass.css';

import './folio/scene.css';
