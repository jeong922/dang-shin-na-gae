import { MapPin } from 'lucide-react';
import type { ParkMap } from '../../types/park';
import { DIFFICULTY_OPTIONS } from '../../constants/difficulty';
import { DifficultyBadge } from '../park/DifficultyBadge';
import { useState } from 'react';
import { ParkInfoPanel } from './ParkInfoPanel';
import { ParkDetailTabs } from './ParkDetailTabs';
import type { ParkDetailTab } from '@/types/facility';

interface Props {
  park: ParkMap;
}

export const ParkDetailContent = ({ park }: Props) => {
  const [activeTab, setActiveTab] = useState<ParkDetailTab>('info');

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

      {/* 공원 정보, 주변 시설 전환 탭 */}
      <ParkDetailTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* 공원 정보 */}
      {activeTab === 'info' && <ParkInfoPanel park={park} onShowFacilities={() => setActiveTab('facilities')} />}
    </>
  );
};
