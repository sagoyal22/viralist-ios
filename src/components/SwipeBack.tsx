import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';

const SwipeBack = () => {
  const navigate = useNavigate();

  const startX = useRef(0);
  const startY = useRef(0);
  const tracking = useRef(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;

      // Only begin tracking if swipe starts at left edge
      if (e.clientX <= 35) {
        startX.current = e.clientX;
        startY.current = e.clientY;
        tracking.current = true;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!tracking.current) return;

      const deltaX = e.clientX - startX.current;
      const deltaY = e.clientY - startY.current;

      const swipedRight = deltaX >= 70;
      const mostlyHorizontal =
        Math.abs(deltaX) > Math.abs(deltaY) * 1.2;

      if (swipedRight && mostlyHorizontal) {
        navigate(-1);
      }

      tracking.current = false;
    };

    const handlePointerCancel = () => {
      tracking.current = false;
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [navigate]);

  return null;
};

export default SwipeBack;