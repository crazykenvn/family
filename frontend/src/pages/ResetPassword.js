import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const params = new URLSearchParams(location.search);
  const token = params.get('token');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const newPassword = formData.get('new_password');
    const confirm = formData.get('confirm_password');

    if (!token) {
      setError(t('Missing token in reset link.'));
      setLoading(false);
      return;
    }
    if (newPassword !== confirm) {
      setError(t('Passwords do not match.'));
      setLoading(false);
      return;
    }

    api
      .post('/auth/password/reset', { token, new_password: newPassword })
      .then((res) => {
        setMessage(res.data?.message || t('Password reset success.'));
        setTimeout(() => navigate('/login'), 800);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page auth-layout">
      <section className="auth-card">
        <h1>{t('Reset password')}</h1>
        <p className="muted">{t('Choose a new password for your account.')}</p>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <form className="form" onSubmit={handleSubmit}>
          <input name="new_password" type="password" placeholder={t('New password')} required />
          <input name="confirm_password" type="password" placeholder={t('Confirm password')} required />
          <button type="submit" className="btn btn-secondary">{t('Update password')}</button>
        </form>
        {loading ? <p className="muted">{t('Updating password...')}</p> : null}
        <p className="muted">{t('Token is read from the email link.')}</p>
      </section>
    </div>
  );
};

export default ResetPassword;
