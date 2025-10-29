import React, { useState } from 'react';
import './ControlPanel.scss';

export interface ControlPanelProps {
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
  onValueChange: (value: number) => void;
  currentValue: number;
  isAnimating: boolean;
  maxValue?: number;
  minValue?: number;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  onIncrement,
  onDecrement,
  onReset,
  onValueChange,
  currentValue,
  isAnimating,
  maxValue = 1023,
  minValue = 0
}) => {
  const [customValue, setCustomValue] = useState<string>('');
  const [stepSize, setStepSize] = useState<number>(1);

  const handleIncrement = () => {
    if (!isAnimating && currentValue < maxValue) {
      onIncrement();
    }
  };

  const handleDecrement = () => {
    if (!isAnimating && currentValue > minValue) {
      onDecrement();
    }
  };

  const handleReset = () => {
    if (!isAnimating) {
      onReset();
    }
  };

  const handleCustomValueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAnimating && customValue.trim()) {
      const newValue = parseInt(customValue, 10);
      if (!isNaN(newValue) && newValue >= minValue && newValue <= maxValue) {
        onValueChange(newValue);
        setCustomValue('');
      }
    }
  };

  const handleStepChange = (newStep: number) => {
    setStepSize(newStep);
  };

  const handleQuickIncrement = () => {
    if (!isAnimating && currentValue + stepSize <= maxValue) {
      // Simula incrementi multipli
      for (let i = 0; i < stepSize; i++) {
        setTimeout(() => {
          if (currentValue + i < maxValue) {
            onIncrement();
          }
        }, i * 100);
      }
    }
  };

  const handleQuickDecrement = () => {
    if (!isAnimating && currentValue - stepSize >= minValue) {
      // Simula decrementi multipli
      for (let i = 0; i < stepSize; i++) {
        setTimeout(() => {
          if (currentValue - i > minValue) {
            onDecrement();
          }
        }, i * 100);
      }
    }
  };

  const stepOptions = [1, 2, 5, 10, 16, 32, 64, 100];

  return (
    <div className="control-panel card">
      <div className="card__header">
        <h2 className="card__title">🎮 Controlli</h2>
      </div>

      <div className="card__body">
        {/* Controlli principali +1/-1 */}
        <div className="control-group">
          <h3 className="control-group__title">Controllo Manuale</h3>
          <div className="control-buttons">
            <button
              className={`btn btn--accent btn--lg control-button ${
                isAnimating || currentValue <= minValue ? 'control-button--disabled' : ''
              }`}
              onClick={handleDecrement}
              disabled={isAnimating || currentValue <= minValue}
              aria-label="Decrementa di uno"
            >
              <span className="control-button__icon">-1</span>
              <span className="control-button__label">Decrementa</span>
            </button>

            <div className="value-display">
              <span className="value-display__current">{currentValue}</span>
              <span className="value-display__label">Valore Corrente</span>
            </div>

            <button
              className={`btn btn--secondary btn--lg control-button ${
                isAnimating || currentValue >= maxValue ? 'control-button--disabled' : ''
              }`}
              onClick={handleIncrement}
              disabled={isAnimating || currentValue >= maxValue}
              aria-label="Incrementa di uno"
            >
              <span className="control-button__icon">+1</span>
              <span className="control-button__label">Incrementa</span>
            </button>
          </div>
        </div>

        {/* Selezione step size */}
        <div className="control-group">
          <h3 className="control-group__title">Dimensione Step</h3>
          <div className="step-controls">
            <div className="step-buttons">
              {stepOptions.map(step => (
                <button
                  key={step}
                  className={`btn btn--outline btn--sm step-button ${
                    stepSize === step ? 'step-button--active' : ''
                  }`}
                  onClick={() => handleStepChange(step)}
                  disabled={isAnimating}
                >
                  {step}
                </button>
              ))}
            </div>
            
            <div className="quick-controls">
              <button
                className={`btn btn--outline control-button ${
                  isAnimating || currentValue - stepSize < minValue ? 'control-button--disabled' : ''
                }`}
                onClick={handleQuickDecrement}
                disabled={isAnimating || currentValue - stepSize < minValue}
              >
                -{stepSize}
              </button>
              
              <span className="quick-controls__label">Step: {stepSize}</span>
              
              <button
                className={`btn btn--outline control-button ${
                  isAnimating || currentValue + stepSize > maxValue ? 'control-button--disabled' : ''
                }`}
                onClick={handleQuickIncrement}
                disabled={isAnimating || currentValue + stepSize > maxValue}
              >
                +{stepSize}
              </button>
            </div>
          </div>
        </div>

        {/* Input valore personalizzato */}
        <div className="control-group">
          <h3 className="control-group__title">Valore Personalizzato</h3>
          <form onSubmit={handleCustomValueSubmit} className="custom-value-form">
            <div className="form__group">
              <label htmlFor="custom-value" className="form__label">
                Imposta valore (0 - {maxValue}):
              </label>
              <div className="custom-value-input">
                <input
                  id="custom-value"
                  type="number"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  min={minValue}
                  max={maxValue}
                  className="form__control"
                  placeholder={`Inserisci un numero tra ${minValue} e ${maxValue}`}
                  disabled={isAnimating}
                />
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={isAnimating || !customValue.trim()}
                >
                  Imposta
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Controlli aggiuntivi */}
        <div className="control-group">
          <h3 className="control-group__title">Controlli Rapidi</h3>
          <div className="quick-actions">
            <button
              className="btn btn--outline"
              onClick={() => onValueChange(0)}
              disabled={isAnimating || currentValue === 0}
            >
              Zero
            </button>
            
            <button
              className="btn btn--outline"
              onClick={() => onValueChange(1)}
              disabled={isAnimating || currentValue === 1}
            >
              Uno
            </button>
            
            <button
              className="btn btn--outline"
              onClick={() => onValueChange(255)}
              disabled={isAnimating || currentValue === 255}
            >
              255 (Byte)
            </button>
            
            <button
              className="btn btn--outline"
              onClick={() => onValueChange(1023)}
              disabled={isAnimating || currentValue === 1023}
            >
              1023 (Max)
            </button>
          </div>
        </div>

        {/* Reset */}
        <div className="control-group">
          <div className="reset-control">
            <button
              className={`btn btn--accent reset-button ${
                isAnimating || currentValue === 0 ? 'reset-button--disabled' : ''
              }`}
              onClick={handleReset}
              disabled={isAnimating || currentValue === 0}
            >
              🔄 Reset a Zero
            </button>
          </div>
        </div>

        {/* Informazioni stato */}
        <div className="status-info">
          <div className="status-item">
            <span className="status-item__label">Stato:</span>
            <span className={`status-item__value ${
              isAnimating ? 'status-item__value--animating' : 'status-item__value--ready'
            }`}>
              {isAnimating ? 'Animazione in corso...' : 'Pronto'}
            </span>
          </div>
          <div className="status-item">
            <span className="status-item__label">Limiti:</span>
            <span className="status-item__value">
              {minValue} - {maxValue}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;