import { type MouseEvent, type ReactNode, useEffect } from 'react';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  variant?: 'map' | 'filter';
  modal?: boolean;
  compact?: boolean;
}

export const BottomSheet = ({ open, onClose, children, variant = 'map', modal = true, compact = false }: Props) => {
  const dragControls = useDragControls();
  const positionClass =
    variant === 'filter'
      ? 'fixed bottom-20 left-4 right-4 mx-auto w-[calc(100%-2rem)] max-w-[61rem]'
      : 'absolute bottom-4 left-4 right-4';

  const overlayClass = variant === 'filter' ? 'fixed inset-0 bg-black/10' : 'absolute inset-0 bg-black/10';
  const overlayZIndex = variant === 'filter' ? 'z-[60]' : 'z-40';
  const sheetZIndex = variant === 'filter' ? 'z-[70]' : 'z-50';

  const handleOverlayClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // BottomSheet가 열려 있는 동안 배경 스크롤 방지
  useEffect(() => {
    if (!open || !modal) return;

    const originalOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open, modal]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          {modal && (
            <motion.div
              className={`${overlayClass} ${overlayZIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleOverlayClick}
            />
          )}

          {/* BottomSheet */}
          <motion.div
            data-map-sheet={variant === 'map' ? '' : undefined}
            className={`${positionClass} ${compact ? 'flex h-[45dvh] max-h-[calc(100%-2rem)] flex-col' : 'max-h-[calc(100dvh-5rem)]'} ${sheetZIndex} overflow-hidden rounded-card border border-border bg-surface p-5 shadow-card`}
            initial={{ y: '120%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '120%', opacity: 0 }}
            transition={{
              type: 'tween',
              duration: 0.2,
            }}
            drag='y'
            dragListener={false}
            dragControls={dragControls}
            dragDirectionLock
            dragConstraints={{
              top: 0,
              bottom: 0,
            }}
            dragElastic={0.25}
            dragMomentum={false}
            onDragEnd={(_, info) => {
              if (info.offset.y > 40 || info.velocity.y > 250) {
                onClose();
              }
            }}
          >
            {/* 닫기 버튼 */}
            <button
              onClick={onClose}
              className='absolute right-4 top-4 rounded-full p-2 text-text-muted transition hover:bg-gray-100'
              aria-label='닫기'
            >
              <X size={20} />
            </button>

            {/* Drag Handle */}
            <div
              className={`${compact ? 'mb-2' : 'mb-4'} flex min-h-11 shrink-0 touch-none select-none items-center justify-center cursor-grab active:cursor-grabbing`}
              onPointerDown={(event) => {
                event.preventDefault();
                dragControls.start(event);
              }}
            >
              <div className='h-1 w-10 rounded-full bg-border' />
            </div>

            {/* Content */}
            <div
              className={`${compact ? 'min-h-0 flex-1' : 'max-h-[calc(100dvh-9rem)]'} overflow-y-auto overscroll-contain pr-3`}
            >
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
