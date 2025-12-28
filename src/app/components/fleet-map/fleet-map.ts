import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet'; // Importamos todo Leaflet como 'L'
import { MapService } from '../../services/map';
import { WebsocketService } from '../../services/websocket';
import { Position } from '../../interfaces/position';

// CORRECCIÓN DE ICONOS DE LEAFLET (Un bug visual conocido)
const iconRetinaUrl = '/assets/marker-icon-2x.png';
const iconUrl = '/assets/marker-icon.png';
const shadowUrl = '/assets/marker-shadow.png';
const iconDefault = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;
// FIN CORRECCIÓN

@Component({
  selector: 'app-fleet-map',
  standalone: true,
  imports: [], // En Angular moderno aquí importaríamos LeafletModule si no usáramos standalone puro
  templateUrl: './fleet-map.html',
  styleUrl: './fleet-map.scss'
})
export class FleetMapComponent implements OnInit, AfterViewInit, OnDestroy {
  private map!: L.Map;

  private vehicleMarkers: { [id: number]: L.Marker } = {};

  constructor(
    private mapService: MapService,
    private wsService: WebsocketService
  ) { }

  ngOnInit(): void {
    // Aquí pediremos los datos, pero primero hay que crear el mapa
  }

  private initMap(): void {
    // 1. Crear el mapa centrado en Tacna, Perú (aprox donde pusimos los datos)
    this.map = L.map('map').setView([-18.0146, -70.2536], 13);

    // 2. Agregar la capa visual (Tiles de OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(this.map);
  }

  ngAfterViewInit(): void {
    this.initMap();

    this.loadInitialPositions();

    this.wsService.getChannel('fleet')
      .listen('.position.moved', (e: any) => {
        this.updateCarMarker(e.data);
      })
  }

  private updateCarMarker(data: any) {
    const lat = data.lat;
    const lng = data.lng;
    const heading = data.heading;

    const svgCar = `
      <div class="car-body" style="transform: rotate(${heading}deg);">
          <svg viewBox="0 0 50 100" width="40" height="40" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="5" width="40" height="90" rx="10" ry="10" fill="#e74c3c" stroke="#c0392b" stroke-width="2"/>
              <rect x="8" y="20" width="34" height="20" rx="5" ry="5" fill="#34495e"/>
              <rect x="8" y="65" width="34" height="15" rx="5" ry="5" fill="#34495e"/>
              <circle cx="10" cy="5" r="3" fill="#f1c40f"/>
              <circle cx="40" cy="5" r="3" fill="#f1c40f"/>
          </svg>
      </div>
    `;

    // Si YA EXISTE el marcador, lo actualizamos suavemente
    if (this.vehicleMarkers[data.vehicle_id]) {
      const marker = this.vehicleMarkers[data.vehicle_id];

      // 1. Mover posición (Leaflet lo hace suave por defecto si usas setLatLng repetidamente)
      marker.setLatLng([lat, lng]);
      marker.setPopupContent(`🚗 ${data.plate}<br>Rumbo: ${Math.round(heading)}°`);

      // 2. ROTAR SUAVEMENTE (Sin destruir el icono)
      // Obtenemos el elemento HTML del mapa
      const iconElement = marker.getElement();
      if (iconElement) {
        // Buscamos nuestro div con la clase .car-body
        const carBody = iconElement.querySelector('.car-body') as HTMLElement;
        if (carBody) {
          // Cambiamos solo el estilo transform. El CSS hará la transición.
          carBody.style.transform = `rotate(${heading}deg)`;
        }
      }

    } else {
      // SI NO EXISTE, lo creamos desde cero
      const iconConfig = L.divIcon({
        html: svgCar,
        className: 'smooth-moving-marker', // Sin clases extra de Leaflet
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      const marker = L.marker([lat, lng], { icon: iconConfig })
        .addTo(this.map)
        .bindPopup(`🚗 ${data.plate}`);

      this.vehicleMarkers[data.vehicle_id] = marker;
    }
  }

  private loadInitialPositions() {
    // Aquí llamas a tu API antigua una sola vez para pintar el estado actual
    this.mapService.getLatestPositions().subscribe(positions => {
      // ... tu lógica de siempre para pintarlos la primera vez
      positions.forEach(pos => {
        // ... pintar ...
        // Asegúrate de guardar la referencia en this.vehicleMarkers
      });
    });
  }

  ngOnDestroy() {
    // Desconectarse del canal al salir
    this.wsService.getChannel('fleet').stopListening('.position.moved');
  }
}
