import React from 'react';
import './HistoryPanel.scss';

export interface HistoryEntry {
  id: number;
  timestamp: Date;
  oldValue: number;
  newValue: number;
  base: number;
  operation: string;
  representations: {
    binary: string;
    octal: string;
    decimal: string;
    hexadecimal: string;
  };
}

export interface HistoryPanelProps {
  history: HistoryEntry[];
  currentBase: number;
  maxEntries?: number;
  onClearHistory?: () => void;
  onRestoreValue?: (value: number) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  currentBase,
  maxEntries = 10,
  onClearHistory,
  onRestoreValue
}) => {
  const getOperationIcon = (operation: string): string => {
    const icons: { [key: string]: string } = {
      'increment': '⬆️',
      'decrement': '⬇️',
      'reset': '🔄',
      'manual-input': '✏️',
      'init': '🚀',
      'base-change-2': '🔢',
      'base-change-8': '🔢',
      'base-change-10': '🔢',
      'base-change-16': '🔢'
    };
    return icons[operation] || '📝';
  };

  const getOperationLabel = (operation: string): string => {
    const labels: { [key: string]: string } = {
      'increment': 'Incremento',
      'decrement': 'Decremento',
      'reset': 'Reset',
      'manual-input': 'Input manuale',
      'init': 'Inizializzazione',
      'base-change-2': 'Cambio a Binario',
      'base-change-8': 'Cambio a Ottale',
      'base-change-10': 'Cambio a Decimale',
      'base-change-16': 'Cambio a Esadecimale'
    };
    return labels[operation] || operation;
  };

  const getOperationColor = (operation: string): string => {
    const colors: { [key: string]: string } = {
      'increment': '#27ae60',
      'decrement': '#e74c3c',
      'reset': '#e67e22',
      'manual-input': '#3498db',
      'init': '#95a5a6',
      'base-change-2': '#e74c3c',
      'base-change-8': '#f39c12',
      'base-change-10': '#3498db',
      'base-change-16': '#9b59b6'
    };
    return colors[operation] || '#7f8c8d';
  };

  const formatTimestamp = (timestamp: Date): string => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Ora';
    if (minutes < 60) return `${minutes}m fa`;
    if (hours < 24) return `${hours}h fa`;
    
    return timestamp.toLocaleTimeString('it-IT', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatValue = (value: number, base: number): string => {
    switch (base) {
      case 2:
        return value.toString(2).replace(/(.{4})(?=.)/g, '$1 ');
      case 8:
        return value.toString(8).replace(/(.{3})(?=.)/g, '$1 ');
      case 10:
        return value.toLocaleString();
      case 16:
        return value.toString(16).toUpperCase().replace(/(.{2})(?=.)/g, '$1 ');
      default:
        return value.toString(base);
    }
  };

  const getValueChange = (oldValue: number, newValue: number): { value: number; type: 'increase' | 'decrease' | 'same' } => {
    const difference = newValue - oldValue;
    if (difference > 0) return { value: difference, type: 'increase' };
    if (difference < 0) return { value: Math.abs(difference), type: 'decrease' };
    return { value: 0, type: 'same' };
  };

  const handleRestoreValue = (entry: HistoryEntry) => {
    if (onRestoreValue) {
      onRestoreValue(entry.newValue);
    }
  };

  const handleClearHistory = () => {
    if (onClearHistory && history.length > 0) {
      onClearHistory();
    }
  };

  const displayedHistory = history.slice(0, maxEntries);

  if (history.length === 0) {
    return (
      <div className="history-panel card">
        <div className="card__header">
          <h2 className="card__title">📊 Cronologia</h2>
        </div>
        <div className="card__body">
          <div className="history-panel__empty">
            <div className="history-panel__empty-icon">📝</div>
            <h3 className="history-panel__empty-title">Nessuna operazione</h3>
            <p className="history-panel__empty-description">
              Le tue operazioni appariranno qui. Prova a incrementare o decrementare il valore!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="history-panel card">
      <div className="card__header">
        <div className="history-panel__header">
          <h2 className="card__title">📊 Cronologia</h2>
          <div className="history-panel__stats">
            <span className="history-panel__count">
              {history.length} operazion{history.length === 1 ? 'e' : 'i'}
            </span>
          </div>
        </div>
      </div>

      <div className="card__body">
        {/* Controlli */}
        <div className="history-panel__controls">
          <button
            className="btn btn--outline btn--sm"
            onClick={handleClearHistory}
            disabled={history.length === 0}
          >
            🗑️ Pulisci Cronologia
          </button>
        </div>

        {/* Lista cronologia */}
        <div className="history-panel__list">
          {displayedHistory.map((entry, index) => {
            const change = getValueChange(entry.oldValue, entry.newValue);
            const isBaseChange = entry.operation.startsWith('base-change');
            
            return (
              <div
                key={entry.id}
                className={`history-item ${
                  index === 0 ? 'history-item--latest' : ''
                } ${isBaseChange ? 'history-item--base-change' : ''}`}
                style={{ 
                  '--operation-color': getOperationColor(entry.operation) 
                } as React.CSSProperties}
              >
                <div className="history-item__header">
                  <div className="history-item__operation">
                    <span className="history-item__icon">
                      {getOperationIcon(entry.operation)}
                    </span>
                    <span className="history-item__label">
                      {getOperationLabel(entry.operation)}
                    </span>
                  </div>
                  <div className="history-item__time">
                    {formatTimestamp(entry.timestamp)}
                  </div>
                </div>

                <div className="history-item__content">
                  {!isBaseChange ? (
                    // Visualizzazione per operazioni numeriche
                    <>
                      <div className="history-item__values">
                        <div className="history-item__old-value">
                          {formatValue(entry.oldValue, currentBase)}
                        </div>
                        <div className="history-item__arrow">
                          {change.type === 'increase' && '→ +' + change.value}
                          {change.type === 'decrease' && '→ -' + change.value}
                          {change.type === 'same' && '→'}
                        </div>
                        <div className="history-item__new-value">
                          {formatValue(entry.newValue, currentBase)}
                        </div>
                      </div>
                      
                      <div className="history-item__details">
                        <span className="history-item__base">
                          Base {entry.base}
                        </span>
                        {change.type !== 'same' && (
                          <span className={`history-item__change history-item__change--${change.type}`}>
                            {change.type === 'increase' ? '+' : '-'}{change.value}
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    // Visualizzazione per cambio base
                    <div className="history-item__base-change">
                      <div className="history-item__base-info">
                        <span className="history-item__base-label">
                          Nuova base:
                        </span>
                        <span className="history-item__base-value">
                          {getOperationLabel(entry.operation).replace('Cambio a ', '')}
                        </span>
                      </div>
                      <div className="history-item__value-preview">
                        {formatValue(entry.newValue, currentBase)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="history-item__actions">
                  <button
                    className="btn btn--outline btn--sm history-item__restore"
                    onClick={() => handleRestoreValue(entry)}
                    title="Ripristina questo valore"
                  >
                    ↩️ Ripristina
                  </button>
                  
                  <div className="history-item__decimal">
                    {entry.newValue.toLocaleString()} dec
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Riepilogo */}
        <div className="history-panel__summary">
          <div className="summary-item">
            <span className="summary-item__label">Operazioni oggi:</span>
            <span className="summary-item__value">{history.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-item__label">Ultima operazione:</span>
            <span className="summary-item__value">
              {history.length > 0 ? formatTimestamp(history[0].timestamp) : 'Nessuna'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPanel;