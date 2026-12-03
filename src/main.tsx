import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { AppDataProvider } from './state/AppData';
import { createDataLayer } from './data';

const data = createDataLayer();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppDataProvider data={data}>
      <App />
    </AppDataProvider>
  </StrictMode>,
);
