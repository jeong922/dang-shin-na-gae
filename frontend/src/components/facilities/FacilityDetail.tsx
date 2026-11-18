import { useParams } from 'react-router';

export const FacilityDetail = () => {
  const { facilityId } = useParams();

  return <div>{facilityId}</div>;
};
