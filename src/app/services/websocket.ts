import { Injectable } from '@angular/core';
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Truco para que TS no se queje
declare global {
  interface Window {
    Pusher: any;
    Echo: any;
  }
}

@Injectable({ providedIn: 'root' })
export class WebsocketService {
  private echo: Echo<any>;

  constructor() {
    window.Pusher = Pusher;

    this.echo = new Echo({
      broadcaster: 'reverb',
      key: 'z3x5hihjj9wxpaaxmhcx', // Esta es la key por defecto de Reverb en .env
      wsHost: 'localhost',
      wsPort: 8080, // El puerto de Reverb
      wssPort: 8080,
      forceTLS: false, // False porque estamos en localhost (http)
      enabledTransports: ['ws', 'wss'],
    });
  }

  // Método para escuchar el canal
  getChannel(channelName: string) {
    return this.echo.channel(channelName);
  }
}
