'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ApiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LotteryBall } from '@/components/ui/lottery-ball';
import { ArrowLeft, Pencil } from 'lucide-react';
import { BichoResultadosPorDataResponse, EntreamigosGame, EntreamigosSemanaDia } from '@/types';
import { loadActiveEntreamigosGameId, loadEntreamigosGames, loadEntreamigosPlayerName } from '@/lib/entreamigos-games';
import {
  countMatchesWithMultiplicity,
  extractDezenasFromResultados,
  formatApiDate,
  formatEntreamigosLabel,
  getWeekDates,
  markMatchedEntries,
} from '@/lib/entreamigos';

function getSummaryTheme(totalAcertos: number) {
  if (totalAcertos >= 10) {
    return {
      wrapper: 'border-red-300 bg-gradient-to-br from-red-50 via-white to-red-100',
      badge: 'bg-red-600 text-white',
      text: 'text-red-900',
      subtext: 'text-red-700',
    };
  }

  if (totalAcertos >= 5) {
    return {
      wrapper: 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-100',
      badge: 'bg-amber-500 text-white',
      text: 'text-amber-900',
      subtext: 'text-amber-700',
    };
  }

  if (totalAcertos >= 1) {
    return {
      wrapper: 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-emerald-100',
      badge: 'bg-emerald-600 text-white',
      text: 'text-emerald-900',
      subtext: 'text-emerald-700',
    };
  }

  return {
    wrapper: 'border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100',
    badge: 'bg-slate-800 text-white',
    text: 'text-slate-900',
    subtext: 'text-slate-600',
  };
}

function getDayTheme(acertos: number) {
  if (acertos >= 5) return 'border-red-200 bg-red-50/70';
  if (acertos >= 3) return 'border-amber-200 bg-amber-50/70';
  if (acertos >= 1) return 'border-emerald-200 bg-emerald-50/70';
  return 'border-slate-200 bg-white';
}

export default function EntreamigosConferirPage() {
  const router = useRouter();
  const [activeGame, setActiveGame] = useState<EntreamigosGame | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [dias, setDias] = useState<EntreamigosSemanaDia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const games = loadEntreamigosGames();
    const activeId = loadActiveEntreamigosGameId();
    const game = games.find((item) => item.id === activeId) ?? games[0] ?? null;
    if (!game || game.dezenas.length !== 10) {
      router.replace('/entreamigos/jogo');
      return;
    }
    setActiveGame(game);
    setPlayerName(loadEntreamigosPlayerName());
  }, [router]);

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
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar dezenas da semana');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const jogo = useMemo(() => activeGame?.dezenas ?? [], [activeGame]);
  const dezenasDaSemana = useMemo(() => dias.flatMap((dia) => dia.dezenas), [dias]);
  const cartao = useMemo(() => markMatchedEntries(jogo, dezenasDaSemana), [jogo, dezenasDaSemana]);
  const totalAcertos = useMemo(() => countMatchesWithMultiplicity(jogo, dezenasDaSemana), [jogo, dezenasDaSemana]);
  const summaryTheme = getSummaryTheme(totalAcertos);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(248,113,113,0.14),_transparent_24%),radial-gradient(circle_at_top_right,_rgba(251,191,36,0.16),_transparent_28%),linear-gradient(180deg,_#fffaf5_0%,_#ffffff_50%,_#f8fafc_100%)] p-4">
      <div className="mx-auto max-w-5xl space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" size="icon" onClick={() => router.push('/entreamigos/jogo')} aria-label="Editar jogo">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => router.push('/entreamigos')} aria-label="Voltar">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>

        <section className={`rounded-[1.75rem] border p-4 shadow-sm transition-colors ${summaryTheme.wrapper}`}>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="space-y-2">
              <p className={`text-xs font-medium uppercase tracking-[0.2em] sm:text-sm ${summaryTheme.subtext}`}>
                {playerName.trim() ? `Jogo de ${playerName.trim()}` : 'Conferência'}
              </p>
              <h2 className={`text-2xl font-semibold sm:text-3xl ${summaryTheme.text}`}>
                {totalAcertos} acerto(s) na semana atual
              </h2>
            </div>
            <div className={`w-fit rounded-full px-4 py-2 text-base font-bold shadow-sm sm:px-5 sm:py-3 sm:text-lg ${summaryTheme.badge}`}>
              {totalAcertos} ponto(s)
            </div>
          </div>
        </section>

        <Card className={`border-2 shadow-[0_20px_60px_rgba(15,23,42,0.08)] ${summaryTheme.wrapper}`}>
          <CardHeader>
            <CardTitle>Meu Cartão</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {cartao.length > 0 ? (
                cartao.map((item, index) => {
                  const number = Number.parseInt(item.dezena, 10);
                  return (
                    <LotteryBall
                      key={`${item.dezena}-${index}`}
                      number={number}
                      selected
                      onClick={() => {}}
                      tone={item.matched ? 'hit' : 'dark'}
                    />
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma dezena marcada ainda.</p>
              )}
            </div>

            {cartao.length > 0 ? (
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-black/10 bg-white/70 px-2.5 py-2">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Acertos</p>
                  <p className="mt-1.5 text-[19px] font-semibold">{totalAcertos}</p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/70 px-2.5 py-2">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Falhas</p>
                  <p className="mt-1.5 text-[19px] font-semibold">{cartao.filter((item) => !item.matched).length}</p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/70 px-2.5 py-2">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Repet.</p>
                  <p className="mt-1.5 text-[19px] font-semibold">{jogo.length - new Set(jogo).size}</p>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-white/80 bg-white/90 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <CardContent className="space-y-2.5 pt-2.5">
            {loading ? <p>Carregando...</p> : null}
            {error ? <p className="text-sm text-red-500">{error}</p> : null}

            {!loading && !error ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {dias.map((dia) => {
                  const acertos = markMatchedEntries(jogo, dia.dezenas)
                    .filter((item) => item.matched)
                    .map((item) => item.dezena);

                  return (
                    <div key={dia.data} className={`rounded-2xl border px-3 py-2.5 transition-colors ${getDayTheme(acertos.length)}`}>
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium capitalize">{formatEntreamigosLabel(dia.data)}</p>
                        <p className="w-fit rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {acertos.length} acerto(s)
                        </p>
                      </div>
                      <div className="mt-2">
                        {acertos.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {acertos.map((dezena, index) => (
                              <span
                                key={`${dia.data}-${dezena}-${index}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-slate-950"
                              >
                                {dezena}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">Nenhum acerto.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
