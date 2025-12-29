import React, { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const MemberConnections = () => {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [caseId, setCaseId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { t } = useI18n();

  const loadAll = () => {
    api
      .get('/member-link/incoming')
      .then((res) => setIncoming(res.data?.requests || []))
      .catch((err) => setError(getErrorMessage(err)));
    api
      .get('/member-link/outgoing')
      .then((res) => setOutgoing(res.data?.requests || []))
      .catch((err) => setError(getErrorMessage(err)));
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!caseId) {
      setAccepted([]);
      return;
    }
    api
      .get(`/member-link/accepted/by-case/${caseId}`)
      .then((res) => setAccepted(res.data?.links || []))
      .catch((err) => setError(getErrorMessage(err)));
  }, [caseId]);

  const handleAccept = (id) => {
    setError('');
    setMessage('');
    api
      .post(`/member-link/${id}/accept`)
      .then((res) => {
        setMessage(res.data?.message || t('Accepted.'));
        loadAll();
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  const handleReject = (id) => {
    setError('');
    setMessage('');
    api
      .post(`/member-link/${id}/reject`)
      .then((res) => {
        setMessage(res.data?.message || t('Rejected.'));
        loadAll();
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  const handleCancel = (id) => {
    setError('');
    setMessage('');
    api
      .post(`/member-link/${id}/cancel`)
      .then((res) => {
        setMessage(res.data?.message || t('Cancelled.'));
        loadAll();
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  const handleSend = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const formData = new FormData(event.currentTarget);
    const payload = {
      from_member_id: formData.get('from_member_id'),
      to_member_id: formData.get('to_member_id'),
      relationship: formData.get('relationship'),
      parent_member_id: formData.get('parent_member_id') || undefined,
      child_member_id: formData.get('child_member_id') || undefined
    };
    api
      .post('/member-link/create', payload)
      .then((res) => {
        setMessage(res.data?.message || t('Request sent.'));
        event.currentTarget.reset();
        loadAll();
      })
      .catch((err) => setError(getErrorMessage(err)));
  };

  return (
    <div className="page stack">
      <section className="section">
        <h1>{t('Member connections')}</h1>
        <p className="muted">{t('Connect members across families with requests.')}</p>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
      </section>

      <section className="section">
        <h2>{t('Incoming')}</h2>
        {incoming.length === 0 ? <div className="empty">{t('No incoming requests.')}</div> : null}
        <ul className="list">
          {incoming.map((req) => (
            <li className="card" key={req.id}>
              {req.member_id_1} {'->'} {req.member_id_2} ({t(req.relationship || '')})
              <div className="toolbar">
                <button type="button" className="btn btn-secondary" onClick={() => handleAccept(req.id)}>{t('Accept')}</button>
                <button type="button" className="btn btn-danger" onClick={() => handleReject(req.id)}>{t('Reject')}</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Outgoing')}</h2>
        {outgoing.length === 0 ? <div className="empty">{t('No outgoing requests.')}</div> : null}
        <ul className="list">
          {outgoing.map((req) => (
            <li className="card" key={req.id}>
              {req.member_id_1} {'->'} {req.member_id_2} ({t(req.relationship || '')})
              <div className="toolbar">
                <button type="button" className="btn btn-ghost" onClick={() => handleCancel(req.id)}>{t('Cancel')}</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Accepted')}</h2>
        <div className="form form-inline">
          <input
            type="text"
            placeholder={t('Case ID to load accepted links')}
            value={caseId}
            onChange={(event) => setCaseId(event.target.value)}
          />
        </div>
        {!caseId ? <div className="empty">{t('Enter a case ID to load accepted links.')}</div> : null}
        {caseId && accepted.length === 0 ? <div className="empty">{t('No accepted links for this case.')}</div> : null}
        <ul className="list">
          {accepted.map((link) => (
            <li className="card" key={link.id}>
              {link.member_id_1} {'<->'} {link.member_id_2} ({t(link.relationship || '')})
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Send request')}</h2>
        <form className="form" onSubmit={handleSend}>
          <input name="from_member_id" type="text" placeholder={t('From member ID')} required />
          <input name="to_member_id" type="text" placeholder={t('To member ID')} required />
          <select name="relationship" required>
            <option value="">{t('Relationship')}</option>
            <option value="spouse">{t('spouse')}</option>
            <option value="sibling">{t('sibling')}</option>
            <option value="parent_child">{t('parent_child')}</option>
          </select>
          <input name="parent_member_id" type="text" placeholder={t('Parent member ID (if needed)')} />
          <input name="child_member_id" type="text" placeholder={t('Child member ID (if needed)')} />
          <button type="submit" className="btn btn-primary">{t('Send')}</button>
        </form>
      </section>
    </div>
  );
};

export default MemberConnections;
