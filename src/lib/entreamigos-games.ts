import { EntreamigosGame } from '@/types';

const GAMES_STORAGE_KEY = 'entreamigos:jogos';
const ACTIVE_GAME_STORAGE_KEY = 'entreamigos:jogo-ativo';
const PLAYER_NAME_STORAGE_KEY = 'entreamigos:nome';
const LEGACY_GAME_KEY = 'entreamigos:jogo';
const LEGACY_NAME_KEY = 'entreamigos:nome';

export function createEmptyEntreamigosGame(): EntreamigosGame {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    nome: '',
    dezenas: [],
    criadoEm: new Date().toISOString(),
  };
}

export function loadEntreamigosGames(): EntreamigosGame[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = localStorage.getItem(GAMES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as EntreamigosGame[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}

  const legacyGameRaw = localStorage.getItem(LEGACY_GAME_KEY);
  const legacyName = localStorage.getItem(LEGACY_NAME_KEY) ?? '';
  if (legacyGameRaw) {
    const migrated = createEmptyEntreamigosGame();
    migrated.dezenas = legacyGameRaw.split(/\s+/).filter(Boolean);
    saveEntreamigosGames([migrated]);
    saveActiveEntreamigosGameId(migrated.id);
    saveEntreamigosPlayerName(legacyName);
    return [migrated];
  }

  return [];
}

export function saveEntreamigosGames(games: EntreamigosGame[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GAMES_STORAGE_KEY, JSON.stringify(games));
}

export function loadActiveEntreamigosGameId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_GAME_STORAGE_KEY);
}

export function saveActiveEntreamigosGameId(id: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACTIVE_GAME_STORAGE_KEY, id);
}

export function loadEntreamigosPlayerName(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(PLAYER_NAME_STORAGE_KEY) ?? '';
}

export function saveEntreamigosPlayerName(name: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PLAYER_NAME_STORAGE_KEY, name);
}
