import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/Global-Styles.css';
import App from './App.tsx';
import { Toaster } from 'sonner';
import { Providers } from './providers.tsx';

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Providers>
      <Toaster position="top-right" richColors />
      <App />
    </Providers>
  </BrowserRouter>,
);
