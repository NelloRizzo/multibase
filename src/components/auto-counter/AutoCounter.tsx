import React, { useState, useEffect, useCallback } from 'react';
import { NumericBase } from '../../types';
import { NumberConverter } from '../../utils/numberConverter';
import './AutoCounter.scss';

export interface AutoCounterProps {
  initialValue?: number;
  targetValue: number;
  base: NumericBase;
  speed?: number;
  onValueChange?: (value: number) => void;
  onComplete?: () => void;
  onTargetChange?: (target: number) => void;
  onSpeedChange?: (speed: number) => void;
}

const AutoCounter: React.FC<AutoCounterProps> = ({
  initialValue = 0,
  targetValue,
  base,
  speed = 100,
  onValueChange,
  onComplete,
  onTargetChange,
  onSpeedChange
}) => {
  const [currentValue, setCurrentValue] = useState<number>(initialValue);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [changedDigits, setChangedDigits] = useState<number[]>([]);
  const [localTarget, setLocalTarget] = useState<number>(targetValue);
  const [localSpeed, setLocalSpeed] = useState<number>(speed);
  
  const converter = new NumberConverter();

  const formatNumber = useCallback((value: number, numBase: NumericBase): string => {
    const str = converter.convert(value, numBase);
    switch (numBase) {
      case 2:
        return str.replace(/(.{4})(?=.)/g, '$1 ');
      case 8:
        return str.replace(/(.{3})(?=.)/g, '$1 ');
      case 16:
        return str.replace(/(.{2})(?=.)/g, '$1 ').toUpperCase();
      case 10:
        return value.toLocaleString();
      default:
        return str;
    }
  }, [converter]);

  // Funzioni per incremento/decremento manuale
  const handleManualIncrement = () => {
    if (isRunning) return;
    
    const newValue = currentValue + 1;
    updateValueWithAnimation(currentValue, newValue);
  };

  const handleManualDecrement = () => {
    if (isRunning || currentValue <= 0) return;
    
    const newValue = currentValue - 1;
    updateValueWithAnimation(currentValue, newValue);
  };

  const updateValueWithAnimation = (oldValue: number, newValue: number) => {
    // Calcola quali cifre sono cambiate
    const oldStr = formatNumber(oldValue, base).replace(/\s/g, '');
    const newStr = formatNumber(newValue, base).replace(/\s/g, '');
    const newChangedDigits: number[] = [];
    
    const maxLength = Math.max(oldStr.length, newStr.length);
    for (let i = 0; i < maxLength; i++) {
      const oldChar = oldStr[oldStr.length - 1 - i] || '0';
      const newChar = newStr[newStr.length - 1 - i] || '0';
      if (oldChar !== newChar) {
        newChangedDigits.push(i);
      }
    }
    
    setChangedDigits(newChangedDigits);
    setCurrentValue(newValue);
    
    if (onValueChange) {
      onValueChange(newValue);
    }
    
    // Reset delle cifre cambiate dopo un breve delay
    setTimeout(() => {
      setChangedDigits([]);
    }, 300);
  };

  const startCounter = useCallback(() => {
    if (isRunning) return;
    
    setIsRunning(true);
    setCurrentValue(initialValue);
  }, [initialValue, isRunning]);

  const stopCounter = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resetCounter = useCallback(() => {
    setIsRunning(false);
    setCurrentValue(initialValue);
    setChangedDigits([]);
  }, [initialValue]);

  // Gestione cambiamenti target e speed
  const handleTargetChange = (newTarget: number) => {
    setLocalTarget(newTarget);
    if (onTargetChange) {
      onTargetChange(newTarget);
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setLocalSpeed(newSpeed);
    if (onSpeedChange) {
      onSpeedChange(newSpeed);
    }
  };

  // Effetto per l'animazione del contatore automatico
  useEffect(() => {
    if (!isRunning || currentValue >= localTarget) {
      if (isRunning && currentValue >= localTarget && onComplete) {
        onComplete();
        setIsRunning(false);
      }
      return;
    }

    const interval = setInterval(() => {
      setCurrentValue(prev => {
        const newValue = prev + 1;
        updateValueWithAnimation(prev, newValue);
        return newValue;
      });
    }, localSpeed);

    return () => clearInterval(interval);
  }, [isRunning, currentValue, localTarget, base, localSpeed, onValueChange, onComplete, formatNumber]);

  const currentDisplay = formatNumber(currentValue, base);
  const targetDisplay = formatNumber(localTarget, base);
  const progress = localTarget > initialValue ? 
    ((currentValue - initialValue) / (localTarget - initialValue)) * 100 : 0;

  return (
    <div className="auto-counter card">
      <div className="card__header">
        <h3 className="card__title">⚡ Contatore Automatico</h3>
        <div className="auto-counter__status">
          <span className={`status-indicator ${isRunning ? 'status-indicator--running' : 'status-indicator--stopped'}`}>
            {isRunning ? '▶️ In esecuzione' : '⏸️ Fermo'}
          </span>
        </div>
      </div>

      <div className="card__body">
        {/* Display del contatore con stile sveglia */}
        <div className="auto-counter__display digital-clock">
          <div className="digital-digits">
            {currentDisplay.split('').map((char, index) => {
              if (char === ' ') {
                return (
                  <span key={index} className="digit-separator">
                    &nbsp;
                  </span>
                );
              }

              const digitIndex = currentDisplay.slice(0, index).replace(/\s/g, '').length;
              const digitsFromEnd = currentDisplay.slice(index + 1).replace(/\s/g, '').length;
              const isChanged = changedDigits.includes(digitsFromEnd);

              return (
                <div
                  key={index}
                  className={`digit-container ${
                    isChanged ? 'digit-container--changing' : ''
                  }`}
                >
                  <div className="digit-digit">
                    {char}
                  </div>
                  <div className="digit-overlay digit-overlay--top"></div>
                  <div className="digit-overlay digit-overlay--bottom"></div>
                </div>
              );
            })}
          </div>
          <div className="counter-labels">
            <span className="counter-label">Valore corrente</span>
            <span className="counter-target">Target: {targetDisplay}</span>
          </div>
        </div>

        {/* Barra di progresso */}
        <div className="auto-counter__progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <div className="progress-info">
            <span>{currentValue.toLocaleString()}</span>
            <span>{progress.toFixed(1)}%</span>
            <span>{localTarget.toLocaleString()}</span>
          </div>
        </div>

        {/* Pulsanti manuali */}
        <div className="auto-counter__manual-controls">
          <div className="manual-buttons">
            <button
              className="btn btn--outline manual-btn manual-btn--decrement"
              onClick={handleManualDecrement}
              disabled={isRunning || currentValue <= 0}
            >
              <span className="manual-btn-icon">-1</span>
              <span className="manual-btn-label">Decrementa</span>
            </button>
            
            <button
              className="btn btn--outline manual-btn manual-btn--increment"
              onClick={handleManualIncrement}
              disabled={isRunning}
            >
              <span className="manual-btn-icon">+1</span>
              <span className="manual-btn-label">Incrementa</span>
            </button>
          </div>
        </div>

        {/* Controlli Target e Velocità */}
        <div className="auto-counter__settings">
          <div className="setting-group">
            <label htmlFor="target-input" className="setting-label">
              Target:
            </label>
            <input
              id="target-input"
              type="number"
              min="1"
              max="10000"
              value={localTarget}
              onChange={(e) => handleTargetChange(parseInt(e.target.value) || 100)}
              className="setting-input"
              disabled={isRunning}
            />
          </div>
          
          <div className="setting-group">
            <label htmlFor="speed-range" className="setting-label">
              Velocità: {localSpeed}ms
            </label>
            <input
              id="speed-range"
              type="range"
              min="50"
              max="1000"
              step="50"
              value={localSpeed}
              onChange={(e) => handleSpeedChange(parseInt(e.target.value))}
              className="setting-slider"
              disabled={isRunning}
            />
          </div>
        </div>

        {/* Controlli automatici */}
        <div className="auto-counter__controls">
          <div className="control-buttons">
            <button
              className={`btn ${isRunning ? 'btn--accent' : 'btn--secondary'}`}
              onClick={isRunning ? stopCounter : startCounter}
              disabled={currentValue >= localTarget && isRunning}
            >
              {isRunning ? '⏸️ Ferma' : '▶️ Avvia'}
            </button>
            
            <button
              className="btn btn--outline"
              onClick={resetCounter}
              disabled={currentValue === initialValue}
            >
              🔄 Reset
            </button>
          </div>
        </div>

        {/* Informazioni */}
        <div className="auto-counter__info">
          <div className="info-item">
            <span className="info-label">Base:</span>
            <span className="info-value">{base}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Incremento:</span>
            <span className="info-value">+1 per step</span>
          </div>
          <div className="info-item">
            <span className="info-label">Step rimanenti:</span>
            <span className="info-value">
              {Math.max(0, localTarget - currentValue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutoCounter;