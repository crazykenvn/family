import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Family = () => {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useI18n();

  useEffect(() => {
    setLoading(true);
    api
      .get('/family')
      .then((res) => setFamilies(res.data?.families || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page stack">
      <section className="section">
        <div className="section-header">
          <h1>{t('Families')}</h1>
          <Link to="/family/create" className="btn btn-primary">{t('Create family')}</Link>
        </div>
        <p className="muted">{t('Families you own or have access to.')}</p>
      </section>

      <section className="section">
        {error ? <p className="muted">{error}</p> : null}
        {loading ? <div className="loading">{t('Loading families...')}</div> : null}
        {!loading && families.length === 0 ? <div className="empty">{t('No families available.')}</div> : null}
        <div className="grid">
          {families.map((family) => (
            <div className="card" key={family.id}>
              <h3>{family.family_name || t('Family')}</h3>
              <p className="muted">{family.address || t('No address')}</p>
              <p className="muted">{t('Permission:')} {t(family.permission || 'view')}</p>
              {family.case_id ? <p className="muted">{t('Case:')} {family.case_id}</p> : null}
              <div className="toolbar">
                <Link to={`/family/${family.id}`} className="btn btn-ghost">{t('Detail')}</Link>
                <Link to={`/family/${family.id}/edit`} className="btn btn-ghost">{t('Edit')}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Family;
