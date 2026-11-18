import { useFacility } from '@/hooks/useFacility';
import { useParams } from 'react-router';

export const FacilityDetail = () => {
  const { facilityId } = useParams();

  const { facility, isLoading, error, isNotFound } = useFacility({ id: facilityId });

  if (isNotFound) {
    return <div>시설을 찾을 수 없습니다.</div>;
  }

  if (isLoading) {
    return <div>로딩 중...</div>;
  }

  if (error && !facility) {
    return <div>시설 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.</div>;
  }

  if (!facility) {
    return <div>시설 정보가 없습니다.</div>;
  }

  return <div>{facility.name}</div>;
};
