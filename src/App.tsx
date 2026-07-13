import { useEffect, useState, useCallback } from 'react';
import { LayoutDashboard, Wallet, Settings, RefreshCw } from 'lucide-react';
import { HelmetProvider, Helmet } from 'react-helmet-async';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import { useDollarRate } from './hooks/useDollarRate';
import AuthPage from './pages/AuthPage';
import DashboardView from './pages/DashboardView';
import AccountsView from './pages/AccountsView';
import SettingsView from './pages/SettingsView';
import type { SavingPlace } from './types/database';
import './index.css';

type Tab = 'dashboard' | 'accounts' | 'settings';

function AppShell() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [places, setPlaces] = useState<SavingPlace[]>([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const { officialRate, loading: rateLoading, lastUpdated, refetch: refetchRate } = useDollarRate();

  const effectiveRate = profile?.use_custom_rate && profile?.custom_usd_rate
    ? profile.custom_usd_rate
    : (officialRate?.venta ?? 1);

  const fetchPlaces = useCallback(async () => {
    if (!user) return;
    setPlacesLoading(true);
    const { data } = await supabase
      .from('saving_places')
      .select('*')
      .eq('user_id', user.id)
      .order('category')
      .order('created_at');
    setPlaces((data as SavingPlace[]) ?? []);
    setPlacesLoading(false);
  }, [user]);

  useEffect(() => {
    fetchPlaces();
  }, [fetchPlaces]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const initials = (profile?.display_name ?? user.email ?? '?')
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="app-layout">
      <Helmet>
        <title>4h0rr05 | {tab === 'dashboard' ? 'Dashboard' : tab === 'accounts' ? 'Cuentas' : 'Configuración'}</title>
      </Helmet>

      {/* Topbar */}
      <header className="topbar">
        <span className="topbar-logo">4h0rr05</span>
        <div className="topbar-right">
          {/* Rate indicator */}
          {!rateLoading && officialRate && (
            <div
              onClick={refetchRate}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', padding: '0.3rem 0.6rem', background: 'rgba(63,185,80,0.08)', border: '1px solid rgba(63,185,80,0.2)', borderRadius: 8 }}
              title={`Actualizado: ${lastUpdated?.toLocaleTimeString('es-AR') ?? ''}`}
            >
              <div className="rate-dot" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>
                ${effectiveRate.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
              </span>
            </div>
          )}
          {rateLoading && <RefreshCw size={16} style={{ color: 'var(--text-muted)', animation: 'spin 0.7s linear infinite' }} />}
          <div className="topbar-avatar" onClick={() => setTab('settings')} title={user.email}>
            {initials}
          </div>
        </div>
      </header>

      {/* Nav tabs */}
      <div style={{ padding: '1rem 1.5rem 0', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <div className="nav-tabs">
          <button className={`nav-tab ${tab === 'dashboard' ? 'active' : ''}`} onClick={() => setTab('dashboard')}>
            <LayoutDashboard size={16} /> <span>Resumen</span>
          </button>
          <button className={`nav-tab ${tab === 'accounts' ? 'active' : ''}`} onClick={() => setTab('accounts')}>
            <Wallet size={16} /> <span>Cuentas</span>
          </button>
          <button className={`nav-tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
            <Settings size={16} /> <span>Configuración</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="main-content">
        {tab === 'dashboard' && (
          <>
            {/* Dollar rate banner */}
            <div className="rate-banner">
              <div className="rate-banner-left">
                <div className="rate-dot" />
                <span className="rate-label">Dólar Oficial BNA</span>
                {officialRate ? (
                  <span className="rate-value">
                    Compra ${officialRate.compra.toLocaleString('es-AR')} · Venta ${officialRate.venta.toLocaleString('es-AR')}
                  </span>
                ) : rateLoading ? (
                  <span className="rate-value">Cargando...</span>
                ) : (
                  <span className="rate-value" style={{ color: 'var(--text-muted)' }}>No disponible</span>
                )}
              </div>
              {lastUpdated && (
                <span className="rate-time">
                  {lastUpdated.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>

            {placesLoading ? (
              <div className="spinner" />
            ) : (
              <DashboardView places={places} usdRate={effectiveRate} />
            )}
          </>
        )}

        {tab === 'accounts' && (
          placesLoading ? (
            <div className="spinner" />
          ) : (
            <AccountsView places={places} onRefresh={fetchPlaces} usdRate={effectiveRate} />
          )
        )}

        {tab === 'settings' && (
          <SettingsView profile={profile} onProfileUpdate={refreshProfile} />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <AppShell />
    </HelmetProvider>
  );
}
