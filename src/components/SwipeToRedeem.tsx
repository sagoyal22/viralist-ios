import { useRef, useState, useEffect } from 'react';
import { ChevronsRight, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SwipeToRedeemProps {
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
  label?: string;
  confirmedLabel?: string;
}

/**
 * Drag/swipe-to-confirm slider. Requires the user to drag the thumb from
 * left to right past ~90% of the track before firing onConfirm. Works with
 * mouse and touch.
 */
const SwipeToRedeem = ({
  onConfirm,
  disabled = false,
  label = 'Swipe to redeem',
  confirmedLabel = 'Redeemed',
}: SwipeToRedeemProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [x, setX] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const startXRef = useRef(0);
  const maxXRef = useRef(0);

  const THUMB = 52; // px

  const computeMax = () => {
    if (!trackRef.current) return 0;
    return Math.max(0, trackRef.current.offsetWidth - THUMB - 4);
  };

  useEffect(() => {
    const onResize = () => { maxXRef.current = computeMax(); };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const getClientX = (e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e && e.touches.length) return e.touches[0].clientX;
    if ('changedTouches' in e && (e as TouchEvent).changedTouches.length) return (e as TouchEvent).changedTouches[0].clientX;
    return (e as MouseEvent).clientX;
  };

  const start = (e: React.MouseEvent | React.TouchEvent) => {
    if (disabled || loading || confirmed) return;
    maxXRef.current = computeMax();
    startXRef.current = getClientX(e) - x;
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;

    const move = (e: MouseEvent | TouchEvent) => {
      const clientX = getClientX(e);
      const next = Math.min(maxXRef.current, Math.max(0, clientX - startXRef.current));
      setX(next);
    };

    const end = async () => {
      setDragging(false);
      if (x >= maxXRef.current * 0.9 && maxXRef.current > 0) {
        setX(maxXRef.current);
        setLoading(true);
        try {
          await onConfirm();
          setConfirmed(true);
        } catch {
          setX(0);
        } finally {
          setLoading(false);
        }
      } else {
        setX(0);
      }
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', end);
    window.addEventListener('touchend', end);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('mouseup', end);
      window.removeEventListener('touchend', end);
    };
  }, [dragging, x, onConfirm]);

  const progress = maxXRef.current > 0 ? x / maxXRef.current : 0;

  return (
    <div
      ref={trackRef}
      className={cn(
        'relative w-full h-14 rounded-full overflow-hidden select-none touch-none',
        'bg-gradient-to-r from-pink-100 via-purple-100 to-orange-100 border border-purple-200',
        (disabled || confirmed) && 'opacity-80'
      )}
    >
      {/* Fill */}
      <div
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 transition-[width]"
        style={{ width: `${x + THUMB / 2}px`, transitionDuration: dragging ? '0ms' : '200ms' }}
      />
      {/* Label */}
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center text-sm font-semibold pointer-events-none',
          progress > 0.4 ? 'text-white' : 'text-purple-900'
        )}
      >
        {confirmed ? confirmedLabel : loading ? 'Confirming…' : label}
      </div>
      {/* Thumb */}
      <div
        role="slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label={label}
        onMouseDown={start}
        onTouchStart={start}
        className={cn(
          'absolute top-1/2 -translate-y-1/2 w-[52px] h-[52px] rounded-full bg-white shadow-md',
          'flex items-center justify-center text-purple-600',
          'active:scale-95 cursor-grab',
          dragging && 'cursor-grabbing',
          (disabled || confirmed) && 'cursor-not-allowed'
        )}
        style={{
          left: '2px',
          transform: `translate(${x}px, -50%)`,
          transition: dragging ? 'none' : 'transform 200ms',
        }}
      >
        {confirmed ? (
          <Check className="w-6 h-6 text-green-600" />
        ) : loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <ChevronsRight className="w-6 h-6" />
        )}
      </div>
    </div>
  );
};

export default SwipeToRedeem;
