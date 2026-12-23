import type { FacilityType } from '@/types/facility';
import { MapPinOff } from 'lucide-react';
import { FacilitiesMessage } from './FacilitiesMessage';

interface Props {
  facilityType: FacilityType | '';
  onClearFilter: () => void;
  onFindPark: () => void;
}

export const FacilitiesEmpty = ({ facilityType, onClearFilter, onFindPark }: Props) => {
  const title = facilityType ? `‘${facilityType}’ 검색 결과가 없어요` : '반경 1km 안에 등록된 시설이 없어요';
  const description = facilityType
    ? '공원 반경 1km 안의 다른 시설을 확인해 보세요.'
    : '지도에서 다른 공원을 선택해 주변 시설을 찾아보세요.';

  return (
    <FacilitiesMessage
      icon={<MapPinOff className='size-6 text-text-secondary' />}
      title={title}
      description={description}
    >
      <button
        type='button'
        onClick={facilityType ? onClearFilter : onFindPark}
        className='mt-3 inline-flex min-h-11 items-center gap-2 rounded-button bg-brand px-4 font-medium text-white hover:bg-brand-hover'
      >
        {facilityType ? '전체 시설 보기' : '지도에서 다른 공원 찾기'}
      </button>
    </FacilitiesMessage>
  );
};
