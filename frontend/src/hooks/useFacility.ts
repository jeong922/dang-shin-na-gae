import { getFacility } from '@/api/facility';
import { ApiError } from '@/errors/ApiError';
import type { FacilityDetail } from '@/types/facility';
import { isValidFacilityId } from '@/utils/validFacilityId';
import { useQuery } from '@tanstack/react-query';

interface Props {
  id: string | undefined;
}

export const useFacility = ({ id }: Props) => {
  const hasValidId = isValidFacilityId(id);

  const query = useQuery<FacilityDetail, Error>({
    queryKey: ['facility', id],
    enabled: hasValidId,
    queryFn: () => {
      if (!isValidFacilityId(id)) {
        throw new ApiError(400, '올바르지 않은 시설 ID입니다.');
      }

      return getFacility({ id });
    },
    retry: (failureCount, error) => {
      const isTemporary = !(error instanceof ApiError) || error.status >= 500;

      return isTemporary && failureCount < 1;
    },
  });

  const isNotFound = !hasValidId || (query.error instanceof ApiError && query.error.status === 404);
  const canRetry =
    hasValidId && query.error !== null && (!(query.error instanceof ApiError) || query.error.status >= 500);

  return {
    facility: query.data,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    isRefetching: query.isRefetching,
    isNotFound,
    canRetry,
  };
};
