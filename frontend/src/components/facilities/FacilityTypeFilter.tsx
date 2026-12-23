import { useRef } from 'react';
import { FACILITY_ICONS, type FacilityType } from '@/types/facility';

interface Props {
  value: FacilityType | '';
  onChange: (type: FacilityType | '') => void;
}

const FACILITY_TYPES = Object.keys(FACILITY_ICONS) as FacilityType[];
const FILTER_DRAG_THRESHOLD = 6;

export const FacilityTypeFilter = ({ value, onChange }: Props) => {
  const filterDrag = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);
  const didDragFilter = useRef(false);

  const finishFilterDrag = (row: HTMLDivElement) => {
    filterDrag.current = null;
    delete row.dataset.dragging;
  };

  return (
    <div
      role='group'
      aria-label='시설 유형'
      className='facility-filter-scroll mt-3 flex w-full min-w-0 select-none gap-2 overflow-x-auto px-1 py-1'
      onPointerDown={(event) => {
        didDragFilter.current = false;
        const row = event.currentTarget;
        if (event.pointerType !== 'mouse' || event.button !== 0 || row.scrollWidth <= row.clientWidth) {
          return;
        }

        if (event.clientY >= row.getBoundingClientRect().top + row.clientHeight) {
          return;
        }

        filterDrag.current = { pointerId: event.pointerId, startX: event.clientX, scrollLeft: row.scrollLeft };
      }}
      onPointerMove={(event) => {
        const drag = filterDrag.current;

        if (!drag || drag.pointerId !== event.pointerId) {
          return;
        }

        const distance = event.clientX - drag.startX;
        // 일정 거리 이상 움직였을 때만 드래그로 처리
        if (!didDragFilter.current) {
          if (Math.abs(distance) < FILTER_DRAG_THRESHOLD) {
            return;
          }

          didDragFilter.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.dataset.dragging = 'true';
        }

        event.currentTarget.scrollLeft = drag.scrollLeft - distance;
      }}
      onPointerUp={(event) => finishFilterDrag(event.currentTarget)}
      onPointerCancel={(event) => finishFilterDrag(event.currentTarget)}
      onPointerLeave={() => {
        if (!didDragFilter.current) filterDrag.current = null;
      }}
      onLostPointerCapture={(event) => finishFilterDrag(event.currentTarget)}
      onClickCapture={(event) => {
        // 드래그를 끝낸 클릭으로 필터가 바뀌는 것을 막음
        if (event.detail > 0 && didDragFilter.current) {
          event.preventDefault();
          event.stopPropagation();
        }
        didDragFilter.current = false;
      }}
    >
      {(['', ...FACILITY_TYPES] as const).map((type) => (
        <button
          key={type}
          type='button'
          aria-pressed={value === type}
          onClick={() => onChange(type)}
          className='min-h-11 shrink-0 whitespace-nowrap rounded-full border border-border bg-surface px-3 text-sm text-text-secondary hover:bg-background aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:font-semibold aria-pressed:text-white aria-pressed:hover:bg-brand'
        >
          {type || '전체'}
        </button>
      ))}
    </div>
  );
};
