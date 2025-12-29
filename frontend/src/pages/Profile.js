import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { clearStoredAuth, getErrorMessage, getStoredAuth, storeAuth } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Profile = () => {
  const navigate = useNavigate();
  const stored = useMemo(() => getStoredAuth(), []);
  const [fullName, setFullName] = useState(stored?.user?.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState(stored?.user?.avatar_url || '');
  const username = stored?.user?.username || '';
  const email = stored?.user?.email || '';
  const emailVerifiedAt = stored?.user?.email_verified_at;
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const handleSave = () => {
    setError('');
    setMessage('');
    setLoading(true);

    const payload = {
      full_name: fullName || undefined,
      avatar_url: avatarUrl || undefined,
      password: password || undefined
    };

    api
      .put('/user/update', payload)
      .then((res) => {
        setMessage(res.data?.message || t('Profile updated.'));
        if (res.data?.user) {
          storeAuth({
            access_token: stored?.access_token,
            refresh_token: stored?.refresh_token,
            user: res.data.user
          });
        }
        setPassword('');
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  const handleVerify = () => {
    setError('');
    setMessage('');
    api
      .post('/auth/email/verify/request')
      .then((res) => setMessage(res.data?.message || t('Verification email sent.')))
      .catch((err) => setError(getErrorMessage(err)));
  };

  const handleLogout = () => {
    api
      .post('/auth/logout', { refresh_token: stored?.refresh_token || null })
      .finally(() => {
        clearStoredAuth();
        navigate('/login');
      });
  };

  const handleDelete = () => {
    if (!window.confirm(t('Delete your account? This cannot be undone.'))) return;
    api
      .delete('/user/delete')
      .then(() => {
        clearStoredAuth();
        navigate('/login');
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  return (
    <div className="page stack">
      <section className="section">
        <div className="section-header">
          <h1>{t('My profile')}</h1>
          <button type="button" className="btn btn-primary" onClick={handleSave}>{t('Save changes')}</button>
        </div>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <ul className="list">
          <li>{t('Username:')} {username || '-'}</li>
          <li>{t('Email:')} {email || '-'}</li>
          <li>{t('Email verified:')} {emailVerifiedAt ? t('Yes') : t('No')}</li>
        </ul>
        <div className="form">
          <input type="text" placeholder={t('Full name')} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <input type="text" placeholder={t('Avatar URL')} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
          <input type="password" placeholder={t('New password')} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {loading ? <p className="muted">{t('Saving...')}</p> : null}
      </section>

      <section className="section">
        <h2>{t('Security')}</h2>
        <div className="toolbar">
          <button type="button" className="btn btn-secondary" onClick={handleVerify}>{t('Send verification email')}</button>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>{t('Logout')}</button>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>{t('Delete account')}</button>
        </div>
      </section>
    </div>
  );
};

export default Profile;
