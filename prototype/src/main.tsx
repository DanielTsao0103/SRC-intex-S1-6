import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './app/styles.css';
import './styles/cirro.css';
import './styles/home-v2.css';

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
