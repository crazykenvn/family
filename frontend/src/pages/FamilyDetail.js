import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const FamilyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [family, setFamily] = useState(null);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/family/${id}`)
      .then((res) => {
        setFamily(res.data?.family || null);
        setMembers(res.data?.members || []);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = () => {
    if (!window.confirm(t('Delete this family? This will remove members and permissions.'))) return;
    api
      .delete(`/family/${id}/delete`)
      .then(() => navigate('/family'))
      .catch((err) => setError(getErrorMessage(err)));
  };

  return (
    <div className="page stack">
      <section className="section">
        <div className="section-header">
          <h1>{t('Family detail')}</h1>
          <div className="toolbar">
            <Link to={`/family/${id}/edit`} className="btn btn-ghost">{t('Edit')}</Link>
            <Link to={`/member/create?familyId=${id}`} className="btn btn-secondary">{t('Add member')}</Link>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>{t('Delete')}</button>
          </div>
        </div>
        {error ? <p className="muted">{error}</p> : null}
        {loading ? <div className="loading">{t('Loading family...')}</div> : null}
        {family ? (
          <>
            <p className="muted">{family.family_name || t('Family')}</p>
            <p className="muted">{family.address || t('No address')}</p>
            {family.case_id ? (
              <Link to={`/case/${family.case_id}`} className="btn btn-ghost">{t('View case tree')}</Link>
            ) : (
              <p className="muted">{t('Case ID not available.')}</p>
            )}
          </>
        ) : null}
      </section>

      <section className="section">
        <h2>{t('Members')}</h2>
        {!loading && members.length === 0 ? <div className="empty">{t('No members yet.')}</div> : null}
        <ul className="list">
          {members.map((member) => (
            <li key={member.id} className="card">
              <strong>{member.full_name || member.fullName}</strong>
              <p className="muted">{t('Relationship:')} {member.relationship ? t(member.relationship) : t('n/a')}</p>
              <Link to={`/member/${member.id}`} className="btn btn-ghost">{t('View')}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Permissions')}</h2>
        <p className="muted">{t('Manage permissions for this family.')}</p>
        <Link to="/permissions" className="btn btn-ghost">{t('Manage permissions')}</Link>
      </section>
    </div>
  );
};

export default FamilyDetail;
