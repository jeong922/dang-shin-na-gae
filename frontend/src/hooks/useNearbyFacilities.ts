import { getMapFacilities } from '@/api/facilities';
import type { FacilityMapItem, FacilityType } from '@/types/facility';
import { useQuery } from '@tanstack/react-query';

interface Props {
  parkId: number | null;
  enabled: boolean;
  radius: number;
  type: FacilityType | '';
}

const EMPTY_FACILITIES: FacilityMapItem[] = [];

export const useNearbyFacilities = ({ parkId, enabled, radius, type }: Props) => {
  const query = useQuery({
    queryKey: ['facilities-map', parkId, radius, type],
    queryFn: () => {
      if (parkId === null) throw new Error('공원을 선택해주세요.');
      return getMapFacilities(parkId, radius, type);
    },
    enabled: enabled && parkId !== null,
    staleTime: 60_000,
    retry: false,
  });

  return {
    facilities: enabled ? (query.data?.items ?? EMPTY_FACILITIES) : EMPTY_FACILITIES,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
};
