import React from 'react';
import { useI18n } from '../i18n/I18nContext';

const LoginForm = ({ onSubmit }) => {
  const { t } = useI18n();
  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit?.({
      email: formData.get('email'),
      password: formData.get('password')
    });
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        {t('Email')}
        <input name="email" type="email" placeholder="you@example.com" required />
      </label>
      <label>
        {t('Password')}
        <input name="password" type="password" placeholder={t('Enter your password')} required />
      </label>
      <button type="submit" className="btn btn-secondary">{t('Sign in')}</button>
    </form>
  );
};

export default LoginForm;
