import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CATEGORY_META, ALL_CATEGORIES, formatCurrency } from '../utils/categories';
import type { SavingPlace } from '../types/database';

interface Props {
  places: SavingPlace[];
  usdRate: number;
}

export default function DashboardView({ places, usdRate }: Props) {
  const toARS = (p: SavingPlace) => p.currency === 'USD' ? p.balance * usdRate : p.balance;

  const totalARS = places.reduce((s, p) => s + toARS(p), 0);
  const totalUSD = usdRate > 0 ? totalARS / usdRate : 0;

  // Category breakdown
  const categoryTotals = ALL_CATEGORIES.map(cat => ({
    cat,
    total: places.filter(p => p.category === cat).reduce((s, p) => s + toARS(p), 0),
  })).filter(c => c.total > 0);

  const pieData = categoryTotals.map(c => ({
    name: CATEGORY_META[c.cat].label,
    value: c.total,
    color: CATEGORY_META[c.cat].color,
  }));

  // Summary metrics
  const positiveCategories = ['bancos', 'billeteras', 'colchon', 'caja_seguridad', 'inversiones'];
  const incomeCategories = ['ingresos_esperados', 'rendimientos_esperados', 'deudas_favor'];

  const savingsTotal = places.filter(p => positiveCategories.includes(p.category)).reduce((s, p) => s + toARS(p), 0);
  const expectedIncome = places.filter(p => incomeCategories.includes(p.category)).reduce((s, p) => s + toARS(p), 0);

  const summaryCards = [
    {
      label: 'Patrimonio Total',
      value: formatCurrency(totalARS, 'ARS'),
      sub: usdRate > 0 ? `≈ ${formatCurrency(totalUSD, 'USD')}` : '',
      icon: '💎',
      accent: '#3fb950',
    },
    {
      label: 'Ahorros & Efectivo',
      value: formatCurrency(savingsTotal, 'ARS'),
      sub: `${totalARS > 0 ? ((savingsTotal / totalARS) * 100).toFixed(0) : 0}% del total`,
      icon: '🏦',
      accent: '#58a6ff',
    },
    {
      label: 'Ingresos Esperados',
      value: formatCurrency(expectedIncome, 'ARS'),
      sub: 'Este mes',
      icon: '💰',
      accent: '#4ade80',
    },
    {
      label: 'Lugares registrados',
      value: String(places.length),
      sub: `${ALL_CATEGORIES.filter(c => places.some(p => p.category === c)).length} categorías`,
      icon: '📋',
      accent: '#bc8cff',
    },
  ];

  return (
    <div>
      {/* Summary Cards */}
      <div className="summary-grid">
        {summaryCards.map(card => (
          <div key={card.label} className="summary-card" style={{ '--card-accent': card.accent } as React.CSSProperties}>
            <div className="summary-card-icon">{card.icon}</div>
            <div className="summary-card-label">{card.label}</div>
            <div className="summary-card-value">{card.value}</div>
            {card.sub && <div className="summary-card-sub">{card.sub}</div>}
          </div>
        ))}
      </div>

      {/* Pie Chart + Breakdown */}
      {places.length > 0 ? (
        <div className="chart-card">
          <div className="chart-title">Distribución por Categoría</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'center' }}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="transparent" />)}
                </Pie>
                <Tooltip
                  formatter={(val) => [typeof val === 'number' ? formatCurrency(val, 'ARS') : String(val ?? ''), '']}
                  contentStyle={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f0f6fc' }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {categoryTotals.map(c => {
                const meta = CATEGORY_META[c.cat];
                const pct = totalARS > 0 ? (c.total / totalARS) * 100 : 0;
                return (
                  <div key={c.cat} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: meta.color, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', flex: 1 }}>{meta.label}</span>
                    <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 600 }}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="chart-card">
          <div className="empty-state">
            <div className="empty-state-icon">💸</div>
            <div className="empty-state-title">Todavía no tenés nada registrado</div>
            <div className="empty-state-sub">Andá a "Cuentas" para agregar tus primeros lugares de ahorro</div>
          </div>
        </div>
      )}

      {/* Quick balances list */}
      {places.length > 0 && (
        <div className="chart-card">
          <div className="chart-title">Resumen por categoría</div>
          {ALL_CATEGORIES.filter(cat => places.some(p => p.category === cat)).map(cat => {
            const meta = CATEGORY_META[cat];
            const catPlaces = places.filter(p => p.category === cat);
            const catTotal = catPlaces.reduce((s, p) => s + toARS(p), 0);
            return (
              <div key={cat} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: meta.color }}>
                    {meta.icon} {meta.label}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {formatCurrency(catTotal, 'ARS')}
                  </span>
                </div>
                {catPlaces.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: '1.5rem', paddingBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{p.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: p.balance === 0 ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                      {formatCurrency(p.balance, p.currency)}
                    </span>
                  </div>
                ))}
                {/* Progress bar */}
                <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, marginTop: '0.4rem', overflow: 'hidden' }}>
                  <div style={{ width: `${totalARS > 0 ? Math.min((catTotal / totalARS) * 100, 100) : 0}%`, height: '100%', background: meta.color, borderRadius: 2, transition: 'width 0.5s ease' }} />
                </div>
              </div>
            );
          })}

          {/* Grand total */}
          <div style={{ borderTop: '1px solid var(--border)', marginTop: '1rem', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>Total</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--accent)' }}>
              {formatCurrency(totalARS, 'ARS')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
