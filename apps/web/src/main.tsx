import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { COMPANY_NAME } from './company.ts';
import './index.css';

// index.html holds the default title; a configured company name replaces it on load.
document.title = `${COMPANY_NAME} — Сонячні панелі`;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
