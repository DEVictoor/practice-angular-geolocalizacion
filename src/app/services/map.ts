import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Position } from '../interfaces/position';

@Injectable({ providedIn: 'root' })
export class MapService {
  // Gracias al proxy, '/api' redirige a Laravel
  private apiUrl = '/api/positions';

  constructor(private http: HttpClient) { }

  getLatestPositions(): Observable<Position[]> {
    // Decimos que esperamos un array de nuestra interfaz Position
    return this.http.get<Position[]>(this.apiUrl);
  }

  savePosition(vehicleId: number, lat: number, lng: number): Observable<any> {
    return this.http.post('/api/positions', {
      vehicle_id: vehicleId,
      lat,
      lng
    });
  }
}
