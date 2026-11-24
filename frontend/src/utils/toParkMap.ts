import type { ParkDetail, ParkMap } from '@/types/park';

export const toParkMap = (park: ParkDetail): ParkMap => ({
  id: park.id,
  name: park.name,
  lat: park.location.lat,
  lon: park.location.lon,
  district: park.location.district,
  area: park.information.area,
  difficulty: park.difficulty.level,
  avgSlope: park.difficulty.avgSlope,
  elevationDiff: park.difficulty.elevationDiff,
  petStatus: park.pet.status,
  petRestrictedLocations: park.pet.restrictedLocations,
  serviceAnimalAllowed: park.pet.serviceAnimalAllowed,
});
