export const FACILITY_ICONS = {
  동물약국: 'animal-pharmacy',
  동물병원: 'animal-hospital',
  반려동물용품: 'pet-supplies',
  미용: 'grooming',
  카페: 'cafe',
  여행지: 'attraction',
  위탁관리: 'pet-boarding',
  미술관: 'art-gallery',
  식당: 'restaurant',
  박물관: 'museum',
} as const;

export type FacilityType = keyof typeof FACILITY_ICONS;
export type ParkDetailTab = 'info' | 'facilities';

export interface FacilityMapItem {
  facilityId: string;
  name: string;
  facilityType: FacilityType;
  lat: number;
  lon: number;
  distanceMeters: number;
  allowedPetSize: string | null;
  petRestrictions: string | null;
  indoor: string | null;
  outdoor: string | null;
  openingHours: string | null;
}

export interface FacilityMapResponse {
  items: FacilityMapItem[];
  total: number;
}
