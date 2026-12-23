import type { ParkDetailTab } from '@/types/facility';

interface Props {
  activeTab: ParkDetailTab;
  onTabChange: (tab: ParkDetailTab) => void;
}

export const ParkDetailTabs = ({ activeTab, onTabChange }: Props) => {
  return (
    <div className='mt-4 flex gap-6 border-b border-border'>
      <button
        type='button'
        onClick={() => onTabChange('info')}
        aria-pressed={activeTab === 'info'}
        className={`border-b-2 px-1 py-3 text-sm ${
          activeTab === 'info' ? 'border-brand font-semibold text-text-primary' : 'border-transparent text-text-muted'
        }`}
      >
        공원 정보
      </button>

      <button
        type='button'
        onClick={() => onTabChange('facilities')}
        aria-pressed={activeTab === 'facilities'}
        className={`border-b-2 px-1 py-3 text-sm ${
          activeTab === 'facilities'
            ? 'border-brand font-semibold text-text-primary'
            : 'border-transparent text-text-muted'
        }`}
      >
        주변 시설
      </button>
    </div>
  );
};
