// src/utils/background-sync.ts
import { getUnsyncedEntries, markEntryAsSynced } from '../db';
import { syncToBackend } from './backend';

// Inicializar la comunicación con el Service Worker
export const initBackgroundSync = async (): Promise<void> => {
  if (!('serviceWorker' in navigator)) {
    console.log('⚠️ Service Worker no soportado');
    return;
  }

  // Escuchar mensajes del Service Worker para sincronización
  navigator.serviceWorker.addEventListener('message', async (event) => {
    const { type } = event.data;
    
    if (type === 'GET_UNSYNCED_ENTRIES') {
      console.log('🔄 Service Worker solicitando entradas no sincronizadas');
      
      const unsyncedEntries = await getUnsyncedEntries();
      console.log(`📦 Enviando ${unsyncedEntries.length} entradas no sincronizadas`);
      
      // Enviar entradas al Service Worker
      if (navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'UNSYNCED_ENTRIES',
          entries: unsyncedEntries
        });
      }
    }
  });

  // Escuchar solicitud de sincronización desde el Service Worker
  navigator.serviceWorker.addEventListener('message', async (event) => {
    const { type, entries } = event.data;
    
    if (type === 'SYNC_ENTRIES' && entries && entries.length > 0) {
      console.log(`🔄 Sincronizando ${entries.length} entradas...`);
      
      try {
        const result = await syncToBackend(entries);
        
        if (result.success && result.syncedCount > 0) {
          // Marcar entradas como sincronizadas en IndexedDB
          for (const entry of entries) {
            if (entry.id) {
              await markEntryAsSynced(entry.id);
            }
          }
          
          console.log(`✅ ${result.syncedCount} entradas sincronizadas exitosamente`);
          
          // Notificar a la UI que se actualice
          window.dispatchEvent(new CustomEvent('entriesSynced', {
            detail: { 
              count: result.syncedCount,
              message: result.message
            }
          }));

          // Enviar notificación de éxito al Service Worker
          if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({
              type: 'SYNC_COMPLETED',
              success: true,
              count: result.syncedCount
            });
          }
        } else {
          throw new Error(result.message || 'Error en sincronización');
        }
      } catch (error) {
        console.error('❌ Error en sincronización:', error);
        
        // Notificar error al Service Worker para reintento - CORREGIDO
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({
            type: 'SYNC_FAILED',
            error: error instanceof Error ? error.message : 'Error desconocido en sincronización'
          });
        }
      }
    }
  });

  console.log('✅ Background Sync inicializado');
};

// Función para activar la sincronización manualmente
export const triggerBackgroundSync = async (tag: string = 'sync-entries'): Promise<boolean> => {
  if (!('serviceWorker' in navigator) || !('SyncManager' in window)) {
    console.log('⚠️ Background Sync no soportado');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    await (registration as any).sync.register(tag);
    console.log(`🔄 Background Sync activado: ${tag}`);
    return true;
  } catch (error) {
    console.error('❌ Error activando Background Sync:', error);
    return false;
  }
};

// Verificar soporte de Background Sync
export const isBackgroundSyncSupported = (): boolean => {
  return 'serviceWorker' in navigator && 'SyncManager' in window;
};

// Obtener tags de sync activos
export const getActiveSyncTags = async (): Promise<string[]> => {
  if (!isBackgroundSyncSupported()) {
    return [];
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const tags = await (registration as any).sync.getTags();
    return tags;
  } catch (error) {
    console.error('Error obteniendo tags de sync:', error);
    return [];
  }
};