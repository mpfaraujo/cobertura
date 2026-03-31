import { EntreamigosGame } from '@/types';

export async function exportEntreamigosGameImage(game: string[], playerName: string, extraFiles: File[] = []) {
  const blob = await renderGamesToBlob([
    {
      id: 'single',
      nome: playerName,
      dezenas: game,
      criadoEm: new Date().toISOString(),
    },
  ]);

  await shareOrDownloadBlob(blob, buildExportFileName('jogo', playerName), extraFiles);
}

export async function exportAllEntreamigosGamesImage(games: EntreamigosGame[], playerName: string, extraFiles: File[] = []) {
  const validGames = games.filter((game) => game.dezenas.length > 0);
  if (validGames.length === 0) {
    throw new Error('Nenhum jogo disponível para exportar.');
  }

  const blob = await renderGamesToBlob(validGames, playerName);
  await shareOrDownloadBlob(blob, buildExportFileName('jogos', playerName), extraFiles);
}

async function shareOrDownloadBlob(blob: Blob, fileName: string, extraFiles: File[] = []) {
  const file = new File([blob], fileName, { type: 'image/png' });
  const files = [file, ...extraFiles];

  if (
    typeof navigator !== 'undefined' &&
    'share' in navigator &&
    'canShare' in navigator &&
    navigator.canShare({ files })
  ) {
    await navigator.share({ files });
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function renderGamesToBlob(games: EntreamigosGame[], playerName?: string) {
  const width = 1080;
  const padding = 48;
  const sectionGap = 28;
  const titleHeight = 74;
  const cardPadding = 24;
  const ballSize = 72;
  const ballGap = 14;
  const cols = 8;

  const sectionHeights = games.map((game) => {
    const rows = Math.max(1, Math.ceil(game.dezenas.length / cols));
    return 54 + cardPadding * 2 + rows * ballSize + Math.max(0, rows - 1) * ballGap;
  });

  const totalHeight =
    padding * 2 +
    titleHeight +
    sectionHeights.reduce((sum, value) => sum + value, 0) +
    sectionGap * Math.max(0, games.length - 1);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível gerar a imagem.');

  ctx.fillStyle = '#fff8dc';
  ctx.fillRect(0, 0, width, totalHeight);

  const primaryName = playerName?.trim() || games.find((game) => game.nome.trim())?.nome.trim() || 'Jogador';

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 44px Arial';
  ctx.fillText(games.length > 1 ? `Jogos de ${primaryName}` : `Jogo de ${primaryName}`, padding, padding);

  let currentY = padding + titleHeight;

  games.forEach((game, gameIndex) => {
    const rows = Math.max(1, Math.ceil(game.dezenas.length / cols));
    const sectionHeight = sectionHeights[gameIndex];

    roundRect(ctx, padding, currentY, width - padding * 2, sectionHeight, 28, '#ffffff', '#e5e7eb');

    game.dezenas.forEach((dezena, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = padding + cardPadding + col * (ballSize + ballGap);
      const y = currentY + 32 + row * (ballSize + ballGap);

      ctx.beginPath();
      ctx.fillStyle = '#fbbf24';
      ctx.arc(x + ballSize / 2, y + ballSize / 2, ballSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#d97706';
      ctx.stroke();

      ctx.fillStyle = '#111827';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dezena, x + ballSize / 2, y + ballSize / 2);
    });

    currentY += sectionHeight + sectionGap;
  });

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Não foi possível exportar a imagem.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: string,
  stroke: string
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function buildExportFileName(prefix: 'jogo' | 'jogos', playerName: string) {
  const normalized = playerName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized ? `${prefix}-de-${normalized}.png` : `entreamigos-${prefix}.png`;
}
