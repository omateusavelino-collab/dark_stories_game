import { STORIES } from '../data/stories.js';
import { criarStorage } from './platform/storage.js';
import { iniciar } from './ui/app.js';

iniciar({
  dados: STORIES,
  storage: criarStorage(),
  raiz: document.getElementById('app'),
  nav: document.getElementById('nav-action')
});

// Offline no navegador: o service worker guarda o app. Só funciona em https ou localhost.
// Dentro do APK os arquivos já estão no aparelho, então não registra (evita um segundo cache).
const noApp = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
if (!noApp && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* sem offline, o jogo continua */ });
}
