import React, { useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage, getStoredAuth } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Permissions = () => {
  const stored = useMemo(() => getStoredAuth(), []);
  const userId = stored?.user?.id || '';
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    api
      .get(`/permission/${userId}`)
      .then((res) => setPermissions(res.data?.permissions || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const formData = new FormData(event.currentTarget);
    const payload = {
      user_id: formData.get('user_id'),
      family_id: formData.get('family_id'),
      permission: formData.get('permission')
    };
    api
      .post('/permission/grant', payload)
      .then((res) => {
        setMessage(res.data?.message || t('Permission granted.'));
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  return (
    <div className="page stack">
      <section className="section">
        <h1>{t('Permissions')}</h1>
        <p className="muted">{t('Grant view/edit/admin access to other users.')}</p>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
      </section>

      <section className="section">
        <h2>{t('Current permissions')}</h2>
        {loading ? <div className="loading">{t('Loading permissions...')}</div> : null}
        {!loading && permissions.length === 0 ? <div className="empty">{t('No permissions found.')}</div> : null}
        <ul className="list">
          {permissions.map((perm) => (
            <li className="card" key={perm.id}>
              {perm.user_id} - {t(perm.permission || '')}
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Grant permission')}</h2>
        <form className="form" onSubmit={handleSubmit}>
          <input name="user_id" type="text" placeholder={t('User ID')} required />
          <input name="family_id" type="text" placeholder={t('Family ID')} required />
          <select name="permission" required>
            <option value="">{t('Permission')}</option>
            <option value="view">{t('view')}</option>
            <option value="edit">{t('edit')}</option>
            <option value="admin">{t('admin')}</option>
          </select>
          <button type="submit" className="btn btn-secondary">{t('Grant')}</button>
        </form>
      </section>
    </div>
  );
};

export default Permissions;
