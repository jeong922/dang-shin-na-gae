import type { FacilityMapItem } from '@/types/facility';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';

export const FacilityUsageDetails = ({
  facility,
  onOpenDetail,
}: {
  facility: FacilityMapItem;
  onOpenDetail?: () => void;
}) => {
  const details = [
    { label: '동반 크기', value: facility.allowedPetSize?.trim() },
    { label: '동반 시 유의사항', value: facility.petRestrictions?.trim() },
    { label: '운영시간', value: facility.openingHours?.trim() },
  ];

  return (
    <div className='mx-3 mb-3 pt-2 sm:ml-15.5'>
      <dl className='grid gap-y-2 text-sm leading-relaxed'>
        {details.map(({ label, value }) => (
          <div key={label} className='grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-x-3'>
            <dt className='text-caption font-medium text-text-secondary'>{label}</dt>
            <dd className='whitespace-pre-line wrap-break-word text-text-primary'>{value || '정보 없음'}</dd>
          </div>
        ))}
      </dl>
      <div className='mt-2 flex justify-end'>
        <Link
          to={`/facility/${facility.facilityId}`}
          onClick={(event) => {
            if (
              !event.defaultPrevented &&
              event.button === 0 &&
              !event.metaKey &&
              !event.altKey &&
              !event.ctrlKey &&
              !event.shiftKey
            ) {
              onOpenDetail?.();
            }
          }}
          className='inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-button px-3.5 text-sm font-medium leading-5 text-text-primary transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
        >
          상세 보기
          <ChevronRight size={16} className='shrink-0' aria-hidden='true' />
        </Link>
      </div>
    </div>
  );
};
