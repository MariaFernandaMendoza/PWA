import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { initDB } from "./db";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);

const registerServiceWorker = async (): Promise<void> => {
  if (!('serviceWorker' in navigator)) {
    console.log('❌ Service Worker no soportado');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('./service-worker.js', {
      scope: './', // ✅ Scope relativo
      updateViaCache: 'none' // ✅ Evitar cache del SW
    });
    
    console.log('✅ Service Worker registrado en producción:', registration.scope);

    
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          console.log('🔄 Estado SW:', newWorker.state);
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('🎯 Nuevo contenido disponible, recarga para actualizar');
          }
        });
      }
    });

    // Verificar si está activo
    if (registration.active) {
      console.log('🚀 Service Worker activo y controlando la página');
    }

  } catch (error) {
    console.log('⚠️ Service Worker no registrado:', error);
  }
};

async function initApp() {
  try {
    // 1. Siempre inicializar la base de datos primero
    await initDB();
    console.log('✅ Base de datos inicializada');

    // 2. Registrar Service Worker con delay no-bloqueante
    if ("serviceWorker" in navigator) {
      setTimeout(registerServiceWorker, 500);
    }

    // 3. RENDERIZAR LA APLICACIÓN (IMPORTANTE: esto siempre se ejecuta)
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );

    // 4. Ocultar splash screen
    const splash = document.getElementById("splash");
    if (splash) {
      setTimeout(() => {
        splash.style.opacity = "0";
        setTimeout(() => {
          if (splash.parentNode) {
            splash.parentNode.removeChild(splash);
          }
        }, 500);
      }, 100);
    }

  } catch (error) {
    console.error("❌ Error crítico:", error);
    // ✅ GARANTIZAR renderizado incluso con errores
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  }
}

initApp();