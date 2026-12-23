export interface MapCamera {
  center: [number, number];
  zoom: number;
}

const cameras = new Map<string, MapCamera>();

export const getMapCamera = (key: string) => cameras.get(key);

export const saveMapCamera = (key: string, camera: MapCamera) => {
  cameras.delete(key);
  cameras.set(key, camera);

  if (cameras.size > 30) {
    const oldest = cameras.keys().next();

    if (!oldest.done) {
      cameras.delete(oldest.value);
    }
  }
};
