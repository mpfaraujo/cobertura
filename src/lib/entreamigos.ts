import { BichoResultadosPorDataResponse } from '@/types';

const SORTEIOS_BASE = ['PTM', 'PT', 'PTV'] as const;

export function getWeekDates() {
  const today = new Date();
  const currentDay = today.getDay();
  const diffToMonday = currentDay === 0 ? 6 : currentDay - 1;
  const monday = new Date(today);
  monday.setDate(today.getDate() - diffToMonday);

  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  }).filter((date) => date <= today);
}

export function formatApiDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function formatEntreamigosLabel(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}

export function extractDezenasFromResultados(response: BichoResultadosPorDataResponse) {
  const sorteios = response.data.sorteios;
  const fedValido = (sorteios.FED ?? []).some((premio) => premio.milhar !== '0000');
  const tiposSelecionados = [
    ...SORTEIOS_BASE,
    fedValido ? 'FED' : 'PTN',
  ];

  return tiposSelecionados.flatMap((tipo) =>
    (sorteios[tipo] ?? [])
      .filter((premio) => premio.milhar !== '0000')
      .map((premio) => premio.milhar.slice(-2))
  );
}

export function getTiposDisponiveis(response: BichoResultadosPorDataResponse) {
  return Object.keys(response.data.sorteios);
}

export function getTiposUsados(response: BichoResultadosPorDataResponse) {
  const sorteios = response.data.sorteios;

  return [
    ...SORTEIOS_BASE,
    sorteios.FED ? 'FED' : 'PTN',
  ].filter((tipo) => Array.isArray(sorteios[tipo]) && sorteios[tipo].length > 0);
}

export function countMatchesWithMultiplicity(game: string[], drawn: string[]) {
  const available = [...drawn];
  let hits = 0;

  for (const dezena of game) {
    const index = available.indexOf(dezena);
    if (index >= 0) {
      hits += 1;
      available.splice(index, 1);
    }
  }

  return hits;
}

export function markMatchedEntries(game: string[], drawn: string[]) {
  const available = [...drawn];

  return game.map((dezena) => {
    const index = available.indexOf(dezena);
    if (index >= 0) {
      available.splice(index, 1);
      return { dezena, matched: true };
    }

    return { dezena, matched: false };
  });
}

export function parseGameInput(input: string) {
  return input
    .split(/[\s,;|/-]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.padStart(2, '0'))
    .filter((item) => /^\d{2}$/.test(item));
}

export function serializeGameInput(game: string[]) {
  return game.join(' ');
}

export function getSelectionCounts(game: string[]) {
  const counts = new Map<string, number>();

  for (const dezena of game) {
    counts.set(dezena, (counts.get(dezena) ?? 0) + 1);
  }

  return counts;
}
