import { lazy, Suspense, useCallback, useState } from 'react';
import type { ParkFilter as ParkFilterType, ParkMap } from '../../types/park';
import { BottomSheet } from '../ui/BottomSheet';
import { ParkDetailContent } from './ParkDetailContent';
import { SearchBar } from '../ui/SearchBar';
import { useSearchParks } from '../../hooks/useSearchParks';
import { useDebounce } from '../../hooks/useDebounce';
import { ActiveFilters } from '../park/ActiveFilters';
import { ParkFilter } from '../park/ParkFilter';
import { useNearbyFacilities } from '@/hooks/useNearbyFacilities';
import type { FacilityType, ParkDetailTab } from '@/types/facility';
import { FacilitiesContent } from '../facilities/FacilitiesContent';
import { FacilityTypeFilter } from '../facilities/FacilityTypeFilter';
import { getFacilityCoordinateKey } from '@/utils/getFacilityCoordinateKey';

const MapView = lazy(() =>
  import('./MapView').then(({ MapView }) => ({
    default: MapView,
  })),
);

export const ParkMapContainer = () => {
  const [selectedPark, setSelectedPark] = useState<ParkMap | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [filters, setFilters] = useState<ParkFilterType>({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ParkDetailTab>('info');
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [facilityGroupKey, setFacilityGroupKey] = useState<string | null>(null);
  const [facilityType, setFacilityType] = useState<FacilityType | ''>('');

  const facilitiesActive = selectedPark !== null && activeTab === 'facilities';

  const debouncedKeyword = useDebounce(keyword, 300);

  const searchQuery = useSearchParks({
    keyword: debouncedKeyword,
    filters,
  });

  const { facilities, error, isLoading, refetch } = useNearbyFacilities({
    parkId: selectedPark?.id ?? null,
    enabled: facilitiesActive,
    radius: 1000,
    type: facilityType,
  });

  const hasSearchCondition =
    debouncedKeyword.trim().length > 0 || Object.values(filters).some((values) => values?.length > 0);

  const handleSelectPark = useCallback((park: ParkMap) => {
    setSelectedPark(park);
    setActiveTab('info');
    setSelectedFacilityId(null);
    setFacilityGroupKey(null);
    setFacilityType('');
  }, []);

  const handleClose = useCallback(() => {
    setSelectedPark(null);
    setActiveTab('info');
    setSelectedFacilityId(null);
    setFacilityGroupKey(null);
  }, []);

  const handleSelectFacility = useCallback((id: string) => {
    setFacilityGroupKey(null);
    setSelectedFacilityId((prev) => (prev === id ? null : id));
  }, []);

  const handleSelectFacilityGroup = useCallback((key: string) => {
    setSelectedFacilityId(null);
    setFacilityGroupKey(key);
  }, []);

  const handleFacilityTypeChange = (type: FacilityType | '') => {
    if (type === facilityType) {
      return;
    }

    // 필터가 바뀌면 이전 시설과 숫자 마커 선택을 해제
    setFacilityType(type);
    setSelectedFacilityId(null);
    setFacilityGroupKey(null);
  };

  const groupFacilities = facilities.filter((facility) => getFacilityCoordinateKey(facility) === facilityGroupKey);
  const facilitiesContent = (
    <>
      <FacilityTypeFilter value={facilityType} onChange={handleFacilityTypeChange} />

      <FacilitiesContent
        facilities={groupFacilities.length > 1 ? groupFacilities : facilities}
        selectedId={selectedFacilityId}
        onSelect={(id) => setSelectedFacilityId((prev) => (prev === id ? null : id))}
        onShowAll={groupFacilities.length > 1 ? () => setFacilityGroupKey(null) : undefined}
        error={error}
        isLoading={isLoading}
        onRetry={() => {
          void refetch();
        }}
      />
    </>
  );

  return (
    <section className='relative h-[calc(100dvh-8rem)]'>
      <div className='absolute top-4 left-4 right-16 z-10 pointer-events-auto'>
        <SearchBar keyword={keyword} onKeywordChange={setKeyword} onFilterClick={() => setIsFilterOpen(true)} />
        <div className='mt-2'>
          <ActiveFilters filters={filters} onChange={setFilters} />
        </div>
      </div>

      <Suspense fallback={<div className='h-[calc(100dvh-8rem)] animate-pulse rounded-card bg-slate-100' />}>
        <MapView
          onSelectPark={handleSelectPark}
          searchResults={searchQuery.parks}
          searchStatus={searchQuery}
          searchRequestKey={JSON.stringify([debouncedKeyword, filters])}
          hasSearchCondition={hasSearchCondition}
          selectedParkId={selectedPark?.id ?? null}
          facilitiesActive={facilitiesActive}
          facilities={facilities}
          selectedPark={selectedPark}
          selectedFacilityId={selectedFacilityId}
          onSelectFacility={handleSelectFacility}
          onSelectFacilityGroup={handleSelectFacilityGroup}
        />
      </Suspense>

      {/* 공원 필터링 */}
      <BottomSheet open={isFilterOpen} onClose={() => setIsFilterOpen(false)} variant='filter'>
        <ParkFilter
          key={JSON.stringify(filters)}
          filters={filters}
          onChange={(nextFilters) => {
            setFilters(nextFilters);
            setIsFilterOpen(false);
          }}
        />
      </BottomSheet>

      {/* 공원 정보 */}
      <BottomSheet open={!!selectedPark && !isFilterOpen} onClose={handleClose} modal={false} compact>
        {selectedPark && (
          <ParkDetailContent
            park={selectedPark}
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setSelectedFacilityId(null);
              setFacilityGroupKey(null);
            }}
            facilitiesContent={facilitiesContent}
          />
        )}
      </BottomSheet>
    </section>
  );
};
