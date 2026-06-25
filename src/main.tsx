import React from 'react';
import ReactDOM from 'react-dom/client';
import { defineCustomElements } from '@trimble-oss/moduswebcomponents/loader';

// Modus global styling. Must be imported once at the app root.
import '@trimble-oss/moduswebcomponents/modus-wc-styles.css';
import './index.css';

import App from './App';

// Register the Modus custom elements with the browser before first render.
defineCustomElements();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
