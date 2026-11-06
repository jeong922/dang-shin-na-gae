import type { FacilityMapItem } from '@/types/facility';

interface Props {
  facilities: FacilityMapItem[];
  error: Error | null;
  isLoading: boolean;
  onRetry: () => void;
}

export const FacilitiesContent = ({ facilities, isLoading, error, onRetry }: Props) => {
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
    <ul className='mt-4 divide-y divide-border'>
      {facilities.map((facility) => (
        <li key={facility.facilityId} className='flex items-center justify-between gap-3 py-3'>
          <div>
            <p className='text-sm font-medium'>{facility.name}</p>
            <p className='mt-1 text-caption text-text-secondary'>{facility.facilityType}</p>
          </div>

          <span className='shrink-0 text-caption text-text-secondary'>
            직선거리 {Math.round(facility.distanceMeters)}m
          </span>
        </li>
      ))}
    </ul>
  );
};
