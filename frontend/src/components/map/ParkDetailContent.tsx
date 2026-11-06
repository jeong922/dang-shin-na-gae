import { Dog, MapPin, Maximize2, Mountain, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router';
import type { ParkMap } from '../../types/park';
import { formatArea, formatMeter, formatPercent } from '../../utils/format';
import { DIFFICULTY_OPTIONS } from '../../constants/difficulty';
import { PET_STATUS_OPTIONS } from '../../constants/petStatus';
import { DifficultyGuide } from '../guide/DifficultyGuide';
import { ParkStats } from '../park/ParkStats';
import { DifficultyBadge } from '../park/DifficultyBadge';
import { Badge } from '../ui/Badge';
import { PetStatus } from '../park/PetStatus';
import { Button } from '../ui/Button';
import { CompareButton } from '../park/CompareButton';
import { NearbyFacilitiesButton } from '../ui/NearbyFacilitiesButton';
import { useState } from 'react';

interface Props {
  park: ParkMap;
}

export const ParkDetailContent = ({ park }: Props) => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'info' | 'facilities'>('info');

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
      <div className='relative flex min-h-20 items-start justify-between'>
        <div className='pr-20'>
          <h2 className='text-heading font-semibold tracking-tight text-text-primary'>{park.name}</h2>

          <div className='mt-2 flex items-center gap-1.5 text-sm text-text-muted'>
            <MapPin size={15} className='shrink-0' />
            <span>{park.district}</span>
          </div>
        </div>

        <div className='absolute right-0 top-12'>
          <DifficultyBadge difficulty={DIFFICULTY_OPTIONS[park.difficulty]} />
        </div>
      </div>

      {/* 탭 */}
      <div className='mt-4 flex gap-6 border-b border-border'>
        <button
          type='button'
          onClick={() => setActiveTab('info')}
          className={`border-b-2 px-1 py-3 text-sm ${
            activeTab === 'info' ? 'border-brand font-semibold text-text-primary' : 'border-transparent text-text-muted'
          }`}
        >
          공원 정보
        </button>

        <button
          type='button'
          onClick={() => setActiveTab('facilities')}
          className={`border-b-2 px-1 py-3 text-sm ${
            activeTab === 'facilities'
              ? 'border-brand font-semibold text-text-primary'
              : 'border-transparent text-text-muted'
          }`}
        >
          주변 시설
        </button>
      </div>

      {/* 공원 정보 */}
      {activeTab === 'info' && (
        <div>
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

          <NearbyFacilitiesButton onClick={() => setActiveTab('facilities')} />

          <div className='mt-4 grid grid-cols-2 gap-3'>
            <CompareButton id={park.id} name={park.name} className='min-h-12 px-2' />
            <Button variant='primary' className='min-h-12' onClick={() => navigate(`/parks/${park.id}`)}>
              상세보기
            </Button>
          </div>
        </div>
      )}
    </>
  );
};
