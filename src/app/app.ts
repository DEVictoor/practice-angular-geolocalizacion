import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FleetMapComponent } from './components/fleet-map/fleet-map';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FleetMapComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('geo-fleet-front');
}
