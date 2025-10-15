// src/utils/notifications.ts

// Claves VAPID de prueba
const VAPID_PUBLIC_KEY = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.log('Este navegador no soporta notificaciones');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    console.log('Permiso de notificación concedido');
    return true;
  } else {
    console.log('Permiso de notificación denegado');
    return false;
  }
};

export const subscribeToPush = async (): Promise<PushSubscription | null> => {
  if (!('serviceWorker' in navigator)) {
    console.log('Service Worker no soportado');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // SOLUCIÓN: Usar 'as any' para evitar el error de tipos
    const subscription = await (registration.pushManager as any).subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });

    console.log('Subscripción a push notifications exitosa:', subscription);
    
    // En una aplicación real, enviarías la subscripción a tu servidor
    await sendSubscriptionToServer(subscription);
    
    return subscription;
  } catch (error) {
    console.error('Error al subscribirse a push notifications:', error);
    return null;
  }
};

export const sendTestNotification = async () => {
  if (!('serviceWorker' in navigator)) {
    alert('Service Worker no soportado en este navegador');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Enviar mensaje al service worker para mostrar notificación
    registration.active?.postMessage({
      type: 'SHOW_NOTIFICATION',
      title: '🎉 ¡Prueba Exitosa!',
      body: 'Las notificaciones push están funcionando correctamente en tu PWA.',
      icon: '/icons/heart_11113988.png',
      badge: '/icons/flower_9591214.png',
      data: {
        url: window.location.href,
        timestamp: new Date().toISOString()
      }
    });

    console.log('Notificación de prueba enviada');
  } catch (error) {
    console.error('Error enviando notificación de prueba:', error);
    alert('Error al enviar notificación de prueba: ' + error);
  }
};

// Función auxiliar para convertir clave VAPID - VERSIÓN CORREGIDA
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Función para enviar la subscripción al servidor (simulada)
async function sendSubscriptionToServer(subscription: PushSubscription): Promise<void> {
  // En una aplicación real, enviarías la subscripción a tu backend
  console.log('Enviando subscripción al servidor:', JSON.stringify(subscription));
  
  // Simular envío al servidor
  try {
    const response = await fetch('/api/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ subscription }),
    });
    
    if (response.ok) {
      console.log('Subscripción guardada en el servidor');
    }
  } catch (error) {
    console.log('No se pudo conectar al servidor, pero la subscripción está activa localmente');
  }
}

// Verificar si las notificaciones están soportadas
export const areNotificationsSupported = (): boolean => {
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
};

// Obtener el estado actual del permiso
export const getNotificationPermission = (): string => {
  return Notification.permission;
};

// Versión alternativa si sigues teniendo problemas
export const subscribeToPushAlternative = async (): Promise<PushSubscription | null> => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.log('Push notifications no soportadas');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Verificar si ya está suscrito
    let subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      console.log('Ya existe una suscripción:', subscription);
      return subscription;
    }

    // Crear nueva suscripción
    const vapidPublicKey = VAPID_PUBLIC_KEY;
    const convertedVapidKey = urlBase64ToUint8Array(vapidPublicKey);

    // Usar approach más compatible
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertedVapidKey
    } as PushSubscriptionOptionsInit);

    console.log('Nueva suscripción creada:', subscription);
    await sendSubscriptionToServer(subscription);
    
    return subscription;
  } catch (error) {
    console.error('Error en suscripción push:', error);
    return null;
  }
};