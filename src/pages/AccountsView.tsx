import { useState } from 'react';
import { Pencil, Trash2, Plus, X, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CATEGORY_META, ALL_CATEGORIES, formatCurrency } from '../utils/categories';
import type { SavingPlace, SavingCategory } from '../types/database';

interface PlaceFormData {
  name: string;
  category: SavingCategory;
  currency: 'ARS' | 'USD';
  balance: string;
  description: string;
}

const defaultForm: PlaceFormData = {
  name: '',
  category: 'bancos',
  currency: 'ARS',
  balance: '',
  description: '',
};

interface Props {
  places: SavingPlace[];
  onRefresh: () => void;
  usdRate: number;
}

export default function AccountsView({ places, onRefresh, usdRate }: Props) {
  const { user } = useAuth();
  const [modal, setModal] = useState<{ mode: 'add' | 'edit'; place?: SavingPlace } | null>(null);
  const [form, setForm] = useState<PlaceFormData>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const openAdd = () => {
    setForm(defaultForm);
    setModal({ mode: 'add' });
  };

  const openEdit = (place: SavingPlace) => {
    setForm({
      name: place.name,
      category: place.category,
      currency: place.currency,
      balance: String(place.balance),
      description: place.description ?? '',
    });
    setModal({ mode: 'edit', place });
  };

  const handleSave = async () => {
    if (!user || !form.name.trim()) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      currency: form.currency,
      balance: parseFloat(form.balance) || 0,
      description: form.description.trim() || null,
      updated_at: new Date().toISOString(),
    };

    if (modal?.mode === 'edit' && modal.place) {
      await supabase.from('saving_places').update(payload).eq('id', modal.place.id);
    } else {
      await supabase.from('saving_places').insert({ ...payload, user_id: user.id });
    }
    setSaving(false);
    setModal(null);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('saving_places').delete().eq('id', id);
    setDeleteConfirm(null);
    onRefresh();
  };

  const toARS = (p: SavingPlace) => p.currency === 'USD' ? p.balance * usdRate : p.balance;

  return (
    <div>
      {ALL_CATEGORIES.map(cat => {
        const catPlaces = places.filter(p => p.category === cat);
        const meta = CATEGORY_META[cat];
        const total = catPlaces.reduce((s, p) => s + toARS(p), 0);

        return (
          <div key={cat} className="category-section" style={{ '--cat-color': meta.color } as React.CSSProperties}>
            <div className="category-section-header" style={{ borderBottom: catPlaces.length > 0 ? '1px solid var(--border)' : 'none' }}>
              <div className="category-section-title">
                <span style={{ fontSize: '1.2rem' }}>{meta.icon}</span>
                <span style={{ color: meta.color }}>{meta.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: total > 0 ? meta.color : 'var(--text-muted)', fontWeight: 600 }}>
                  {formatCurrency(total, 'ARS')}
                </span>
                <button
                  className="btn-icon"
                  onClick={openAdd}
                  title="Agregar lugar"
                  style={{ borderColor: 'transparent' }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {catPlaces.length === 0 ? (
              <div style={{ padding: '0.5rem 1.25rem' }}>
                <button className="btn-add-place" onClick={() => { setForm({ ...defaultForm, category: cat }); setModal({ mode: 'add' }); }}>
                  <Plus size={14} /> Agregar en {meta.label}
                </button>
              </div>
            ) : (
              <>
                {catPlaces.map(place => (
                  <div key={place.id} className="saving-row">
                    <div className="saving-row-left">
                      <div>
                        <div className="saving-row-name">{place.name}</div>
                      </div>
                      <span className="saving-row-currency">{place.currency}</span>
                    </div>
                    <div className="saving-row-right">
                      <span className={`saving-balance ${place.balance === 0 ? 'zero' : ''}`}>
                        {formatCurrency(place.balance, place.currency)}
                      </span>
                      {place.currency === 'USD' && usdRate > 0 && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          ≈ {formatCurrency(toARS(place), 'ARS')}
                        </span>
                      )}
                      <div className="saving-row-actions">
                        <button className="btn-row-action" onClick={() => openEdit(place)} title="Editar">
                          <Pencil size={13} />
                        </button>
                        {deleteConfirm === place.id ? (
                          <>
                            <button className="btn-row-action danger" onClick={() => handleDelete(place.id)} title="Confirmar eliminar">
                              <Check size={13} />
                            </button>
                            <button className="btn-row-action" onClick={() => setDeleteConfirm(null)} title="Cancelar">
                              <X size={13} />
                            </button>
                          </>
                        ) : (
                          <button className="btn-row-action danger" onClick={() => setDeleteConfirm(place.id)} title="Eliminar">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div style={{ padding: '0.5rem 1.25rem' }}>
                  <button className="btn-add-place" onClick={() => { setForm({ ...defaultForm, category: cat }); setModal({ mode: 'add' }); }}>
                    <Plus size={14} /> Agregar
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}

      {/* Modal */}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(null)}><X size={18} /></button>
            <h2 className="modal-title">{modal.mode === 'add' ? 'Agregar lugar de ahorro' : 'Editar lugar de ahorro'}</h2>

            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" placeholder="Ej: Galicia, MercadoPago..." value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Categoría</label>
              <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as SavingCategory }))}>
                {ALL_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{CATEGORY_META[cat].icon} {CATEGORY_META[cat].label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Moneda</label>
              <div className="currency-toggle">
                <button className={`currency-btn ${form.currency === 'ARS' ? 'active' : ''}`} onClick={() => setForm(f => ({ ...f, currency: 'ARS' }))}>$ ARS</button>
                <button className={`currency-btn ${form.currency === 'USD' ? 'active' : ''}`} onClick={() => setForm(f => ({ ...f, currency: 'USD' }))}>💵 USD</button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Saldo actual</label>
              <input className="form-input" type="number" placeholder="0" value={form.balance} onChange={e => setForm(f => ({ ...f, balance: e.target.value }))} style={{ fontFamily: 'var(--font-mono)' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Descripción (opcional)</label>
              <input className="form-input" placeholder="Nota o descripción" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setModal(null)}>Cancelar</button>
              <button className="btn-primary" style={{ flex: 1 }} onClick={handleSave} disabled={saving || !form.name.trim()}>
                {saving ? 'Guardando...' : modal.mode === 'add' ? 'Agregar' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
