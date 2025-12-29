import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import api, { getErrorMessage, storeAuth } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const handleLogin = (payload) => {
    setError('');
    setLoading(true);
    api
      .post('/auth/login', payload)
      .then((res) => {
        storeAuth(res.data);
        navigate(redirectTo);
      })
      .catch((err) => {
        setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="page auth-layout">
      <section className="auth-shell">
        <div>
          <h1>{t('Welcome back')}</h1>
          <p className="muted">{t('Sign in to continue building your family tree.')}</p>
          <div className="auth-actions">
            <Link to="/register" className="btn btn-secondary">{t('Create account')}</Link>
            <Link to="/forgot-password" className="btn btn-ghost">{t('Forgot password')}</Link>
          </div>
        </div>
        <div className="auth-card">
          <h2>{t('Login')}</h2>
          {error ? <p className="muted">{error}</p> : null}
          <LoginForm onSubmit={handleLogin} />
          {loading ? <p className="muted">{t('Signing in...')}</p> : null}
        </div>
      </section>
    </div>
  );
};

export default Login;
