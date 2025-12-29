import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const ForgotPassword = () => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    api
      .post('/auth/password/forgot', { email: formData.get('email') })
      .then((res) => setMessage(res.data?.message || t('Forgot password link sent.')))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page auth-layout">
      <section className="auth-card">
        <h1>{t('Forgot password')}</h1>
        <p className="muted">{t('We will send a reset link to your email.')}</p>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <form className="form" onSubmit={handleSubmit}>
          <input name="email" type="email" placeholder={t('Email')} required />
          <button type="submit" className="btn btn-secondary">{t('Send reset link')}</button>
        </form>
        {loading ? <p className="muted">{t('Sending email...')}</p> : null}
        <p>
          <Link to="/login" className="btn btn-ghost">{t('Back to login')}</Link>
        </p>
      </section>
    </div>
  );
};

export default ForgotPassword;
