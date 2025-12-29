import React from 'react';
import { useI18n } from '../i18n/I18nContext';

const FamilyTree = () => {
  const { t } = useI18n();
  return (
    <section className="panel">
      <h2>{t('Family Tree')}</h2>
      <p>{t('Visual tree placeholder. Replace with real tree rendering.')}</p>
    </section>
  );
};

export default FamilyTree;
