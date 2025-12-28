export interface Vehicle {
  id: number;
  plate: string;
  status: string;
}

export interface GeoJsonPoint {
  type: 'Point';
  coordinates: number[]; // [longitud, latitud] <- OJO AL ORDEN
}

export interface Position {
  id: number;
  vehicle_id: number;
  speed: number;
  location: GeoJsonPoint; // Aquí usamos la interfaz de arriba
  vehicle?: Vehicle; // El '?' significa que a veces puede no venir
}
