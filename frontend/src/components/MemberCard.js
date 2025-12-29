import React from 'react';
import { useI18n } from '../i18n/I18nContext';

const MemberCard = ({ member }) => {
  const data = member || {};
  const { t } = useI18n();
  return (
    <div className="card">
      <div className="card-title">{data.fullName || t('Member name')}</div>
      <div className="card-subtitle">{data.relationship || t('Relationship')}</div>
      <div className="card-meta">{data.dateOfBirth || t('DOB not set')}</div>
    </div>
  );
};

export default MemberCard;
