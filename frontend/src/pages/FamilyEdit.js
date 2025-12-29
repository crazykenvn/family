import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const FamilyEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [familyName, setFamilyName] = useState('');
  const [address, setAddress] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [communes, setCommunes] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCommune, setSelectedCommune] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    api
      .get('/admin-units', { params: { type: 'province', status: 'active' } })
      .then((res) => setProvinces(res.data?.units || []))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/family/${id}`)
      .then((res) => {
        const data = res.data?.family;
        if (!data) return;
        setFamilyName(data.family_name || '');
        setAddress(data.address || '');
        setIsPublic(Boolean(data.is_public));
        setSelectedProvince(data.province_id || '');
        setSelectedCommune(data.commune_id || '');
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  useEffect(() => {
    if (!selectedProvince) {
      setCommunes([]);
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

    const payload = {
      family_name: familyName,
      address,
      province_id: selectedProvince || null,
      commune_id: selectedCommune || null,
      is_public: isPublic
    };

    api
      .put(`/family/${id}/update`, payload)
      .then((res) => {
        setMessage(res.data?.message || t('Family updated.'));
        navigate(`/family/${id}`);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page stack">
      <section className="section">
        <h1>{t('Edit family')}</h1>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <form className="form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder={t('Family name')}
            value={familyName}
            onChange={(event) => setFamilyName(event.target.value)}
            required
          />
          <input
            type="text"
            placeholder={t('Address')}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
          <select value={selectedProvince} onChange={(event) => setSelectedProvince(event.target.value)}>
            <option value="">{t('Choose province')}</option>
            {provinces.map((unit) => (
              <option key={unit.id} value={unit.id}>{unit.name}</option>
            ))}
          </select>
          <select
            value={selectedCommune}
            onChange={(event) => setSelectedCommune(event.target.value)}
            disabled={!selectedProvince}
          >
            <option value="">{t('Choose commune')}</option>
            {communes.map((unit) => (
              <option key={unit.id} value={unit.id}>{unit.name}</option>
            ))}
          </select>
          <label>
            <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} /> {t('Public family')}
          </label>
          <button type="submit" className="btn btn-primary">{t('Save changes')}</button>
        </form>
        {loading ? <p className="muted">{t('Saving changes...')}</p> : null}
      </section>
    </div>
  );
};

export default FamilyEdit;
