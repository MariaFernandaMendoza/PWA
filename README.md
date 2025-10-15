# Mi PWA Avanzada 🚀

Una Progressive Web App (PWA) completa con funcionalidades offline, sincronización en segundo plano y notificaciones push.

## ✨ Características

### ✅ Funcionalidades Implementadas
- **📱 PWA Completa** - Instalable y funcionamiento offline
- **💾 Formulario Offline** - Guarda datos en IndexedDB sin conexión
- **🔄 Background Sync** - Sincronización automática al recuperar conexión
- **🔔 Notificaciones Push** - Sistema de notificaciones con VAPID
- **⚡ Estrategias de Cache** - Múltiples estrategias para diferentes recursos
- **📄 Página Offline** - Experiencia offline personalizada

### 🛠️ Tecnologías
- React 18 + TypeScript
- Vite como build tool
- IndexedDB con idb
- Service Worker personalizado
- Vite PWA Plugin

## 🚀 Instalación y Desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Build de producción
npm run build

# Preview del build
npm run serve

🎯 Uso de la Aplicación
Formulario Offline
Completa el formulario con categorías

Los datos se guardan localmente en IndexedDB

En modo offline, los datos se sincronizan automáticamente al volver online

Notificaciones
Haz clic en "Activar Notificaciones"

Permite los permisos del navegador

Usa "Enviar Notificación de Prueba" para verificar

Modo Offline
La aplicación funciona completamente sin conexión

Los datos se mantienen persistentes

Página offline personalizada para rutas no cacheadas

Requisitos Cumplidos
Formulario offline con IndexedDB

Background Sync API

Múltiples estrategias de cache

Página offline personalizada

Notificaciones Push

Service Worker funcional

Manifest para instalación

Testing en múltiples navegadores

Desarrollo
Esta PWA fue desarrollada como proyecto educativo para demostrar capacidades avanzadas de Progressive Web Apps.git