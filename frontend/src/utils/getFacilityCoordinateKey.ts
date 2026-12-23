import type { FacilityMapItem } from '@/types/facility';

export const getFacilityCoordinateKey = ({ lon, lat }: Pick<FacilityMapItem, 'lon' | 'lat'>) => `${lon},${lat}`;
