import type { SavingCategory } from '../types/database';

export const CATEGORY_META: Record<SavingCategory, { label: string; icon: string; color: string; bg: string }> = {
  bancos: {
    label: 'Bancos',
    icon: '🏦',
    color: '#60a5fa',
    bg: 'rgba(96,165,250,0.12)',
  },
  billeteras: {
    label: 'Billeteras Digitales',
    icon: '📱',
    color: '#34d399',
    bg: 'rgba(52,211,153,0.12)',
  },
  colchon: {
    label: 'Bajo el Colchón',
    icon: '🛏️',
    color: '#fbbf24',
    bg: 'rgba(251,191,36,0.12)',
  },
  caja_seguridad: {
    label: 'Caja de Seguridad',
    icon: '🔐',
    color: '#a78bfa',
    bg: 'rgba(167,139,250,0.12)',
  },
  inversiones: {
    label: 'Inversiones',
    icon: '📈',
    color: '#f472b6',
    bg: 'rgba(244,114,182,0.12)',
  },
  ingresos_esperados: {
    label: 'Ingresos Esperados',
    icon: '💰',
    color: '#4ade80',
    bg: 'rgba(74,222,128,0.12)',
  },
  deudas_favor: {
    label: 'Deudas a Favor',
    icon: '🤝',
    color: '#fb923c',
    bg: 'rgba(251,146,60,0.12)',
  },
  rendimientos_esperados: {
    label: 'Rendimientos Esperados',
    icon: '📊',
    color: '#38bdf8',
    bg: 'rgba(56,189,248,0.12)',
  },
};

export const ALL_CATEGORIES: SavingCategory[] = [
  'bancos',
  'billeteras',
  'colchon',
  'caja_seguridad',
  'inversiones',
  'ingresos_esperados',
  'deudas_favor',
  'rendimientos_esperados',
];

export function formatCurrency(amount: number, currency: 'ARS' | 'USD'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
