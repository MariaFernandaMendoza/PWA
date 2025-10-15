import React, { useEffect, useState } from "react";
import { saveEntry, getEntries, clearEntries, deleteEntry } from "./db";
import { requestNotificationPermission, subscribeToPush, sendTestNotification } from "./utils/notifications";
import "./App.css";

interface Entry {
  id: number;
  text: string;
  timestamp: string;
  synced: boolean;
  category: string;
}

function App() {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("general");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notificationEnabled, setNotificationEnabled] = useState(false);

  // En el useEffect existente de App.tsx, agrega:
useEffect(() => {
  loadEntries();
  checkNotificationPermission();

  const handleOnline = () => {
    setIsOnline(true);
    triggerSync();
  };
  
  const handleOffline = () => setIsOnline(false);

  // 🆕 Escuchar eventos de sincronización completada
  const handleEntriesSynced = (event: CustomEvent) => {
    console.log('🔄 Entradas sincronizadas:', event.detail);
    loadEntries(); // Recargar la lista
  };

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);
  window.addEventListener('entriesSynced', handleEntriesSynced as EventListener);

  return () => {
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
    window.removeEventListener('entriesSynced', handleEntriesSynced as EventListener);
  };
}, []);



  const loadEntries = async () => {
    const all = await getEntries();
    setEntries(all as Entry[]);
  };

  const checkNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationEnabled(true);
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      await subscribeToPush();
      setNotificationEnabled(true);
    }
  };

  const triggerSync = async () => {
    if ("serviceWorker" in navigator && "SyncManager" in window) {
      try {
        const reg = await navigator.serviceWorker.ready;
        await (reg as any).sync.register("sync-entries");
        console.log("🔄 Sincronización activada");
      } catch (error) {
        console.log("❌ Sync no disponible:", error);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    await saveEntry({ text, category });
    setText("");
    await loadEntries();

    if (isOnline) {
      triggerSync();
    }
  };

  const handleDeleteEntry = async (id: number) => {
    await deleteEntry(id);
    await loadEntries();
  };

  const handleSendTestNotification = async () => {
    await sendTestNotification();
  };

  const categories = {
    general: "📝 General",
    study: "📚 Estudio",
    work: "💼 Trabajo",
    personal: "🎯 Personal",
    urgent: "🚨 Urgente"
  };

  return (
    <div className="app-shell">
      <header className="header">
        <h1>📱 Mi PWA Avanzada</h1>
        <div className="status-indicator">
          <div className={`status-dot ${isOnline ? 'online' : 'offline'}`}></div>
          <span>{isOnline ? "En línea" : "Offline"}</span>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          {/* Sección de Estado y Notificaciones */}
          <div className="status-card">
            <div className="status-grid">
              <div className="status-item">
                <span className="status-label">Conexión:</span>
                <span className={`status-value ${isOnline ? 'online' : 'offline'}`}>
                  {isOnline ? "🟢 En línea" : "🔴 Sin conexión"}
                </span>
              </div>
              <div className="status-item">
                <span className="status-label">Entradas guardadas:</span>
                <span className="status-value">{entries.length}</span>
              </div>
              <div className="status-item">
                <span className="status-label">Pendientes de sync:</span>
                <span className="status-value">
                  {entries.filter(e => !e.synced).length}
                </span>
              </div>
            </div>

            <div className="notification-section">
              {!notificationEnabled ? (
                <button 
                  className="btn btn-primary"
                  onClick={handleEnableNotifications}
                >
                  🔔 Activar Notificaciones
                </button>
              ) : (
                <button 
                  className="btn btn-secondary"
                  onClick={handleSendTestNotification}
                >
                  📨 Enviar Notificación de Prueba
                </button>
              )}
            </div>
          </div>

          {/* Formulario */}
          <div className="form-card">
            <h2>➕ Nueva Entrada</h2>
            <form onSubmit={handleSubmit} className="entry-form">
              <div className="form-group">
                <label htmlFor="category">Categoría:</label>
                <select 
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-select"
                >
                  {Object.entries(categories).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="text">Contenido:</label>
                <textarea 
                  id="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Escribe tu entrada aquí..."
                  rows={3}
                  className="form-textarea"
                  required
                />
              </div>

              <button type="submit" className="btn btn-success">
                {isOnline ? "💾 Guardar" : "💾 Guardar Offline"}
              </button>
            </form>
          </div>

          {/* Lista de Entradas */}
          <div className="entries-card">
            <div className="card-header">
              <h2>📋 Entradas Guardadas ({entries.length})</h2>
              <button 
                onClick={async () => {
                  if (window.confirm("¿Estás seguro de que quieres limpiar todas las entradas?")) {
                    await clearEntries();
                    await loadEntries();
                  }
                }}
                className="btn btn-danger btn-sm"
              >
                🗑️ Limpiar Todo
              </button>
            </div>

            {entries.length === 0 ? (
              <div className="empty-state">
                <p>No hay entradas guardadas aún.</p>
                <p>¡Comienza agregando una nueva entrada!</p>
              </div>
            ) : (
              <div className="entries-grid">
                {entries.map((entry) => (
                  <div key={entry.id} className={`entry-item ${entry.category}`}>
                    <div className="entry-header">
                      <span className="entry-category">
                        {categories[entry.category as keyof typeof categories]}
                      </span>
                      <button 
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="btn-icon"
                        title="Eliminar entrada"
                      >
                        🗑️
                      </button>
                    </div>
                    <div className="entry-content">
                      {entry.text}
                    </div>
                    <div className="entry-footer">
                      <span className="entry-time">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                      {!entry.synced && (
                        <span className="sync-status pending">⏳ Pendiente</span>
                      )}
                      {entry.synced && (
                        <span className="sync-status synced">✅ Sincronizado</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer>
        <p>🚀 PWA Avanzada - IndexedDB • Background Sync • Notificaciones Push</p>
      </footer>
    </div>
  );
}

export default App;