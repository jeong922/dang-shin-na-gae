import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { LngLatBounds, type GeoJSONSource, type Map as MapLibreMap, type MapLayerMouseEvent } from 'maplibre-gl';
import type { FeatureCollection, Point } from 'geojson';
import type { FilterSpecification } from 'maplibre-gl';
import { FACILITY_ICONS, type FacilityMapItem } from '../types/facility';
import type { ParkMap } from '../types/park';
import { getFacilityCoordinateKey } from '@/utils/getFacilityCoordinateKey';
import createFacilityPin from '@/utils/createFacilityPin';

interface Props {
  mapRef: RefObject<MapLibreMap | null>;
  active: boolean;
  restoringCamera: boolean;
  facilities: FacilityMapItem[];
  selectedPark: ParkMap | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSelectGroup: (coordinateKey: string) => void;
}

const PARK_LAYERS = ['parks-glow-layer', 'parks-layer', 'parks-selected-ring'];
const FACILITY_LAYERS = [
  'facility-park-anchor',
  'facility-dots',
  'facility-icons',
  'facility-group',
  'facility-group-count',
  'facility-selected-pin',
];
const DEFAULT_PIN = 'facility-pin-default';

// 레이어는 한 번 생성하고, 조회 결과와 선택 상태가 바뀔 때만 갱신
export const useFacilitiesLayer = ({
  mapRef,
  active,
  restoringCamera,
  facilities,
  selectedPark: park,
  selectedId,
  onSelect,
  onSelectGroup,
}: Props) => {
  const onSelectGroupRef = useRef(onSelectGroup);

  useEffect(() => {
    onSelectGroupRef.current = onSelectGroup;
  }, [onSelectGroup]);

  const [ready, setReady] = useState(false);
  const [imageVersion, setImageVersion] = useState(0);
  const onIconLoaded = useEffectEvent((name: string) => {
    if (active && facilities.some((item) => FACILITY_ICONS[item.facilityType] === name)) {
      setImageVersion((version) => version + 1);
    }
  });
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    let disposed = false;
    // 지도 스타일이 준비되면 시설 좌표를 담을 Source와 표시용 레이어를 등록
    const setup = () => {
      if (disposed || map.getSource('facilities-source')) {
        return;
      }

      map.addSource('facilities-source', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      // 시설 탐색 중에는 기준 공원을 별도의 원으로 표시
      map.addLayer({
        id: 'facility-park-anchor',
        type: 'circle',
        source: 'facilities-source',
        filter: ['==', ['get', 'kind'], 'park'],
        layout: { visibility: 'none' },
        paint: {
          'circle-radius': 10,
          'circle-stroke-width': 3,
          'circle-stroke-color': '#fff',
          'circle-color': [
            'match',
            ['get', 'difficulty'],
            'easy',
            '#22C55E',
            'medium',
            '#F59E0B',
            'hard',
            '#EF4444',
            'expert',
            '#7C3AED',
            '#64748B',
          ],
        },
      });

      map.addLayer({
        id: 'facility-dots',
        type: 'circle',
        source: 'facilities-source',
        filter: ['==', ['get', 'kind'], 'facility'],
        layout: { visibility: 'none' },
        paint: {
          'circle-radius': 4,
          'circle-color': '#52677d',
          'circle-stroke-color': '#fff',
          'circle-stroke-width': 1.5,
        },
      });

      // 줌 14부터 아이콘을 표시하고, 겹쳐서 숨은 아이콘의 위치에는 작은 점으로
      map.addLayer({
        id: 'facility-icons',
        type: 'symbol',
        source: 'facilities-source',
        minzoom: 14,
        filter: ['==', ['get', 'kind'], 'facility'],
        layout: {
          visibility: 'none',
          'icon-image': ['get', 'icon'],
          'icon-size': 1,
          'icon-allow-overlap': false,
          'icon-padding': 3,
        },
      });

      const defaultPin = createFacilityPin();

      if (defaultPin) {
        map.addImage(DEFAULT_PIN, defaultPin, { pixelRatio: 2 });
      }

      // 좌표가 같은 시설은 숫자 마커 하나로 표시한다.
      map.addLayer({
        id: 'facility-group',
        type: 'circle',
        source: 'facilities-source',
        filter: ['==', ['get', 'kind'], 'group'],
        layout: { visibility: 'none' },
        paint: {
          'circle-radius': 12,
          'circle-color': '#52677d',
          'circle-stroke-color': '#fff',
          'circle-stroke-width': 2,
        },
      });
      map.addLayer({
        id: 'facility-group-count',
        type: 'symbol',
        source: 'facilities-source',
        filter: ['==', ['get', 'kind'], 'group'],
        layout: {
          visibility: 'none',
          'text-field': ['to-string', ['get', 'count']],
          'text-size': 12,
          'text-allow-overlap': true,
        },
        paint: { 'text-color': '#fff' },
      });

      // 핀 끝과 이름의 시작점을 같은 좌표에 두고, 이름에 아래쪽 여백 두기
      map.addLayer({
        id: 'facility-selected-pin',
        type: 'symbol',
        source: 'facilities-source',
        filter: ['==', ['get', 'facilityId'], ''],
        layout: {
          visibility: 'none',
          'icon-image': ['get', 'pin'],
          'icon-anchor': 'bottom',
          'icon-allow-overlap': true,
          'text-field': ['get', 'name'],
          'text-anchor': 'top',
          'text-offset': [0, 0.35],
          'text-size': 13,
          'text-allow-overlap': true,
          'icon-optional': true,
          'text-optional': true,
        },
        paint: {
          'text-color': '#0f172a',
          'text-halo-color': '#fff',
          'text-halo-width': 2,
        },
      });

      setReady(true);

      // 종류별 이미지만 등록하고 파일이 없으면 아래의 작은 점이 대체 표시
      for (const name of Object.values(FACILITY_ICONS)) {
        map
          .loadImage(`/markers/${name}.png`)
          .then(({ data }) => {
            if (disposed) {
              return;
            }

            const pin = createFacilityPin(data);
            if (!map.hasImage(name)) {
              map.addImage(name, data, { pixelRatio: data.width / 28 });
            }

            if (pin && !map.hasImage(`facility-pin-${name}`)) {
              map.addImage(`facility-pin-${name}`, pin, { pixelRatio: 2 });
            }
            // 뒤로가기 시 캐시된 시설이 이미지보다 먼저 표시될 수 있다.
            onIconLoaded(name);
          })
          .catch((error) => {
            /* 실패한 아이콘은 circle 레이어로 표시 */
            if (import.meta.env.DEV) {
              console.warn(`시설 아이콘을 준비하지 못했어요: ${name}`, error);
            }
          });
      }
    };

    // 점이나 아이콘을 클릭하면 시설 ID를 React의 선택 상태로 전달
    const click = (event: MapLayerMouseEvent) => {
      const properties = event.features?.[0]?.properties;

      if (properties?.kind === 'group' && typeof properties.coordinateKey === 'string') {
        onSelectGroupRef.current(properties.coordinateKey);
        return;
      }

      const id = properties?.facilityId;

      if (typeof id === 'string') {
        onSelectRef.current(id);
      }
    };

    const enter = () => {
      map.getCanvas().style.cursor = 'pointer';
    };

    const leave = () => {
      map.getCanvas().style.cursor = '';
    };

    const targets = ['facility-dots', 'facility-icons', 'facility-group', 'facility-selected-pin'];

    map.on('click', targets, click);

    map.on('mouseenter', targets, enter);

    map.on('mouseleave', targets, leave);

    if (map.isStyleLoaded()) {
      setup();
    } else {
      map.on('load', setup);
    }

    return () => {
      disposed = true;
      map.off('load', setup);
      map.off('click', targets, click);
      map.off('mouseenter', targets, enter);
      map.off('mouseleave', targets, leave);
    };
  }, [mapRef]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready) {
      return;
    }

    // 시설 탭을 열면 공원 점을 숨기고, 닫으면 다시 표시
    PARK_LAYERS.forEach((id) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', active ? 'none' : 'visible');
      }
    });

    FACILITY_LAYERS.forEach((id) => map.setLayoutProperty(id, 'visibility', active ? 'visible' : 'none'));
  }, [mapRef, ready, active]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    // 각 시설을 [경도, 위도] 순서의 Point로 변환
    // 시설 탭을 닫으면 빈 배열을 보내 지도에서 시설 좌표를 지움
    const coordinateGroups = new Map<string, FacilityMapItem[]>();
    if (active) {
      for (const facility of facilities) {
        const key = getFacilityCoordinateKey(facility);
        const group = coordinateGroups.get(key);
        if (group) group.push(facility);
        else coordinateGroups.set(key, [facility]);
      }
    }

    const data: FeatureCollection<Point> = {
      type: 'FeatureCollection',
      features: active
        ? facilities.map((facility) => {
            const icon = FACILITY_ICONS[facility.facilityType];
            const pin = `facility-pin-${icon}`;
            return {
              type: 'Feature',
              id: facility.facilityId,
              geometry: { type: 'Point', coordinates: [facility.lon, facility.lat] },
              properties: {
                kind: 'facility',
                grouped: (coordinateGroups.get(getFacilityCoordinateKey(facility))?.length ?? 0) > 1,
                facilityId: facility.facilityId,
                name: facility.name,
                icon: map.hasImage(icon) ? icon : '',
                pin: map.hasImage(pin) ? pin : DEFAULT_PIN,
              },
            };
          })
        : [],
    };

    for (const [coordinateKey, group] of coordinateGroups) {
      if (group.length < 2) {
        continue;
      }

      const { lon, lat } = group[0];

      data.features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [lon, lat] },
        properties: { kind: 'group', coordinateKey, count: group.length },
      });
    }

    if (active && park)
      data.features.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [park.lon, park.lat] },
        properties: { kind: 'park', difficulty: park.difficulty },
      });

    // 좌표가 바뀌면 Source 데이터만 교체한다. 연결된 레이어는 MapLibre가 다시 그림
    map.getSource<GeoJSONSource>('facilities-source')?.setData(data);
  }, [mapRef, ready, active, facilities, park, imageVersion]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready) {
      return;
    }
    // 선택한 시설은 일반 점·아이콘에서 빼고, 핀과 이름을 그리는 레이어에 넣기
    const unselectedFilter: FilterSpecification = [
      'all',
      ['==', ['get', 'kind'], 'facility'],
      ['==', ['get', 'grouped'], false],
      ['!=', ['get', 'facilityId'], selectedId ?? ''],
    ];

    map.setFilter('facility-dots', unselectedFilter);
    map.setFilter('facility-icons', unselectedFilter);

    const selected = facilities.find((facility) => facility.facilityId === selectedId);
    const groupFilter: FilterSpecification = [
      'all',
      ['==', ['get', 'kind'], 'group'],
      ['!=', ['get', 'coordinateKey'], selected ? getFacilityCoordinateKey(selected) : ''],
    ];

    map.setFilter('facility-group', groupFilter);
    map.setFilter('facility-group-count', groupFilter);
    map.setFilter('facility-selected-pin', ['==', ['get', 'facilityId'], selectedId ?? '']);
  }, [mapRef, ready, facilities, selectedId]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready || !active || !park || restoringCamera) {
      return;
    }

    const bounds = new LngLatBounds();

    bounds.extend([park.lon, park.lat]);

    facilities.forEach((facility) => bounds.extend([facility.lon, facility.lat]));

    // 현재 시트가 덮고 있는 공간을 빼고, 남은 지도 영역 안에 시설을 맞춤
    const container = map.getContainer();
    const sheet = container.parentElement?.querySelector('[data-map-sheet]');
    const height = container.clientHeight;
    const bottom = Math.min((sheet?.getBoundingClientRect().height ?? 260) + 32, height * 0.7);

    map.fitBounds(bounds, {
      padding: { top: Math.min(100, height * 0.15), bottom, left: 40, right: 40 },
      maxZoom: 15,
      duration: 500,
    });
  }, [mapRef, ready, active, facilities, park, restoringCamera]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !ready || !active || selectedId === null) {
      return;
    }

    const selected = facilities.find((facility) => facility.facilityId === selectedId);

    if (!selected) {
      return;
    }

    const container = map.getContainer();
    const sheet = container.parentElement?.querySelector('[data-map-sheet]');

    if (!sheet) {
      return;
    }

    // 핀 아래 이름까지 시트 위에 보이도록 필요한 거리만큼 위로 옮김
    const sheetTop = sheet.getBoundingClientRect().top - container.getBoundingClientRect().top;
    const pin = map.project([selected.lon, selected.lat]);
    const distance = pin.y + 32 - sheetTop;

    if (distance > 0) {
      map.panBy([0, distance], { duration: 300 });
    }
  }, [mapRef, ready, active, facilities, selectedId]);
};
