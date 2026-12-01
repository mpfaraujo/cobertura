'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { NumberChip } from '@/components/ui/number-chip';
import { ArrowLeft, Eraser, ImageUp, Paperclip, Plus, Trash2, X } from 'lucide-react';
import { EntreamigosGame, EntreamigosSelectedNumber } from '@/types';
import { exportAllEntreamigosGamesImage, exportEntreamigosGameImage } from '@/lib/entreamigos-export';
import {
  createEmptyEntreamigosGame,
  loadActiveEntreamigosGameId,
  loadEntreamigosGames,
  loadEntreamigosPlayerName,
  saveActiveEntreamigosGameId,
  saveEntreamigosGames,
  saveEntreamigosPlayerName,
} from '@/lib/entreamigos-games';
import { getSelectionCounts } from '@/lib/entreamigos';

const TODAS_DEZENAS = Array.from({ length: 100 }, (_, index) => index.toString().padStart(2, '0'));

export default function EntreamigosJogoPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [games, setGames] = useState<EntreamigosGame[]>([]);
  const [activeGameId, setActiveGameId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [exportando, setExportando] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);

  useEffect(() => {
    const storedGames = loadEntreamigosGames();
    const storedActiveId = loadActiveEntreamigosGameId();
    const storedPlayerName = loadEntreamigosPlayerName();

    if (storedGames.length === 0) {
      const firstGame = createEmptyEntreamigosGame();
      setGames([firstGame]);
      setActiveGameId(firstGame.id);
      setPlayerName(storedPlayerName);
      saveEntreamigosGames([firstGame]);
      saveActiveEntreamigosGameId(firstGame.id);
      return;
    }

    setGames(storedGames);
    setPlayerName(storedPlayerName || storedGames.find((game) => game.nome.trim())?.nome.trim() || '');
    const fallbackId = storedGames.find((game) => game.id === storedActiveId)?.id ?? storedGames[0].id;
    setActiveGameId(fallbackId);
  }, []);

  useEffect(() => {
    if (!activeGameId || games.length === 0) return;
    saveEntreamigosGames(games);
    saveActiveEntreamigosGameId(activeGameId);
  }, [games, activeGameId]);

  useEffect(() => {
    saveEntreamigosPlayerName(playerName);
  }, [playerName]);

  const activeGame = useMemo(
    () => games.find((game) => game.id === activeGameId) ?? null,
    [games, activeGameId]
  );

  const jogo = useMemo(() => activeGame?.dezenas ?? [], [activeGame]);
  const selectionCounts = useMemo(() => getSelectionCounts(jogo), [jogo]);

  const selectedNumbers = useMemo<EntreamigosSelectedNumber[]>(
    () =>
      Array.from(selectionCounts.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([dezena, quantidade]) => ({ dezena, quantidade })),
    [selectionCounts]
  );

  const updateActiveGame = (updater: (game: EntreamigosGame) => EntreamigosGame) => {
    setGames((current) => current.map((game) => (game.id === activeGameId ? updater(game) : game)));
  };

  const adicionarDezena = (dezena: string) => {
    if (!activeGame) return;
    updateActiveGame((game) =>
      game.dezenas.length >= 10 ? game : { ...game, dezenas: [...game.dezenas, dezena] }
    );
  };

  const removerDezena = (dezena: string) => {
    if (!activeGame) return;
    updateActiveGame((game) => {
      const dezenas = [...game.dezenas];
      const index = dezenas.lastIndexOf(dezena);
      if (index >= 0) dezenas.splice(index, 1);
      return { ...game, dezenas };
    });
  };

  const limparJogo = () => {
    if (!activeGame) return;
    updateActiveGame((game) => ({ ...game, dezenas: [] }));
  };

  const criarNovoJogo = () => {
    const novo = createEmptyEntreamigosGame();
    setGames((current) => [...current, novo]);
    setActiveGameId(novo.id);
  };

  const removerJogo = (id: string) => {
    setGames((current) => {
      const next = current.filter((game) => game.id !== id);
      if (next.length === 0) {
        const fallback = createEmptyEntreamigosGame();
        setActiveGameId(fallback.id);
        return [fallback];
      }
      if (id === activeGameId) {
        setActiveGameId(next[0].id);
      }
      return next;
    });
  };

  const exportarImagem = async () => {
    if (!activeGame) return;
    const jogoIncompleto = games.find((game) => game.dezenas.length > 0 && game.dezenas.length !== 10);
    if (jogoIncompleto || jogo.length !== 10) {
      const quantidade = (jogoIncompleto ?? activeGame).dezenas.length;
      alert(quantidade < 10
        ? `${quantidade === 9 ? 'Falta 1 dezena' : `Faltam ${10 - quantidade} dezenas`}. Cada jogo deve ter exatamente 10 dezenas.`
        : 'Remova as dezenas excedentes. Cada jogo deve ter exatamente 10 dezenas.');
      return;
    }

    try {
      setExportando(true);
      const jogosComDezenas = games.filter((game) => game.dezenas.length > 0);
      const extraFiles = attachment ? [attachment] : [];
      if (jogosComDezenas.length > 1) {
        await exportAllEntreamigosGamesImage(jogosComDezenas, playerName.trim(), extraFiles);
        return;
      }
      await exportEntreamigosGameImage(jogo, playerName.trim(), extraFiles);
    } catch {
      alert('Não foi possível exportar a imagem do jogo.');
    } finally {
      setExportando(false);
    }
  };

  const selecionarAnexo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setAttachment(file);
  };

  const removerAnexo = () => {
    setAttachment(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.15),_transparent_28%),linear-gradient(180deg,_#ffffff_0%,_#f8fafc_100%)] p-4">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex items-center">
          <Button variant="outline" size="icon" onClick={() => router.push('/entreamigos')} aria-label="Voltar">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>

        <Card className="border-white/80 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <CardHeader>
            <div className="mb-2 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={exportarImagem}
                disabled={games.every((game) => game.dezenas.length === 0) || exportando}
                aria-label="Exportar imagem do jogo"
              >
                <ImageUp className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={criarNovoJogo} aria-label="Novo jogo">
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Anexar comprovante"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              {games.length > 1 ? (
                <Button variant="outline" size="icon" onClick={() => removerJogo(activeGameId)} aria-label="Remover jogo">
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null}
              <Button variant="outline" size="icon" onClick={limparJogo} aria-label="Limpar jogo">
                <Eraser className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                disabled={jogo.length !== 10}
                onClick={() => {
                  if (jogo.length === 10) router.push('/entreamigos/conferir');
                }}
              >
                Conferir
              </Button>
            </div>
            <div className="space-y-1">
              <CardTitle>Selecione Suas Dezenas</CardTitle>
              <CardDescription>Escolha 10 dezenas (repetidas ou não).</CardDescription>
              <p className="text-sm text-slate-700" role="status">
                {jogo.length}/10 selecionadas.{' '}
                {jogo.length < 10
                  ? jogo.length === 9 ? 'Falta 1 dezena.' : `Faltam ${10 - jogo.length} dezenas.`
                  : jogo.length === 10
                    ? 'Jogo completo. Remova uma dezena para escolher outra.'
                    : `Remova ${jogo.length - 10} dezenas excedentes.`}
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="nome-jogador" className="text-sm font-medium text-slate-700">
                Nome
              </label>
              <Input
                id="nome-jogador"
                value={playerName}
                onChange={(event) => setPlayerName(event.target.value)}
                placeholder="Digite o nome para sair na imagem"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,application/pdf"
                className="hidden"
                onChange={selecionarAnexo}
              />
              {attachment ? (
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">Anexo</p>
                    <p className="truncate text-sm font-medium text-slate-800">{attachment.name}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={removerAnexo} aria-label="Remover anexo">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="rounded-[1.75rem] border border-amber-300 bg-amber-200 p-3 shadow-inner sm:p-4">
              <div className="grid grid-cols-8 gap-x-1.5 gap-y-2 sm:grid-cols-10 sm:gap-x-1.5 sm:gap-y-2 md:grid-cols-10 lg:grid-cols-10">
                {TODAS_DEZENAS.map((dezena) => (
                  <NumberChip
                    key={dezena}
                    number={dezena}
                    count={selectionCounts.get(dezena) ?? 0}
                    disabled={jogo.length >= 10}
                    onClick={() => adicionarDezena(dezena)}
                    onDecrement={() => removerDezena(dezena)}
                  />
                ))}
              </div>
            </div>

            {selectedNumbers.length > 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-700">Escolhidas:</p>
                <p className="mb-3 text-sm text-slate-600">Clique em uma dezena abaixo para retirar só ela.</p>
                <div className="flex flex-wrap gap-2">
                  {selectedNumbers.map((item) => (
                    <span key={item.dezena} className="flex items-center gap-1">
                      {Array.from({ length: item.quantidade }, (_, index) => (
                        <button
                          key={`${item.dezena}-dot-${index}`}
                          type="button"
                          onClick={() => removerDezena(item.dezena)}
                          aria-label={`Remover uma ocorrência de ${item.dezena}, seleção ${index + 1} de ${item.quantidade}`}
                          title={`Remover uma ocorrência de ${item.dezena}`}
                          className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full bg-amber-400 px-2 text-xs font-bold text-slate-950 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                        >
                          {item.dezena}
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {games.length > 1 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="mb-3 text-sm font-medium text-slate-700">Jogos:</p>
                <div className="flex flex-wrap gap-2">
                  {games.map((game, index) => (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => setActiveGameId(game.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        game.id === activeGameId
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-300 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {`Jogo ${index + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
