import { DifficultyGuide } from '../guide/DifficultyGuide';
import { NearbyFacilitiesButton } from '../facilities/NearbyFacilitiesButton';
import { CompareButton } from '../park/CompareButton';
import { Button } from '../ui/Button';
import { Dog, Maximize2, Mountain, TrendingUp } from 'lucide-react';
import type { ParkMap } from '@/types/park';
import { ParkStats } from '../park/ParkStats';
import { PetStatus } from '../park/PetStatus';
import { PET_STATUS_OPTIONS } from '@/constants/petStatus';
import { useNavigate } from 'react-router';
import { formatArea, formatMeter, formatPercent } from '@/utils/format';
import { Badge } from '../ui/Badge';

interface Props {
  park: ParkMap;
  onShowFacilities: () => void;
  onOpenDetail?: () => void;
}

export const ParkInfoPanel = ({ park, onShowFacilities, onOpenDetail }: Props) => {
  const navigate = useNavigate();

  const stats = [
    {
      icon: <Maximize2 size={18} />,
      label: '면적',
      value: formatArea(park.area),
    },
    {
      icon: <TrendingUp size={18} />,
      label: '평균 경사도',
      value: formatPercent(park.avgSlope),
    },
    {
      icon: <Mountain size={18} />,
      label: '고도 차이',
      value: `${formatMeter(park.elevationDiff)}m`,
    },
  ];

  return (
    <>
      <div className='mt-4'>
        <ParkStats stats={stats} className='grid-cols-2 sm:grid-cols-3 gap-3' />
      </div>

      <div className='mt-4 border-t border-border pt-4'>
        <PetStatus status={PET_STATUS_OPTIONS[park.petStatus]} />

        {park.petRestrictedLocations.length > 0 && (
          <div className='mt-3'>
            <p className='text-sm text-text-muted'>출입 제한 구역</p>

            <div className='mt-2 flex flex-wrap gap-2'>
              {park.petRestrictedLocations.map((location) => (
                <Badge key={location} className='text-text-primary '>
                  {location}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {park.serviceAnimalAllowed && (
          <div className='mt-3 flex items-center gap-2 rounded-button bg-white px-3 py-2 text-sm text-text-muted'>
            <Dog size={16} className='shrink-0 text-brand' />
            <span>안내견은 제한 구역에서도 출입 가능합니다.</span>
          </div>
        )}
      </div>

      <DifficultyGuide />

      <NearbyFacilitiesButton onClick={onShowFacilities} />

      <div className='mt-4 grid grid-cols-2 gap-3'>
        <CompareButton id={park.id} name={park.name} className='min-h-12 px-2' />
        <Button
          variant='primary'
          className='min-h-12'
          onClick={() => {
            onOpenDetail?.();
            navigate(`/parks/${park.id}`);
          }}
        >
          상세보기
        </Button>
      </div>
    </>
  );
};
