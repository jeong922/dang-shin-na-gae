import type { FacilityMapResponse, FacilityType } from '@/types/facility';
import { apiClient } from './client';

export const getMapFacilities = (parkId: number, radius: number, type: FacilityType | '') => {
  const params = new URLSearchParams({ park_id: String(parkId), radius_meters: String(radius) });

  if (type) {
    params.append('facility_type', type);
  }

  return apiClient<FacilityMapResponse>(`/facilities/map?${params}`, { timeoutMs: 15000 });
};
