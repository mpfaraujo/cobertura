'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BichoResultadosPorDataResponse, EntreamigosSemanaDia } from '@/types';
import {
  extractDezenasFromResultados,
  formatApiDate,
  formatEntreamigosLabel,
  getWeekDates,
} from '@/lib/entreamigos';

export default function EntreamigosSemanaPage() {
  const router = useRouter();
  const [dias, setDias] = useState<EntreamigosSemanaDia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const dates = getWeekDates().map((date) => formatApiDate(date));
        const responses = await Promise.all(
          dates.map(async (dataExibicao) => {
            try {
              const response = await ApiClient.getBichoPorData<BichoResultadosPorDataResponse>(dataExibicao);

              const dezenas = extractDezenasFromResultados(response);
              return {
                data: dataExibicao,
                dataConsulta: response.data.data,
                dezenas,
                total: dezenas.length,
              };
            } catch {
              return {
                data: dataExibicao,
                dataConsulta: dataExibicao,
                dezenas: [],
                total: 0,
              };
            }
          })
        );

        setDias(responses);
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar tabela semanal');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Tabela Semanal Entreamigos</h1>
            <p className="text-sm text-muted-foreground">
              Dezenas extraídas dos 5 primeiros prêmios por dia.
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push('/dashboard')} className="w-full sm:w-auto">
            Voltar
          </Button>
        </div>

        {loading ? <p>Carregando...</p> : null}
        {error ? <p className="text-sm text-red-500">{error}</p> : null}

        {!loading && !error ? (
          <>
          <Card className="sm:hidden">
            <CardHeader>
              <CardTitle>Semana atual</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {dias.map((dia) => (
                <div key={dia.data} className="rounded-2xl border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-medium">{formatEntreamigosLabel(dia.data)}</p>
                    <p className="text-sm text-muted-foreground">{dia.total}</p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground break-words">
                    {dia.dezenas.length > 0 ? dia.dezenas.join(', ') : 'Sem resultado'}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="hidden sm:block">
            <CardHeader>
              <CardTitle>Semana atual</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="px-3 py-2 font-semibold">Data</th>
                    <th className="px-3 py-2 font-semibold">Dezenas</th>
                    <th className="px-3 py-2 font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {dias.map((dia) => (
                    <tr key={dia.data} className="border-b align-top">
                      <td className="px-3 py-3 font-medium">{formatEntreamigosLabel(dia.data)}</td>
                      <td className="px-3 py-3 text-muted-foreground">
                        {dia.dezenas.length > 0 ? dia.dezenas.join(', ') : 'Sem resultado'}
                      </td>
                      <td className="px-3 py-3 text-muted-foreground">{dia.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
          </>
        ) : null}
      </div>
    </div>
  );
}
