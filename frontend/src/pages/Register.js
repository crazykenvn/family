import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage, storeAuth } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirm_password');

    if (password !== confirmPassword) {
      setError(t('Passwords do not match.'));
      setLoading(false);
      return;
    }

    const payload = {
      username: formData.get('username'),
      email: formData.get('email'),
      password,
      full_name: formData.get('full_name'),
      avatar_url: formData.get('avatar_url') || undefined
    };

    api
      .post('/auth/register', payload)
      .then((res) => {
        storeAuth(res.data);
        navigate('/');
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page auth-layout">
      <section className="auth-shell">
        <div className="auth-card">
          <h1>{t('Create your account')}</h1>
          <p className="muted">{t('Join your family tree and connect with relatives.')}</p>
          {error ? <p className="muted">{error}</p> : null}
          <form className="form" onSubmit={handleSubmit}>
            <input name="username" type="text" placeholder={t('Username')} required />
            <input name="email" type="email" placeholder={t('Email')} required />
            <input name="password" type="password" placeholder={t('Password')} required />
            <input name="confirm_password" type="password" placeholder={t('Confirm password')} required />
            <input name="full_name" type="text" placeholder={t('Full name')} required />
            <input name="avatar_url" type="text" placeholder={t('Avatar URL (optional)')} />
            <button type="submit" className="btn btn-primary">{t('Create account')}</button>
          </form>
          {loading ? <p className="muted">{t('Creating account...')}</p> : null}
        </div>
        <div>
          <h2>{t('Already have an account?')}</h2>
          <p className="muted">{t('Sign in to continue your journey.')}</p>
          <div className="auth-actions">
            <Link to="/login" className="btn btn-secondary">{t('Login')}</Link>
            <Link to="/forgot-password" className="btn btn-ghost">{t('Forgot password')}</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RegisterPage;
