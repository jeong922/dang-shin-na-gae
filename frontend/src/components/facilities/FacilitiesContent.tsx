import { FACILITY_ICONS, type FacilityMapItem, type FacilityType } from '@/types/facility';
import { ChevronDown } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { FacilitiesSkeleton } from './FacilitiesSkeleton';
import { FacilitiesEmpty } from './FacilitiesEmpty';
import { FacilitiesError } from './FacilitiesError';
import { FacilityUsageDetails } from './FacilityUsageDetails';

interface Props {
  facilities: FacilityMapItem[];
  facilityType: FacilityType | '';
  onClearFilter: () => void;
  onFindPark: () => void;
  error: Error | null;
  isLoading: boolean;
  onRetry: () => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onShowAll?: () => void;
  onOpenDetail?: () => void;
}

export const FacilitiesContent = ({
  facilities,
  facilityType,
  onClearFilter,
  onFindPark,
  isLoading,
  error,
  onRetry,
  selectedId,
  onSelect,
  onShowAll,
  onOpenDetail,
}: Props) => {
  const selectedRow = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const row = selectedRow.current;
    const sheet = row?.closest<HTMLElement>('[data-map-sheet] .overflow-y-auto');
    if (!row || !sheet) {
      return;
    }

    // 펼친 상세까지 보이도록 시트 본문만 스크롤
    const rowRect = row.getBoundingClientRect();
    const sheetRect = sheet.getBoundingClientRect();

    if (rowRect.height > sheet.clientHeight || rowRect.top < sheetRect.top) {
      sheet.scrollTop += rowRect.top - sheetRect.top;
    } else if (rowRect.bottom > sheetRect.bottom) {
      sheet.scrollTop += rowRect.bottom - sheetRect.bottom;
    }
  }, [selectedId, facilities, isLoading, error]);

  if (isLoading) return <FacilitiesSkeleton />;

  if (error) return <FacilitiesError onRetry={onRetry} />;

  if (facilities.length === 0) {
    return <FacilitiesEmpty facilityType={facilityType} onClearFilter={onClearFilter} onFindPark={onFindPark} />;
  }

  return (
    <div className='mt-4'>
      {onShowAll && (
        <div className='flex flex-wrap items-center justify-between gap-2 pb-2 text-sm'>
          <p className='font-medium'>이 위치의 시설 {facilities.length}곳</p>
          <button type='button' onClick={onShowAll} className='rounded-button border border-border px-3 py-2'>
            전체 시설 보기
          </button>
        </div>
      )}

      <ul className='space-y-1 divide-y divide-border'>
        {facilities.map((facility) => (
          <li key={facility.facilityId} ref={selectedId === facility.facilityId ? selectedRow : undefined}>
            <button
              type='button'
              aria-expanded={selectedId === facility.facilityId}
              onClick={() => onSelect(facility.facilityId)}
              className='flex w-full items-center gap-2.5 rounded-button px-3 py-2.5 text-left hover:bg-background'
            >
              <img
                src={`/markers/${FACILITY_ICONS[facility.facilityType]}.png`}
                alt=''
                loading='lazy'
                className={`shrink-0 ${selectedId === facility.facilityId ? 'size-9' : 'size-7'}`}
              />
              <span className='min-w-0 flex-1 wrap-break-word'>
                <span
                  className={`block font-semibold text-text-primary ${selectedId === facility.facilityId ? 'text-lg' : 'text-sm'}`}
                >
                  {facility.name}
                </span>
                <span className='mt-1 block text-caption text-text-secondary'>{facility.facilityType}</span>
              </span>
              <span className='flex shrink-0 items-center gap-1 text-caption text-text-secondary'>
                <span className='tabular-nums'>
                  <span>직선거리 </span>
                  {Math.round(facility.distanceMeters)}m
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden='true'
                  className={selectedId === facility.facilityId ? 'rotate-180' : undefined}
                />
              </span>
            </button>

            {selectedId === facility.facilityId && (
              <FacilityUsageDetails facility={facility} onOpenDetail={onOpenDetail} />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
