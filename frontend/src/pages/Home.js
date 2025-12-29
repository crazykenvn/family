import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { AUTH_EVENT, getErrorMessage, getStoredAuth } from '../api/api';
import { useI18n } from '../i18n/I18nContext';

const Home = () => {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialAuth = useMemo(() => getStoredAuth(), []);
  const [isAuthed, setIsAuthed] = useState(Boolean(initialAuth?.access_token || initialAuth?.refresh_token));
  const { t } = useI18n();

  useEffect(() => {
    const updateAuth = () => {
      const stored = getStoredAuth();
      setIsAuthed(Boolean(stored?.access_token || stored?.refresh_token));
    };

    updateAuth();
    window.addEventListener(AUTH_EVENT, updateAuth);
    window.addEventListener('storage', updateAuth);
    return () => {
      window.removeEventListener(AUTH_EVENT, updateAuth);
      window.removeEventListener('storage', updateAuth);
    };
  }, []);

  useEffect(() => {
    if (!isAuthed) {
      setFamilies([]);
      setError('');
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get('/family')
      .then((res) => setFamilies(res.data?.families || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [isAuthed]);

  return (
    <div className="page stack">
      <section className="section hero hero-landing">
        <div className="hero-content">
          <div>
            <p className="badge">{t('FamilyTreeConnect')}</p>
            <h1>{t('Connect Your Families, Grow Your Family Tree')}</h1>
            <p className="muted">{t('Build your family tree and connect with relatives from around the world.')}</p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary">{t('Get Started')}</Link>
              <a href="#how-it-works" className="btn btn-ghost">{t('Learn More')}</a>
            </div>
          </div>
          <div className="hero-card hero-summary">
            <p className="muted">{t('Families connected')}</p>
            <h2>{families.length}</h2>
            <p className="muted">{t('Share stories and keep everyone aligned.')}</p>
            <div className="hero-actions">
              <Link to="/connections/family" className="btn btn-secondary">{t('Connections')}</Link>
              <Link to="/nearby" className="btn btn-ghost">{t('Nearby')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="section-header">
          <h2>{t('How It Works')}</h2>
          <span className="muted">{t('Grow your tree in three simple steps.')}</span>
        </div>
        <div className="grid feature-grid">
          <div className="card feature-card">
            <div className="feature-icon">01</div>
            <h3>{t('Create Your Family Tree')}</h3>
            <p className="muted">{t('Add and connect your family members in minutes.')}</p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon">02</div>
            <h3>{t('Find & Invite Relatives')}</h3>
            <p className="muted">{t('Discover nearby families and send connection requests.')}</p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon">03</div>
            <h3>{t('Share & Preserve Memories')}</h3>
            <p className="muted">{t('Keep stories, photos, and relationships in one place.')}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>{t('Join Families Together')}</h2>
          <span className="muted">{t('See your family tree grow')}</span>
        </div>
        <div className="grid">
          <div className="card">
            <h3>{t('Invite loved ones')}</h3>
            <p className="muted">{t('Send secure requests to connect families and merge cases.')}</p>
            <Link to="/connections/family" className="btn btn-ghost">{t('Connections')}</Link>
          </div>
          <div className="card">
            <h3>{t('Explore nearby families')}</h3>
            <p className="muted">{t('Search by location and discover families around you.')}</p>
            <Link to="/nearby" className="btn btn-ghost">{t('Nearby')}</Link>
          </div>
        </div>
      </section>

      <section className="section cta">
        <div className="cta-content">
          <h2>{t('Start Building Your Family Tree Today!')}</h2>
          <p className="muted">{t('Join now and connect with your relatives.')}</p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">{t('Sign Up for Free')}</Link>
            <Link to="/login" className="btn btn-ghost">{t('Login')}</Link>
          </div>
        </div>
      </section>

      {isAuthed ? (
        <section className="section">
          <div className="section-header">
            <h2>{t('My families')}</h2>
            <span className="muted">{families.length} {t('total')}</span>
          </div>
          {error ? <p className="muted">{error}</p> : null}
          {loading ? <div className="loading">{t('Loading families...')}</div> : null}
          {!loading && families.length === 0 ? <div className="empty">{t('No families yet. Create your first one.')}</div> : null}
          <div className="grid">
            {families.map((family) => (
              <div className="card" key={family.id}>
                <h3>{family.family_name || family.familyName || t('Family')}</h3>
                <p className="muted">{t('Permission:')} {t(family.permission || 'view')}</p>
                {family.case_id ? <p className="muted">{t('Case:')} {family.case_id}</p> : null}
                <Link to={`/family/${family.id}`} className="btn btn-ghost">{t('View detail')}</Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default Home;
