import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import App from './App.jsx';
import Login from './Login.jsx';
import { LanguageProvider } from './i18n.jsx';

function Root() {
  const [loggedIn, setLoggedIn] = useState(Boolean(sessionStorage.getItem('token')));

  function logout() {
    sessionStorage.removeItem('token');
    setLoggedIn(false);
  }

  return loggedIn ? <App onLogout={logout} /> : <Login onLogin={() => setLoggedIn(true)} />;
}

createRoot(document.getElementById('root')).render(<StrictMode><LanguageProvider><BrowserRouter><Root /></BrowserRouter></LanguageProvider></StrictMode>);
