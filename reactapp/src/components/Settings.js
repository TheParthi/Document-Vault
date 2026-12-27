import React, { useState } from 'react';
import { useTranslation } from '../utils/translations';
import { useTheme } from '../context/ThemeContext';
import AccountSettings from '../demo/AccountSettings';

const Choice = ({ on, onClick, icon, children }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`btn ${on ? 'btn-professional-primary' : 'btn-professional-secondary'}`}>
    <i className={`fas ${on ? 'fa-check' : icon} me-2`} aria-hidden="true"></i>
    {children}
  </button>
);

function Settings() {
  const { t, language } = useTranslation();
  const { theme, setTheme } = useTheme();

  const changeLanguage = (next) => {
    localStorage.setItem('language', next);
    window.location.reload();
  };

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '720px', marginLeft: 0 }}>
      <h1 className="h2 fw-bold mb-4">{t('Settings')}</h1>
      <section className="professional-card p-4 mb-4">
        <h2 className="h5 fw-bold mb-3">{t('Display Theme')}</h2>
        <div className="d-flex flex-wrap gap-2">
          <Choice on={theme === 'dark'} onClick={() => setTheme('dark')} icon="fa-moon">{t('Dark Mode')}</Choice>
          <Choice on={theme === 'light'} onClick={() => setTheme('light')} icon="fa-sun">{t('Light Mode')}</Choice>
        </div>
      </section>
      <section className="professional-card p-4">
        <h2 className="h5 fw-bold mb-3">{t('Interface Language')}</h2>
        <div className="d-flex flex-wrap gap-2">
          <Choice on={language === 'en'} onClick={() => changeLanguage('en')} icon="fa-language">{t('English')}</Choice>
          <Choice on={language === 'ta'} onClick={() => changeLanguage('ta')} icon="fa-language">{t('Tamil')}</Choice>
        </div>
      </section>
      {process.env.REACT_APP_DEMO === 'true' && <AccountSettings />}
    </div>
  );
}

export default Settings;
