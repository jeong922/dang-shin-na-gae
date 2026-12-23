import type { FacilityDetail } from '@/types/facility';
import { apiClient } from './client';
import { ApiError } from '@/errors/ApiError';
import { isValidFacilityId } from '@/utils/validFacilityId';

export const getFacility = async ({ id }: { id: string }): Promise<FacilityDetail> => {
  if (!isValidFacilityId(id)) {
    throw new ApiError(400, '올바르지 않은 시설 ID입니다.');
  }

  return apiClient<FacilityDetail>(`/facilities/${id}`, { timeoutMs: 15000 });
};
