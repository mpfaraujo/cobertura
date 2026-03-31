import { cn } from '@/lib/utils';

interface LotteryBallProps {
  number: number;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  tone?: 'default' | 'dark' | 'hit';
}

export function LotteryBall({
  number,
  selected,
  onClick,
  disabled = false,
  tone = 'default',
}: LotteryBallProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-[43px] h-[43px] rounded-full font-bold text-[13px] transition-all duration-200",
        "flex items-center justify-center",
        "border-2 shadow-md",
        selected && tone === 'default' &&
          "bg-gradient-to-br from-orange-400 to-orange-600 text-white border-orange-700 scale-110 shadow-lg",
        !selected && tone === 'default' &&
          "bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700 border-gray-300 hover:scale-105 hover:shadow-lg",
        selected && tone === 'dark' &&
          "bg-gradient-to-br from-slate-800 to-black text-white border-slate-950 scale-105 shadow-lg",
        selected && tone === 'hit' &&
          "bg-gradient-to-br from-red-500 to-red-700 text-white border-red-900 scale-105 shadow-lg",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {number.toString().padStart(2, '0')}
    </button>
  );
}
