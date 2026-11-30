import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import OrganizerAnalyticsDashboard from './components/OrganizerAnalyticsDashboard.jsx';

const isOrganizerRoute =
  typeof window !== 'undefined' &&
  window.location.pathname.startsWith('/organizer-analytics');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isOrganizerRoute ? <OrganizerAnalyticsDashboard /> : <App />}
  </StrictMode>
);
