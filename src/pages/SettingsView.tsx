import { useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useDollarRate } from '../hooks/useDollarRate';
import { formatCurrency } from '../utils/categories';
import type { Profile } from '../types/database';

interface Props {
  profile: Profile | null;
  onProfileUpdate: () => void;
}

export default function SettingsView({ profile, onProfileUpdate }: Props) {
  const { user, signOut } = useAuth();
  const { officialRate, loading: rateLoading, lastUpdated, refetch } = useDollarRate();
  const [useCustomRate, setUseCustomRate] = useState(profile?.use_custom_rate ?? false);
  const [customRate, setCustomRate] = useState(String(profile?.custom_usd_rate ?? ''));
  const [defaultCurrency, setDefaultCurrency] = useState<'ARS' | 'USD'>(profile?.default_currency ?? 'ARS');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    await supabase.from('profiles').update({
      default_currency: defaultCurrency,
      use_custom_rate: useCustomRate,
      custom_usd_rate: useCustomRate ? parseFloat(customRate) || null : null,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id);
    setSaving(false);
    setSaved(true);
    onProfileUpdate();
    setTimeout(() => setSaved(false), 2000);
  };

  const activeRate = useCustomRate && customRate ? parseFloat(customRate) : (officialRate?.venta ?? 0);

  return (
    <div>
      {/* Dollar rate section */}
      <div className="settings-section">
        <div className="settings-section-title">Tipo de Cambio USD/ARS</div>

        <div className="settings-row">
          <div>
            <div className="settings-row-label">Dólar Oficial BNA</div>
            <div className="settings-row-sub">
              {rateLoading ? 'Cargando...' : officialRate
                ? `Compra: ${formatCurrency(officialRate.compra, 'ARS')} / Venta: ${formatCurrency(officialRate.venta, 'ARS')}`
                : 'No disponible'}
            </div>
          </div>
          <button className="btn-icon" onClick={refetch} title="Actualizar cotización" disabled={rateLoading}>
            <RefreshCw size={16} style={{ animation: rateLoading ? 'spin 0.7s linear infinite' : 'none' }} />
          </button>
        </div>

        {lastUpdated && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Última actualización: {lastUpdated.toLocaleTimeString('es-AR')}
          </div>
        )}

        <div className="settings-row" style={{ marginTop: '0.5rem' }}>
          <div>
            <div className="settings-row-label">Usar tipo de cambio manual</div>
            <div className="settings-row-sub">Si está activado, usa el valor que ingreses vos</div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={useCustomRate}
              onChange={e => setUseCustomRate(e.target.checked)}
              style={{ width: 18, height: 18, accentColor: 'var(--accent)', cursor: 'pointer' }}
            />
          </label>
        </div>

        {useCustomRate && (
          <div className="form-group" style={{ marginTop: '0.75rem', marginBottom: 0 }}>
            <label className="form-label">Tipo de cambio manual (ARS por 1 USD)</label>
            <input
              className="form-input"
              type="number"
              placeholder={String(officialRate?.venta ?? 1000)}
              value={customRate}
              onChange={e => setCustomRate(e.target.value)}
              style={{ fontFamily: 'var(--font-mono)' }}
            />
          </div>
        )}

        <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(63,185,80,0.06)', borderRadius: '10px', border: '1px solid rgba(63,185,80,0.15)' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Tipo de cambio activo: {' '}
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontWeight: 700 }}>
              {activeRate > 0 ? formatCurrency(activeRate, 'ARS') + ' por USD' : 'No configurado'}
            </span>
          </span>
        </div>
      </div>

      {/* Preferences */}
      <div className="settings-section">
        <div className="settings-section-title">Preferencias</div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Moneda principal</div>
            <div className="settings-row-sub">Se usa para mostrar los totales del dashboard</div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className={`currency-btn ${defaultCurrency === 'ARS' ? 'active' : ''}`}
              style={{ padding: '0.4rem 0.75rem', minWidth: 60 }}
              onClick={() => setDefaultCurrency('ARS')}
            >
              $ ARS
            </button>
            <button
              className={`currency-btn ${defaultCurrency === 'USD' ? 'active' : ''}`}
              style={{ padding: '0.4rem 0.75rem', minWidth: 60 }}
              onClick={() => setDefaultCurrency('USD')}
            >
              💵 USD
            </button>
          </div>
        </div>
      </div>

      {/* Account info */}
      <div className="settings-section">
        <div className="settings-section-title">Cuenta</div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Email</div>
            <div className="settings-row-sub">{user?.email}</div>
          </div>
        </div>
        <div className="settings-row">
          <div>
            <div className="settings-row-label">Nombre</div>
            <div className="settings-row-sub">{profile?.display_name ?? '—'}</div>
          </div>
        </div>
        <div className="settings-row">
          <button
            onClick={signOut}
            style={{ background: 'transparent', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 8, color: '#f85149', padding: '0.5rem 1rem', cursor: 'pointer', fontFamily: 'var(--font-main)', fontWeight: 600, fontSize: '0.88rem' }}
          >
            Cerrar sesión
          </button>
        </div>
      </div>

      <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ maxWidth: 300 }}>
        <Save size={16} />
        {saved ? '¡Guardado!' : saving ? 'Guardando...' : 'Guardar configuración'}
      </button>
    </div>
  );
}
