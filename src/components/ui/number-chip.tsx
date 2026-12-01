import { cn } from '@/lib/utils';

interface NumberChipProps {
  number: string;
  count?: number;
  disabled?: boolean;
  onClick: () => void;
  onDecrement?: () => void;
}

export function NumberChip({ number, count = 0, disabled = false, onClick, onDecrement }: NumberChipProps) {
  const toneClass =
    count === 0
      ? 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
      : count === 1
        ? 'border-slate-400 bg-slate-200 text-slate-800 shadow-sm'
        : count === 2
          ? 'border-slate-500 bg-slate-400 text-white shadow-sm'
          : count === 3
            ? 'border-slate-700 bg-slate-600 text-white shadow-sm'
            : 'border-slate-900 bg-slate-900 text-white shadow-sm';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        onContextMenu={(event) => {
          if (!onDecrement) return;
          event.preventDefault();
          onDecrement();
        }}
        className={cn(
          'relative flex h-[26px] w-[26px] items-center justify-center rounded-full border text-[10px] font-semibold transition-all active:scale-95 disabled:cursor-not-allowed',
          toneClass
        )}
        title={count > 0 ? `${number} selecionada ${count}x` : `Selecionar ${number}`}
      >
        {number}
      </button>
      {count > 1 ? (
        <>
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
            {count}
          </span>
          {onDecrement ? (
            <button
              type="button"
              onClick={onDecrement}
              className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 bg-white text-[9px] font-bold text-slate-700 shadow-sm"
              aria-label={`Remover uma ocorrência de ${number}`}
            >
              -
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
