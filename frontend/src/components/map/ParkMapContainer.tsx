import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import type { ParkFilter as ParkFilterType, ParkMap } from '../../types/park';
import { BottomSheet } from '../ui/BottomSheet';
import { ParkDetailContent } from './ParkDetailContent';
import { SearchBar } from '../ui/SearchBar';
import { useSearchParks } from '../../hooks/useSearchParks';
import { useDebounce } from '../../hooks/useDebounce';
import { ActiveFilters } from '../park/ActiveFilters';
import { ParkFilter } from '../park/ParkFilter';
import { useNearbyFacilities } from '@/hooks/useNearbyFacilities';
import { FACILITY_ICONS, type FacilityType, type ParkDetailTab } from '@/types/facility';
import { FacilitiesContent } from '../facilities/FacilitiesContent';
import { FacilityTypeFilter } from '../facilities/FacilityTypeFilter';
import { getFacilityCoordinateKey } from '@/utils/getFacilityCoordinateKey';
import { toParkMap } from '@/utils/toParkMap';
import { useLocation, useSearchParams } from 'react-router';
import { usePark } from '@/hooks/usePark';
import { getMapCamera, saveMapCamera, type MapCamera } from '../../utils/mapCamera';

const MapView = lazy(() =>
  import('./MapView').then(({ MapView }) => ({
    default: MapView,
  })),
);

const facilityTypes = Object.keys(FACILITY_ICONS) as FacilityType[];

export const ParkMapContainer = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const parkId = Number(searchParams.get('parkId'));
  const { key } = useLocation();
  const [initialParkId] = useState(parkId);
  const [initialCamera] = useState(() => getMapCamera(key));
  const cameraRef = useRef<{ readCamera: () => MapCamera | undefined }>(null);
  const rememberCamera = () => {
    const camera = cameraRef.current?.readCamera();
    if (camera) saveMapCamera(key, camera);
  };
  const [clickedPark, setClickedPark] = useState<ParkMap | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const [filters, setFilters] = useState<ParkFilterType>({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const activeTab = searchParams.get('tab') === 'facilities' ? 'facilities' : 'info';
  const selectedFacilityId = activeTab === 'facilities' ? searchParams.get('facilityId') : null;
  const [facilityGroupKey, setFacilityGroupKey] = useState<string | null>(null);
  const typeParam = searchParams.get('facilityType');
  const facilityType = facilityTypes.find((type) => FACILITY_ICONS[type] === typeParam || type === typeParam) ?? '';
  const [restoredKey] = useState(initialCamera ? key : null);

  const matchingPark = clickedPark?.id === parkId ? clickedPark : null;

  const { park: parkDetail } = usePark({ id: parkId, enabled: !matchingPark && Number.isSafeInteger(parkId) });

  const selectedPark = useMemo(
    () => matchingPark ?? (parkDetail ? toParkMap(parkDetail) : null),
    [matchingPark, parkDetail],
  );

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

  const updateSelection = (
    id: number | null,
    tab: ParkDetailTab = 'info',
    facilityId: string | null = null,
    type: FacilityType | '' = facilityType,
  ) => {
    const params = new URLSearchParams(searchParams);
    params.delete('parkId');
    params.delete('tab');
    params.delete('facilityId');
    params.delete('facilityType');

    if (id !== null) {
      params.set('parkId', String(id));
      if (type) params.set('facilityType', FACILITY_ICONS[type]);
    }
    if (tab === 'facilities') {
      params.set('tab', tab);
    }
    if (facilityId !== null) {
      params.set('facilityId', facilityId);
    }

    setSearchParams(params, { replace: true });
  };

  const handleSelectPark = (park: ParkMap) => {
    setClickedPark(park);
    updateSelection(park.id, 'info', null, '');
    setFacilityGroupKey(null);
  };

  const handleClose = () => {
    updateSelection(null);
    setFacilityGroupKey(null);
  };

  const toggleFacility = (id: string) => {
    updateSelection(parkId, activeTab, selectedFacilityId === id ? null : id);
  };

  const handleSelectFacility = (id: string) => {
    setFacilityGroupKey(null);
    toggleFacility(id);
  };

  const handleSelectFacilityGroup = (key: string) => {
    updateSelection(parkId, activeTab);
    setFacilityGroupKey(key);
  };

  const handleFacilityTypeChange = (type: FacilityType | '') => {
    if (type === facilityType) {
      return;
    }

    updateSelection(parkId, activeTab, null, type);
    setFacilityGroupKey(null);
  };

  const groupFacilities = facilities.filter((facility) => getFacilityCoordinateKey(facility) === facilityGroupKey);
  const facilitiesContent = (
    <>
      <FacilityTypeFilter value={facilityType} onChange={handleFacilityTypeChange} />

      <FacilitiesContent
        facilityType={facilityType}
        onClearFilter={() => handleFacilityTypeChange('')}
        onFindPark={handleClose}
        facilities={groupFacilities.length > 1 ? groupFacilities : facilities}
        selectedId={selectedFacilityId}
        onSelect={toggleFacility}
        onOpenDetail={rememberCamera}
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
          cameraRef={cameraRef}
          initialCamera={initialCamera}
          restoringCamera={key === restoredKey}
          initialParkId={initialParkId}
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
            onOpenDetail={rememberCamera}
            park={selectedPark}
            activeTab={activeTab}
            onTabChange={(tab) => {
              updateSelection(parkId, tab);
              setFacilityGroupKey(null);
            }}
            facilitiesContent={facilitiesContent}
          />
        )}
      </BottomSheet>
    </section>
  );
};
