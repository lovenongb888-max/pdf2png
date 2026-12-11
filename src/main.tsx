import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';
import { registerSW } from 'virtual:pwa-register';
const updateSW = registerSW({ onNeedRefresh() { window.dispatchEvent(new Event('pdf2png:update')); }, onOfflineReady() { console.info('PDF2PNG is ready offline'); } });
(window as any).pdf2pngUpdate = updateSW;
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
