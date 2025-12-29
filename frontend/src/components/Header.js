import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { AUTH_EVENT, clearStoredAuth, getStoredAuth } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Header = () => {
  const navigate = useNavigate();
  const initialAuth = useMemo(() => getStoredAuth(), []);
  const [isAuthed, setIsAuthed] = useState(Boolean(initialAuth?.access_token || initialAuth?.refresh_token));
  const { language, setLanguage, t } = useI18n();

  useEffect(() => {
    const updateAuth = () => {
      const stored = getStoredAuth();
      setIsAuthed(Boolean(stored?.access_token || stored?.refresh_token));
    };

    updateAuth();
    window.addEventListener(AUTH_EVENT, updateAuth);
    window.addEventListener('storage', updateAuth);
    return () => {
      window.removeEventListener(AUTH_EVENT, updateAuth);
      window.removeEventListener('storage', updateAuth);
    };
  }, []);

  const handleLogout = () => {
    const stored = getStoredAuth();
    api
      .post('/auth/logout', { refresh_token: stored?.refresh_token || null })
      .finally(() => {
        clearStoredAuth();
        navigate('/login');
      });
  };

  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <span className="brand-text">FamilyTreeConnect</span>
      </div>
      <nav className="nav">
        {isAuthed ? (
          <>
            <Link to="/">{t('Home')}</Link>
            <Link to="/family">{t('Families')}</Link>
            <Link to="/nearby">{t('Nearby')}</Link>
            <Link to="/connections/family">{t('Connections')}</Link>
            <Link to="/case/placeholder">{t('Case')}</Link>
            <Link to="/profile">{t('Profile')}</Link>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>{t('Logout')}</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">{t('Login')}</Link>
            <Link to="/register" className="btn btn-secondary">{t('Sign Up')}</Link>
          </>
        )}
        <Link to="/screens">{t('Screens')}</Link>
        <select
          className="language-select"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          aria-label="Language"
        >
          <option value="vi">VI</option>
          <option value="en">EN</option>
        </select>
      </nav>
    </header>
  );
};

export default Header;
