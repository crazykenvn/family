import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const VerifyEmail = () => {
  const location = useLocation();
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const { t } = useI18n();

  const params = new URLSearchParams(location.search);
  const token = params.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage(t('Missing token in verification link.'));
      return;
    }

    setStatus('loading');
    api
      .post('/auth/email/verify/confirm', { token })
      .then((res) => {
        setStatus('success');
        setMessage(res.data?.message || t('Email verified.'));
      })
      .catch((err) => {
        setStatus('error');
        setMessage(getErrorMessage(err));
      });
  }, [token]);

  const handleResend = () => {
    setStatus('loading');
    api
      .post('/auth/email/verify/request')
      .then((res) => {
        setStatus('success');
        setMessage(res.data?.message || t('Verification email sent.'));
      })
      .catch((err) => {
        setStatus('error');
        setMessage(getErrorMessage(err));
      });
  };

  return (
    <div className="page auth-layout">
      <section className="auth-card">
        <h1>{t('Email verification')}</h1>
        {status === 'loading' ? <p className="muted">{t('Checking verification status...')}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <div className="auth-actions">
          <button type="button" className="btn btn-secondary" onClick={handleResend}>
            {t('Resend verification email')}
          </button>
          <Link to="/login" className="btn btn-ghost">{t('Login')}</Link>
        </div>
      </section>
    </div>
  );
};

export default VerifyEmail;
