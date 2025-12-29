import React, { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const NearbyFamilies = () => {
  const [provinces, setProvinces] = useState([]);
  const [communes, setCommunes] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [includeLegacy, setIncludeLegacy] = useState(false);
  const [families, setFamilies] = useState([]);
  const [myFamilies, setMyFamilies] = useState([]);
  const [fromFamilyId, setFromFamilyId] = useState('');
  const [relationship, setRelationship] = useState('spouse');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    api
      .get('/admin-units', { params: { type: 'province', status: 'active' } })
      .then((res) => setProvinces(res.data?.units || []))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    api
      .get('/family')
      .then((res) => setMyFamilies(res.data?.families || []))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!selectedProvince) {
      setCommunes([]);
      setSelectedCommune('');
      return;
    }
    api
      .get('/admin-units', { params: { type: 'commune', parent_id: selectedProvince, status: 'active' } })
      .then((res) => setCommunes(res.data?.units || []))
      .catch((err) => setError(getErrorMessage(err)));
  }, [selectedProvince]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    setHasSearched(true);
    const params = {};
    if (selectedCommune) params.commune_id = selectedCommune;
    if (!selectedCommune && selectedProvince) params.province_id = selectedProvince;
    params.include_legacy = includeLegacy;
    api
      .get('/family/nearby', { params })
      .then((res) => setFamilies(res.data?.families || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  const handleRequestConnection = (targetFamilyId) => {
    setError('');
    setMessage('');
    if (!fromFamilyId) {
      setError(t('Choose your family before sending a request.'));
      return;
    }
    api
      .post('/family-connection/create', {
        from_family_id: fromFamilyId,
        to_family_id: targetFamilyId,
        relationship
      })
      .then((res) => setMessage(res.data?.message || t('Request sent.')))
      .catch((err) => setError(getErrorMessage(err)));
  };

  return (
    <div className="page stack">
      <section className="section hero">
        <h1>{t('Nearby families')}</h1>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <form className="form" onSubmit={handleSubmit}>
          <select value={fromFamilyId} onChange={(event) => setFromFamilyId(event.target.value)}>
            <option value="">{t('Choose your family')}</option>
            {myFamilies.map((family) => (
              <option key={family.id} value={family.id}>{family.family_name || t('Family')}</option>
            ))}
          </select>
          <select value={relationship} onChange={(event) => setRelationship(event.target.value)}>
            <option value="spouse">{t('spouse')}</option>
            <option value="sibling">{t('sibling')}</option>
          </select>
          <select value={selectedProvince} onChange={(event) => setSelectedProvince(event.target.value)}>
            <option value="">{t('Choose province')}</option>
            {provinces.map((unit) => (
              <option key={unit.id} value={unit.id}>{unit.name}</option>
            ))}
          </select>
          <select value={selectedCommune} onChange={(event) => setSelectedCommune(event.target.value)}>
            <option value="">{t('Choose commune')}</option>
            {communes.map((unit) => (
              <option key={unit.id} value={unit.id}>{unit.name}</option>
            ))}
          </select>
          <label>
            <input
              type="checkbox"
              checked={includeLegacy}
              onChange={(event) => setIncludeLegacy(event.target.checked)}
            /> {t('Include legacy units')}
          </label>
          <button type="submit" className="btn btn-primary">{t('Search')}</button>
        </form>
      </section>

      <section className="section">
        <h2>{t('Results')}</h2>
        {loading ? <div className="loading">{t('Loading nearby families...')}</div> : null}
        {!loading && !hasSearched ? <div className="empty">{t('Select a location to search.')}</div> : null}
        {!loading && hasSearched && families.length === 0 ? (
          <div className="empty">{t('No families found for this location.')}</div>
        ) : null}
        <div className="grid">
          {families.map((family) => (
            <div className="card" key={family.id}>
              <h3>{family.family_name || t('Family')}</h3>
              <p className="muted">{family.address || t('No address')}</p>
              <button type="button" className="btn btn-secondary" onClick={() => handleRequestConnection(family.id)}>
                {t('Request connection')}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default NearbyFamilies;
