import 'maplibre-gl/dist/maplibre-gl.css';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { Bounds, ParkMap } from '../../types/park';
import { useMapParks } from '../../hooks/useMapParks';
import { useMapLibre } from '../../hooks/useMapLibre';
import { useDebounce } from '../../hooks/useDebounce';
import { RequestStatus, type RequestState } from '../ui/RequestStatus';
import { useFacilitiesLayer } from '@/hooks/useFacilitiesLayer';
import type { FacilityMapItem } from '@/types/facility';
import type { MapCamera } from '../../utils/mapCamera';

interface Props {
  cameraRef: Ref<{ readCamera: () => MapCamera | undefined }>;
  initialCamera?: MapCamera;
  restoringCamera: boolean;
  initialParkId: number;
  onSelectPark: (park: ParkMap) => void;
  searchResults: ParkMap[];
  selectedParkId: number | null;
  hasSearchCondition: boolean;
  searchStatus: RequestState;
  searchRequestKey: string;
  facilitiesActive: boolean;
  facilities: FacilityMapItem[];
  selectedPark: ParkMap | null;
  selectedFacilityId: string | null;
  onSelectFacility: (id: string) => void;
  onSelectFacilityGroup: (coordinateKey: string) => void;
}

export const MapView = ({
  cameraRef,
  initialCamera,
  restoringCamera,
  initialParkId,
  onSelectPark,
  searchResults,
  hasSearchCondition,
  selectedParkId,
  searchStatus,
  searchRequestKey,
  facilitiesActive,
  facilities,
  selectedPark,
  selectedFacilityId,
  onSelectFacility,
  onSelectFacilityGroup,
}: Props) => {
  const mapContainer = useRef<HTMLDivElement | null>(null);

  const [bounds, setBounds] = useState<Bounds | null>(null);

  const debouncedBounds = useDebounce(bounds, 500);

  const mapQuery = useMapParks({
    ...(debouncedBounds ?? {}),
  });

  const handleBoundsChange = useCallback((nextBounds: Bounds) => {
    setBounds(nextBounds);
  }, []);

  const mapRef = useMapLibre({
    initialCamera,
    mapContainer,
    parks: mapQuery.parks,
    searchResults,
    hasSearchCondition,
    onSelectPark,
    selectedParkId,
    onBoundsChange: handleBoundsChange,
  });

  useImperativeHandle(
    cameraRef,
    () => ({
      readCamera: () => {
        const map = mapRef.current;
        if (!map) return;

        const { lng, lat } = map.getCenter();
        return { center: [lng, lat], zoom: map.getZoom() };
      },
    }),
    [mapRef],
  );

  const centeredMap = useRef<typeof mapRef.current>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (initialCamera || !map || centeredMap.current === map || selectedPark?.id !== initialParkId) {
      return;
    }

    centeredMap.current = map;
    map.jumpTo({ center: [selectedPark.lon, selectedPark.lat] });
  }, [initialCamera, initialParkId, mapRef, selectedPark]);

  useFacilitiesLayer({
    mapRef,
    restoringCamera,
    active: facilitiesActive,
    facilities,
    selectedPark,
    selectedId: selectedFacilityId,
    onSelect: onSelectFacility,
    onSelectGroup: onSelectFacilityGroup,
  });

  const activeStatus = hasSearchCondition ? searchStatus : mapQuery;
  const activeRequestKey = hasSearchCondition ? `search:${searchRequestKey}` : `map:${JSON.stringify(debouncedBounds)}`;

  return (
    <div ref={mapContainer} className='relative h-[calc(100dvh-8rem)] rounded-card'>
      <RequestStatus
        key={`${activeRequestKey}:${activeStatus.isFetching}`}
        {...activeStatus}
        className='absolute bottom-6 left-1/2 z-10 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-card bg-white p-4 text-sm shadow-card'
      />
    </div>
  );
};
