import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const MemberForm = ({ mode = 'create' }) => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const familyIdFromQuery = params.get('familyId');

  const [formState, setFormState] = useState({
    full_name: '',
    date_of_birth: '',
    date_of_death: '',
    gender: '',
    occupation: '',
    address: '',
    relationship: '',
    parent_id: '',
    order_of_birth: ''
  });
  const [familyId, setFamilyId] = useState(familyIdFromQuery || '');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (mode !== 'edit' || !id) return;
    api
      .get(`/member/${id}`)
      .then((res) => {
        const data = res.data?.member;
        if (!data) return;
        setFormState({
          full_name: data.full_name || '',
          date_of_birth: data.date_of_birth || '',
          date_of_death: data.date_of_death || '',
          gender: data.gender || '',
          occupation: data.occupation || '',
          address: data.address || '',
          relationship: data.relationship || '',
          parent_id: data.parent_id || '',
          order_of_birth: data.order_of_birth || ''
        });
        setFamilyId(data.family_id || familyIdFromQuery || '');
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [mode, id, familyIdFromQuery]);

  useEffect(() => {
    if (familyIdFromQuery && mode === 'create') {
      setFamilyId(familyIdFromQuery);
    }
  }, [familyIdFromQuery, mode]);

  const title = mode === 'edit' ? t('Edit member') : t('Create member');
  const buttonLabel = mode === 'edit' ? t('Save changes') : t('Create member');

  const handleChange = (field) => (event) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    if (mode === 'create' && !familyId) {
      setError(t('Family ID is required.'));
      setLoading(false);
      return;
    }

    const payload = {
      family_id: familyId,
      full_name: formState.full_name,
      date_of_birth: formState.date_of_birth || null,
      date_of_death: formState.date_of_death || null,
      gender: formState.gender || null,
      occupation: formState.occupation || null,
      address: formState.address || null,
      relationship: formState.relationship || null,
      parent_id: formState.parent_id || null,
      order_of_birth: formState.order_of_birth || null
    };

    const request =
      mode === 'edit'
        ? api.put(`/member/${id}/update`, payload)
        : api.post('/member/create', payload);

    request
      .then((res) => {
        setMessage(res.data?.message || t('Saved.'));
        const memberId = res.data?.member?.id || id;
        if (memberId) navigate(`/member/${memberId}`);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page stack">
      <section className="section">
        <h1>{title}</h1>
        {error ? <p className="muted">{error}</p> : null}
        {message ? <p className="muted">{message}</p> : null}
        <form className="form" onSubmit={handleSubmit}>
          {mode === 'create' && !familyIdFromQuery ? (
            <input
              type="text"
              placeholder={t('Family ID')}
              value={familyId}
              onChange={(event) => setFamilyId(event.target.value)}
              required
            />
          ) : null}
          {mode === 'create' && familyIdFromQuery ? (
            <p className="muted">{t('Family ID:')} {familyIdFromQuery}</p>
          ) : null}
          <input type="text" placeholder={t('Full name')} value={formState.full_name} onChange={handleChange('full_name')} required />
          <input type="date" placeholder={t('Date of birth')} value={formState.date_of_birth} onChange={handleChange('date_of_birth')} />
          <input type="date" placeholder={t('Date of death')} value={formState.date_of_death} onChange={handleChange('date_of_death')} />
          <select value={formState.gender} onChange={handleChange('gender')}>
            <option value="">{t('Gender')}</option>
            <option value="male">{t('male')}</option>
            <option value="female">{t('female')}</option>
          </select>
          <input type="text" placeholder={t('Occupation')} value={formState.occupation} onChange={handleChange('occupation')} />
          <input type="text" placeholder={t('Address')} value={formState.address} onChange={handleChange('address')} />
          <select value={formState.relationship} onChange={handleChange('relationship')}>
            <option value="">{t('Relationship')}</option>
            <option value="parent">{t('parent')}</option>
            <option value="spouse">{t('spouse')}</option>
            <option value="child">{t('child')}</option>
            <option value="sibling">{t('sibling')}</option>
          </select>
          <input type="text" placeholder={t('Parent member ID')} value={formState.parent_id} onChange={handleChange('parent_id')} />
          <input type="number" placeholder={t('Order of birth')} value={formState.order_of_birth} onChange={handleChange('order_of_birth')} />
          <button type="submit" className="btn btn-primary">{buttonLabel}</button>
        </form>
        {loading ? <p className="muted">{t('Saving...')}</p> : null}
      </section>
    </div>
  );
};

export default MemberForm;
