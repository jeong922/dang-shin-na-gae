import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { FacilityMapItem } from '@/types/facility';
import type { ParkMap } from '@/types/park';
import { useFacilitiesLayer } from './useFacilitiesLayer';

vi.mock('@/utils/createFacilityPin', () => ({ default: () => ({}) }));

it('뒤로가기 후 늦게 로드된 카페 아이콘과 핀을 지도 위치 변경 없이 다시 표시한다', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const root = createRoot(document.createElement('div'));
  const images = new Set<string>();
  const source = { setData: vi.fn() };
  let resolveCafe!: (value: { data: { width: number } }) => void;
  const cafe = new Promise((resolve) => {
    resolveCafe = resolve;
  });
  const map = {
    on: vi.fn(),
    off: vi.fn(),
    isStyleLoaded: () => true,
    getSource: vi.fn().mockReturnValueOnce(undefined).mockReturnValue(source),
    addSource: vi.fn(),
    addLayer: vi.fn(),
    getLayer: vi.fn(),
    setLayoutProperty: vi.fn(),
    setFilter: vi.fn(),
    fitBounds: vi.fn(),
    getContainer: () => document.createElement('div'),
    loadImage: (url: string) => (url === '/markers/cafe.png' ? cafe : Promise.resolve({ data: { width: 28 } })),
    hasImage: (name: string) => images.has(name),
    addImage: (name: string) => images.add(name),
  };
  const mapRef = { current: map as unknown as MapLibreMap };
  const facilities = [{ facilityId: '1', facilityType: '카페', lat: 37.5, lon: 127 } as FacilityMapItem];
  function Harness() {
    useFacilitiesLayer({
      mapRef,
      facilities,
      active: true,
      restoringCamera: true,
      selectedId: '1',
      selectedPark: { lat: 37.51, lon: 127 } as ParkMap,
      onSelect: vi.fn(),
      onSelectGroup: vi.fn(),
    });
    return null;
  }
  const marker = () => source.setData.mock.lastCall?.[0].features[0].properties;
  try {
    await act(async () => root.render(<Harness />));
    expect(marker()).toMatchObject({ pin: 'facility-pin-default', icon: '' });
    await act(async () => resolveCafe({ data: { width: 28 } }));
    expect(marker()).toMatchObject({ pin: 'facility-pin-cafe', icon: 'cafe' });
    expect(map.fitBounds).not.toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
