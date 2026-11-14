import type { FacilityMapItem } from '@/types/facility';

interface Props {
  facilities: FacilityMapItem[];
  error: Error | null;
  isLoading: boolean;
  onRetry: () => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onShowAll?: () => void;
}

export const FacilitiesContent = ({
  facilities,
  isLoading,
  error,
  onRetry,
  selectedId,
  onSelect,
  onShowAll,
}: Props) => {
  if (isLoading) {
    return (
      <div className='mt-4' aria-live='polite'>
        <p className='text-sm text-text-secondary'>주변 시설을 찾고 있어요…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className='mt-4 text-sm' role='alert'>
        <p>주변 시설을 불러오지 못했어요.</p>
        <button type='button' className='mt-2 rounded-button border border-border px-3 py-2' onClick={onRetry}>
          다시 시도
        </button>
      </div>
    );
  }

  if (facilities.length === 0) {
    return (
      <div className='mt-4' aria-live='polite'>
        <p className='text-sm text-text-secondary'>반경 1km 내 주변 시설이 없어요.</p>
      </div>
    );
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

      <ul className='divide-y divide-border'>
        {facilities.map((facility) => (
          <li key={facility.facilityId}>
            <button
              type='button'
              aria-pressed={selectedId === facility.facilityId}
              onClick={() => onSelect(facility.facilityId)}
              className='flex w-full items-center justify-between gap-3 rounded-button px-2 py-3 text-left hover:bg-background aria-pressed:bg-background'
            >
              <span>
                <span className='block text-sm font-medium'>{facility.name}</span>
                <span className='mt-1 block text-caption text-text-secondary'>{facility.facilityType}</span>
              </span>
              <span className='shrink-0 text-caption text-text-secondary'>
                직선거리 {Math.round(facility.distanceMeters)}m
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
