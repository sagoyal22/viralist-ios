import { cn } from '@/lib/utils';

export interface FilterChipOption {
  /** Stable id used for filtering logic */
  id: string;
  /** Text shown on the chip */
  label: string;
}

interface FilterChipsProps {
  options: FilterChipOption[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Reusable horizontally scrollable filter chip row.
 * New filter groups (industry, distance, trending, ...) can reuse this
 * by passing a different `options` array.
 */
export const FilterChips = ({
  options,
  value,
  onChange,
  className,
  ariaLabel = 'Filters',
}: FilterChipsProps) => {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5',
        className
      )}
      style={{ scrollbarWidth: 'none' }}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bricolage transition-all duration-200 ease-out active:scale-95 [-webkit-tap-highlight-color:transparent] min-h-[36px]',
              active
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold shadow-md shadow-purple-500/25 border border-transparent'
                : 'bg-white text-gray-700 font-medium border border-black/10 shadow-sm hover:border-black/20'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default FilterChips;
