export interface Profile {
  id: string;
  email: string | null;
  display_name: string | null;
  default_currency: 'ARS' | 'USD';
  use_custom_rate: boolean;
  custom_usd_rate: number | null;
  updated_at: string;
}

export type SavingCategory =
  | 'bancos'
  | 'billeteras'
  | 'colchon'
  | 'caja_seguridad'
  | 'inversiones'
  | 'ingresos_esperados'
  | 'deudas_favor'
  | 'rendimientos_esperados';

export interface SavingPlace {
  id: string;
  user_id: string;
  name: string;
  category: SavingCategory;
  currency: 'ARS' | 'USD';
  balance: number;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface HistoricalSnapshot {
  id: string;
  user_id: string;
  snapshot_date: string;
  total_ars: number;
  total_usd: number;
  usd_rate: number;
  created_at: string;
}

export interface DollarRate {
  compra: number;
  venta: number;
  nombre: string;
}
