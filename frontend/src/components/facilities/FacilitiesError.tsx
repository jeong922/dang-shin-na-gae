import { CircleAlert, RotateCw } from 'lucide-react';
import { FacilitiesMessage } from './FacilitiesMessage';

export const FacilitiesError = ({ onRetry }: { onRetry: () => void }) => (
  <FacilitiesMessage
    role='alert'
    icon={<CircleAlert className='size-6 text-amber-700' />}
    title='주변 시설을 불러오지 못했어요'
    description='연결 상태를 확인하고 잠시 후 다시 시도해 주세요.'
  >
    <button
      type='button'
      onClick={onRetry}
      className='mt-3 inline-flex min-h-11 items-center gap-2 rounded-button bg-brand px-4 font-medium text-white hover:bg-brand-hover'
    >
      <RotateCw aria-hidden='true' size={16} />
      다시 시도
    </button>
  </FacilitiesMessage>
);
