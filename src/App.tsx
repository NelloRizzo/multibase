import React, { useState, useEffect } from 'react';
import BaseSelector from './components/base-selector/BaseSelector';
import NumberDisplay from './components/number-display/NumberDisplay';
import ControlPanel from './components/control-panel/ControlPanel';
import ConversionTable from './components/conversion-table/ConversionTable';
import HistoryPanel from './components/history-panel/HistoryPanel';
import AutoCounter from './components/auto-counter/AutoCounter';

import { NumberConverter } from './utils/numberConverter';
import { ConversionHistory, NumericBase, OperationType } from './types';
import './App.scss';

const App: React.FC = () => {
  const [currentBase, setCurrentBase] = useState<NumericBase>(10);
  const [currentValue, setCurrentValue] = useState<number>(0);
  const [conversionHistory, setConversionHistory] = useState<ConversionHistory[]>([]);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [showDetails, setShowDetails] = useState<boolean>(true);
  const [autoCounterTarget, setAutoCounterTarget] = useState<number>(100);
  const [autoCounterSpeed, setAutoCounterSpeed] = useState<number>(150);
  // Inizializza il convertitore
  const converter = new NumberConverter();

  // Aggiorna la storia quando cambia il valore
  useEffect(() => {
    if (conversionHistory.length === 0 && currentValue === 0) {
      // Salva il valore iniziale
      addToHistory(0, 0, 'init');
    }
  }, []);

  const addToHistory = (oldValue: number, newValue: number, operation: OperationType) => {
    const historyEntry: ConversionHistory = {
      id: Date.now(),
      timestamp: new Date(),
      oldValue,
      newValue,
      base: currentBase,
      operation: operation,
      representations: {
        binary: converter.convert(newValue, 2),
        octal: converter.convert(newValue, 8),
        decimal: converter.convert(newValue, 10),
        hexadecimal: converter.convert(newValue, 16)
      }
    };

    setConversionHistory(prev => [historyEntry, ...prev.slice(0, 9)]); // Mantieni solo ultimi 10
  };

  const handleIncrement = () => {
    if (isAnimating) return;

    const oldValue = currentValue;
    const newValue = currentValue + 1;

    setIsAnimating(true);
    setCurrentValue(newValue);
    addToHistory(oldValue, newValue, 'increment');

    setTimeout(() => setIsAnimating(false), 600);
  };

  const handleDecrement = () => {
    if (isAnimating || currentValue === 0) return;

    const oldValue = currentValue;
    const newValue = currentValue - 1;

    setIsAnimating(true);
    setCurrentValue(newValue);
    addToHistory(oldValue, newValue, 'decrement');

    setTimeout(() => setIsAnimating(false), 600);
  };

  const handleBaseChange = (newBase: NumericBase) => {
    if (newBase !== currentBase) {
      setCurrentBase(newBase);
      // Aggiungi alla storia il cambio base
      addToHistory(currentValue, currentValue, `base-change-${newBase}` as OperationType);
    }
  };

  const handleValueChange = (newValue: number) => {
    if (isAnimating) return;

    const oldValue = currentValue;

    setIsAnimating(true);
    setCurrentValue(newValue);
    addToHistory(oldValue, newValue, 'manual-input');

    setTimeout(() => setIsAnimating(false), 600);
  };

  const handleReset = () => {
    if (isAnimating) return;

    const oldValue = currentValue;

    setIsAnimating(true);
    setCurrentValue(0);
    addToHistory(oldValue, 0, 'reset');

    setTimeout(() => setIsAnimating(false), 600);
  };

  // Nuove funzioni per il contatore automatico
  const handleAutoCounterValueChange = (value: number) => {
    const oldValue = currentValue;
    setCurrentValue(value);

    // Aggiungi alla storia solo se il valore è cambiato significativamente
    // per evitare di riempire la storia con ogni incremento
    if (value % 10 === 0 || value === autoCounterTarget) {
      addToHistory(oldValue, value, 'auto-counter');
    }
  };

  const handleAutoCounterComplete = () => {
    // Aggiungi una voce finale quando il contatore completa
    addToHistory(currentValue, autoCounterTarget, 'auto-counter');
    console.log('Contatore automatico completato!');
  };

  const handleSetAutoCounterTarget = (target: number) => {
    setAutoCounterTarget(target);
  };

  const getCurrentNumberRepresentation = (): string => {
    return converter.convert(currentValue, currentBase);
  };

  const getAllRepresentations = () => {
    return {
      binary: converter.convert(currentValue, 2),
      octal: converter.convert(currentValue, 8),
      decimal: converter.convert(currentValue, 10),
      hexadecimal: converter.convert(currentValue, 16)
    };
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="header__content">
            <h1 className="header__title">🔢 Visualizzatore Basi Numeriche</h1>
            <div className="header__actions">
              <button
                className="btn btn--outline btn--sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? 'Nascondi Dettagli' : 'Mostra Dettagli'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="grid grid--sidebar">
            {/* Colonna principale */}
            <div className="main-column">
              {/* Pannello controllo base */}
              <BaseSelector
                currentBase={currentBase}
                onBaseChange={handleBaseChange}
                availableBases={[2, 8, 10, 16]}
              />

              <AutoCounter
                initialValue={0}
                targetValue={autoCounterTarget}
                base={currentBase}
                speed={150}
                onValueChange={handleAutoCounterValueChange}
                onComplete={handleAutoCounterComplete}
                onTargetChange={setAutoCounterTarget}
                onSpeedChange={setAutoCounterSpeed}
              />
              {/* Display numero */}
              <NumberDisplay
                value={getCurrentNumberRepresentation()}
                base={currentBase}
                isAnimating={isAnimating}
                decimalValue={currentValue}
              />

              {/* Pannello controlli */}
              <ControlPanel
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onReset={handleReset}
                currentValue={currentValue}
                onValueChange={handleValueChange}
                isAnimating={isAnimating}
                maxValue={1023} // Limite ragionevole per visualizzazione
              />
              {/* Tabella conversioni */}
              {showDetails && (
                <ConversionTable
                  representations={getAllRepresentations()}
                  currentBase={currentBase}
                />
              )}
            </div>

            {/* Sidebar */}
            <div className="sidebar">
              {/* Storico */}
              <HistoryPanel
                history={conversionHistory}
                currentBase={currentBase}
              />

              {/* Istruzioni */}
              {showDetails && (
                <div className="card">
                  <div className="card__header">
                    <h3 className="card__title">ℹ️ Come Funziona</h3>
                  </div>
                  <div className="card__body">
                    <p>
                      <strong>Basi numeriche:</strong> Ogni base usa simboli diversi:
                    </p>
                    <ul>
                      <li><strong>Binario (2):</strong> 0, 1</li>
                      <li><strong>Ottale (8):</strong> 0-7</li>
                      <li><strong>Decimale (10):</strong> 0-9</li>
                      <li><strong>Esadecimale (16):</strong> 0-9, A-F</li>
                    </ul>
                    <p>
                      Usa i pulsanti +1/-1 per vedere come cambiano i numeri tra le diverse basi.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer__content">
            <p>Visualizzatore Basi Numeriche - Creato con React & TypeScript</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;