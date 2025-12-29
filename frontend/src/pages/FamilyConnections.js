import React, { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const FamilyConnections = () => {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [accepted, setAccepted] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { t } = useI18n();

  const loadAll = () => {
    api
      .get('/family-connection/incoming')
      .then((res) => setIncoming(res.data?.requests || []))
      .catch((err) => setError(getErrorMessage(err)));
    api
      .get('/family-connection/outgoing')
      .then((res) => setOutgoing(res.data?.requests || []))
      .catch((err) => setError(getErrorMessage(err)));
    api
      .get('/family-connection/accepted')
      .then((res) => setAccepted(res.data?.connections || []))
      .catch((err) => setError(getErrorMessage(err)));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAccept = (id) => {
    setError('');
    setMessage('');
    api
      .post(`/family-connection/${id}/accept`)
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
      .post(`/family-connection/${id}/reject`)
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
      .post(`/family-connection/${id}/cancel`)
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
      from_family_id: formData.get('from_family_id'),
      to_family_id: formData.get('to_family_id'),
      relationship: formData.get('relationship')
    };
    api
      .post('/family-connection/create', payload)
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
        <h1>{t('Family connections')}</h1>
        <p className="muted">{t('Manage incoming, outgoing, and accepted requests.')}</p>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
      </section>

      <section className="section">
        <h2>{t('Incoming')}</h2>
        {incoming.length === 0 ? <div className="empty">{t('No incoming requests.')}</div> : null}
        <ul className="list">
          {incoming.map((req) => (
            <li className="card" key={req.id}>
              {req.family_id_1} {'->'} {req.family_id_2} ({t(req.relationship || '')})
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
              {req.family_id_1} {'->'} {req.family_id_2} ({t(req.relationship || '')})
              <div className="toolbar">
                <button type="button" className="btn btn-ghost" onClick={() => handleCancel(req.id)}>{t('Cancel')}</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Accepted')}</h2>
        {accepted.length === 0 ? <div className="empty">{t('No accepted connections.')}</div> : null}
        <ul className="list">
          {accepted.map((conn) => (
            <li className="card" key={conn.id}>
              {(conn.family_1?.family_name || conn.family_id_1) || '-'} {'<->'} {(conn.family_2?.family_name || conn.family_id_2) || '-'} ({t(conn.relationship || '')})
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>{t('Send request')}</h2>
        <form className="form" onSubmit={handleSend}>
          <input name="from_family_id" type="text" placeholder={t('From family ID')} required />
          <input name="to_family_id" type="text" placeholder={t('To family ID')} required />
          <select name="relationship" required>
            <option value="">{t('Relationship')}</option>
            <option value="spouse">{t('spouse')}</option>
            <option value="sibling">{t('sibling')}</option>
          </select>
          <button type="submit" className="btn btn-primary">{t('Send')}</button>
        </form>
      </section>
    </div>
  );
};

export default FamilyConnections;
