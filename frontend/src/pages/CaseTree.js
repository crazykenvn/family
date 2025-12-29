import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const CaseTree = () => {
  const { caseId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!caseId) return;
    setLoading(true);
    api
      .get(`/family-case/${caseId}/tree`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [caseId]);

  return (
    <div className="page stack">
      <section className="section">
        <h1>{t('Case tree')}</h1>
        <p className="muted">{t('Case:')} {caseId}</p>
        <p className="muted">{t('Tree view and graph view for a connected case.')}</p>
        {error ? <p className="muted">{error}</p> : null}
        {loading ? <div className="loading">{t('Loading case...')}</div> : null}
        {!loading && !data ? <div className="empty">{t('No case data loaded.')}</div> : null}
      </section>

      <section className="section">
        <h2>{t('Tree data')}</h2>
        <div className="card">
          <p className="muted">{t('Families:')} {data?.families?.length || 0}</p>
          <p className="muted">{t('Members:')} {data?.members?.length || 0}</p>
          <p className="muted">{t('Family connections:')} {data?.family_connections?.length || 0}</p>
          <p className="muted">{t('Member links:')} {data?.member_links?.length || 0}</p>
        </div>
      </section>
    </div>
  );
};

export default CaseTree;
