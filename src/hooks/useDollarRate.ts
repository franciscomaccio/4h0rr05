import { useState, useEffect } from 'react';
import type { DollarRate } from '../types/database';

interface UseDollarRate {
  officialRate: DollarRate | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refetch: () => void;
}

export function useDollarRate(): UseDollarRate {
  const [officialRate, setOfficialRate] = useState<DollarRate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch('https://dolarapi.com/v1/dolares/oficial')
      .then(r => {
        if (!r.ok) throw new Error('No se pudo obtener la cotización');
        return r.json();
      })
      .then((data: { compra: number; venta: number; nombre: string }) => {
        if (!cancelled) {
          setOfficialRate({ compra: data.compra, venta: data.venta, nombre: data.nombre });
          setLastUpdated(new Date());
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [trigger]);

  return {
    officialRate,
    loading,
    error,
    lastUpdated,
    refetch: () => setTrigger(t => t + 1)
  };
}
