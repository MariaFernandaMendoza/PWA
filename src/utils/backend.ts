// src/utils/backend.ts

// Simulación de backend para pruebas de sincronización y notificaciones

/**
 * Simula el envío de entradas al backend
 * @param entries Entradas a sincronizar
 * @returns Promise<boolean> True si fue exitoso
 */
export const syncToBackend = async (entries: any[]): Promise<{success: boolean; message: string; syncedCount: number}> => {
  try {
    console.log('📤 SIMULANDO: Enviando al backend:', entries);
    
    // Simular latencia de red
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simular éxito en el 90% de los casos
    const isSuccess = Math.random() > 0.1;
    
    if (isSuccess) {
      console.log(`✅ SIMULACIÓN: ${entries.length} entradas sincronizadas exitosamente`);
      return {
        success: true,
        message: `Sincronización exitosa. ${entries.length} entradas procesadas.`,
        syncedCount: entries.length
      };
    } else {
      // Simular error en el 10% de los casos
      console.log('❌ SIMULACIÓN: Error del servidor (simulado)');
      return {
        success: false,
        message: 'Error del servidor. Reintentando...',
        syncedCount: 0
      };
    }
    
  } catch (error) {
    console.error('❌ Error en syncToBackend:', error);
    return {
      success: false,
      message: 'Error de conexión',
      syncedCount: 0
    };
  }
};

/**
 * Simula el envío de notificaciones push
 * @param subscription Datos de suscripción
 * @param data Datos de la notificación
 */
export const sendPushNotification = async (subscription: any, data: any): Promise<{success: boolean; message: string}> => {
  try {
    console.log('📨 SIMULANDO: Enviando notificación push:', data);
    
    // Simular envío a servidor de notificaciones
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('✅ SIMULACIÓN: Notificación enviada exitosamente');
    return {
      success: true,
      message: 'Notificación enviada correctamente'
    };
    
  } catch (error) {
    console.error('❌ Error en sendPushNotification:', error);
    return {
      success: false,
      message: 'Error enviando notificación'
    };
  }
};

/**
 * Simula una API para obtener datos del servidor
 */
export const fetchFromBackend = async (endpoint: string): Promise<any> => {
  try {
    console.log(`🌐 SIMULANDO: Fetch desde ${endpoint}`);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Datos de ejemplo que vendrían del backend
    const mockData = {
      users: [
        { id: 1, name: 'Usuario Demo 1', role: 'admin' },
        { id: 2, name: 'Usuario Demo 2', role: 'user' }
      ],
      settings: {
        theme: 'dark',
        notifications: true,
        language: 'es'
      },
      messages: [
        { id: 1, text: 'Mensaje de prueba 1', timestamp: new Date().toISOString() },
        { id: 2, text: 'Mensaje de prueba 2', timestamp: new Date().toISOString() }
      ]
    };
    
    return {
      success: true,
      data: mockData[endpoint as keyof typeof mockData] || [],
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('❌ Error en fetchFromBackend:', error);
    return {
      success: false,
      error: 'Error de conexión',
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Función para probar la sincronización manualmente
 */
export const testBackendConnection = async (): Promise<void> => {
  console.group('🧪 TEST BACKEND CONNECTION');
  
  // Test 1: Sincronización
  console.log('1. Probando sincronización...');
  const syncResult = await syncToBackend([
    { id: 1, text: 'Entrada de prueba 1', timestamp: new Date().toISOString() },
    { id: 2, text: 'Entrada de prueba 2', timestamp: new Date().toISOString() }
  ]);
  console.log('Resultado sync:', syncResult);
  
  // Test 2: Notificaciones
  console.log('2. Probando notificaciones...');
  const notificationResult = await sendPushNotification(
    { endpoint: 'https://fcm.googleapis.com/fcm/send/test' },
    { title: 'Test', body: 'Notificación de prueba' }
  );
  console.log('Resultado notificación:', notificationResult);
  
  // Test 3: Fetch data
  console.log('3. Probando fetch de datos...');
  const fetchResult = await fetchFromBackend('users');
  console.log('Resultado fetch:', fetchResult);
  
  console.groupEnd();
};

// Exportar todas las funciones
export default {
  syncToBackend,
  sendPushNotification,
  fetchFromBackend,
  testBackendConnection
};