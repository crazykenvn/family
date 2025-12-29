import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const CreateFamily = () => {
  const navigate = useNavigate();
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

    const formData = new FormData(event.currentTarget);
    const payload = {
      family_name: formData.get('family_name'),
      address: formData.get('address') || null,
      province_id: selectedProvince || null,
      commune_id: selectedCommune || null,
      is_public: formData.get('is_public') === 'on'
    };

    api
      .post('/family/create', payload)
      .then((res) => {
        setMessage(res.data?.message || t('Family created.'));
        const familyId = res.data?.family?.id;
        if (familyId) {
          navigate(`/family/${familyId}`);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page stack">
      <section className="section">
        <h1>{t('Create family')}</h1>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <form className="form" onSubmit={handleSubmit}>
          <input name="family_name" type="text" placeholder={t('Family name')} required />
          <input name="address" type="text" placeholder={t('Address')} />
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
            <input name="is_public" type="checkbox" /> {t('Public family')}
          </label>
          <button type="submit" className="btn btn-primary">{t('Create')}</button>
        </form>
        {loading ? <p className="muted">{t('Creating family...')}</p> : null}
      </section>
    </div>
  );
};

export default CreateFamily;
