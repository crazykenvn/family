import React from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';

const Screens = () => {
  const { t } = useI18n();

  return (
    <div className="page stack">
      <section className="section">
        <h1>{t('Screens')}</h1>
        <p className="muted">{t('Quick links to all scaffolded screens.')}</p>
        <ul className="list">
          <li><Link to="/login">{t('Login')}</Link></li>
          <li><Link to="/register">{t('Register')}</Link></li>
          <li><Link to="/forgot-password">{t('Forgot password')}</Link></li>
          <li><Link to="/reset-password">{t('Reset password')}</Link></li>
          <li><Link to="/verify-email">{t('Email verification')}</Link></li>
          <li><Link to="/">{t('Home')}</Link></li>
          <li><Link to="/family">{t('Families')}</Link></li>
          <li><Link to="/family/create">{t('Create family')}</Link></li>
          <li><Link to="/family/placeholder">{t('Family detail')}</Link></li>
          <li><Link to="/family/placeholder/edit">{t('Edit family')}</Link></li>
          <li><Link to="/member/placeholder">{t('Member detail')}</Link></li>
          <li><Link to="/member/create">{t('Create member')}</Link></li>
          <li><Link to="/member/placeholder/edit">{t('Edit member')}</Link></li>
          <li><Link to="/permissions">{t('Permissions')}</Link></li>
          <li><Link to="/connections/family">{t('Family connections')}</Link></li>
          <li><Link to="/connections/member">{t('Member connections')}</Link></li>
          <li><Link to="/case/placeholder">{t('Case tree')}</Link></li>
          <li><Link to="/nearby">{t('Nearby families')}</Link></li>
          <li><Link to="/profile">{t('Profile')}</Link></li>
        </ul>
      </section>
    </div>
  );
};

export default Screens;
