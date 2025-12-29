import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Member = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/member/${id}`)
      .then((res) => setMember(res.data?.member || null))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = () => {
    if (!window.confirm(t('Delete this member?'))) return;
    api
      .delete(`/member/${id}/delete`)
      .then(() => {
        if (member?.family_id) {
          navigate(`/family/${member.family_id}`);
        } else {
          navigate('/family');
        }
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  return (
    <div className="page stack">
      <section className="section">
        <div className="section-header">
          <h1>{t('Member detail')}</h1>
          <div className="toolbar">
            <Link to={`/member/${id}/edit`} className="btn btn-ghost">{t('Edit')}</Link>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>{t('Delete')}</button>
          </div>
        </div>
        {error ? <p className="muted">{error}</p> : null}
        {loading ? <div className="loading">{t('Loading member...')}</div> : null}
        {!loading && !member ? <div className="empty">{t('Member not found.')}</div> : null}
        <p className="muted">{t('Basic profile information and relationships.')}</p>
      </section>

      <section className="section">
        <h2>{t('Profile')}</h2>
        <ul className="list">
          <li>{t('Full name:')} {member?.full_name || '-'}</li>
          <li>{t('Gender:')} {member?.gender ? t(member.gender) : '-'}</li>
          <li>{t('Date of birth:')} {member?.date_of_birth || '-'}</li>
          <li>{t('Relationship:')} {member?.relationship ? t(member.relationship) : '-'}</li>
        </ul>
      </section>

      <section className="section">
        <h2>{t('Relationships')}</h2>
        <ul className="list">
          <li>{t('Parent ID:')} {member?.parent_id || '-'}</li>
          <li>{t('Family ID:')} {member?.family_id || '-'}</li>
        </ul>
      </section>
    </div>
  );
};

export default Member;
