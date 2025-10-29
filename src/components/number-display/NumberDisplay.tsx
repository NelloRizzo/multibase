import React, { useState, useEffect } from 'react';
import './NumberDisplay.scss';

export interface NumberDisplayProps {
  value: string;
  base: number;
  isAnimating?: boolean;
  decimalValue: number;
}

const NumberDisplay: React.FC<NumberDisplayProps> = ({
  value,
  base,
  isAnimating = false,
  decimalValue
}) => {
  const [previousValue, setPreviousValue] = useState<string>(value);
  const [changedDigits, setChangedDigits] = useState<number[]>([]);
  const [displayValue, setDisplayValue] = useState<string>(value);

  // Calcola quali cifre sono cambiate
  useEffect(() => {
    if (value !== previousValue) {
      const newChangedDigits: number[] = [];
      const maxLength = Math.max(value.length, previousValue.length);
      
      for (let i = 0; i < maxLength; i++) {
        const newChar = value[value.length - 1 - i] || '0';
        const oldChar = previousValue[previousValue.length - 1 - i] || '0';
        
        if (newChar !== oldChar) {
          newChangedDigits.push(i);
        }
      }
      
      setChangedDigits(newChangedDigits);
      setPreviousValue(value);
      
      // Reset dei digit cambiati dopo l'animazione
      const timer = setTimeout(() => {
        setChangedDigits([]);
      }, 600);
      
      return () => clearTimeout(timer);
    }
  }, [value, previousValue]);

  // Gestione animazione del valore
  useEffect(() => {
    if (isAnimating) {
      setDisplayValue(value);
    }
  }, [value, isAnimating]);

  const getBaseColor = (baseNumber: number): string => {
    const colors: { [key: number]: string } = {
      2: '#e74c3c',  // Rosso per binario
      8: '#f39c12',  // Arancione per ottale
      10: '#3498db', // Blu per decimale
      16: '#9b59b6'  // Viola per esadecimale
    };
    return colors[baseNumber] || '#3498db'; // Default al blu invece di $primary-color
  };

  const getBaseName = (baseNumber: number): string => {
    const names: { [key: number]: string } = {
      2: 'Binario',
      8: 'Ottale',
      10: 'Decimale',
      16: 'Esadecimale'
    };
    return names[baseNumber] || `Base ${baseNumber}`;
  };

  const formatNumberWithSpaces = (numStr: string, baseNum: number): string => {
    // Rimuovi eventuali spazi esistenti
    const cleanStr = numStr.replace(/\s/g, '');
    
    // Aggiunge spazi per migliorare la leggibilità
    switch (baseNum) {
      case 2: // Binario: gruppi di 4 bit
        return cleanStr.replace(/(.{4})(?=.)/g, '$1 ');
      case 8: // Ottale: gruppi di 3 cifre
        return cleanStr.replace(/(.{3})(?=.)/g, '$1 ');
      case 16: // Esadecimale: gruppi di 2 cifre
        return cleanStr.replace(/(.{2})(?=.)/g, '$1 ');
      case 10: // Decimale: gruppi di 3 cifre
        return cleanStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      default:
        return cleanStr;
    }
  };

  const calculateDigitValues = (numStr: string, baseNum: number): number[] => {
    // Calcola il valore di ogni cifra nella sua posizione
    const cleanStr = numStr.replace(/\s/g, '');
    return cleanStr.split('').map((digit, index, array) => {
      const position = array.length - 1 - index;
      const digitValue = parseInt(digit, baseNum);
      return digitValue * Math.pow(baseNum, position);
    });
  };

  const digitValues = calculateDigitValues(value, base);
  const formattedValue = formatNumberWithSpaces(value, base);

  return (
    <div className="number-display-container card">
      <div className="card__header">
        <div className="number-display__header">
          <h2 className="number-display__title">
            <span 
              className="number-display__base-indicator"
              style={{ color: getBaseColor(base) }}
            >
              {getBaseName(base)}
            </span>
            <span className="number-display__base-value">(Base {base})</span>
          </h2>
          <div className="number-display__decimal-value">
            Valore decimale: <strong>{decimalValue.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="card__body">
        {/* Display principale del numero */}
        <div className={`number-display ${isAnimating ? 'number-display--animating' : ''}`}>
          <div className="number-display__value">
            {formattedValue.split('').map((char, index) => {
              if (char === ' ') {
                return (
                  <span key={index} className="number-display__separator">
                    &nbsp;
                  </span>
                );
              }

              // Calcola l'indice del digit (ignorando gli spazi)
              const digitIndex = formattedValue.slice(0, index).replace(/\s/g, '').length;
              const digitsFromEnd = formattedValue.slice(index + 1).replace(/\s/g, '').length;
              const isChanged = changedDigits.includes(digitsFromEnd);
              
              return (
                <span
                  key={index}
                  className={`number-display__digit ${
                    isChanged ? 'number-display__digit--changed' : ''
                  } ${
                    /[A-F]/.test(char) ? 'number-display__digit--hex' : ''
                  }`}
                  style={isChanged ? { 
                    '--highlight-color': getBaseColor(base) 
                  } as React.CSSProperties : {}}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>

        {/* Breakdown del valore per posizione */}
        {value.replace(/\s/g, '').length <= 8 && (
          <div className="number-breakdown">
            <h4 className="number-breakdown__title">Scomposizione del valore:</h4>
            <div className="number-breakdown__grid">
              {value.replace(/\s/g, '').split('').map((digit, index, array) => {
                const position = array.length - 1 - index;
                const positionValue = Math.pow(base, position);
                const digitValue = parseInt(digit, base);
                const totalValue = digitValue * positionValue;
                
                return (
                  <div key={index} className="number-breakdown__item">
                    <div className="number-breakdown__digit">
                      {digit}
                      <sup>{position}</sup>
                    </div>
                    <div className="number-breakdown__calculation">
                      {digit} × {base}<sup>{position}</sup> = {totalValue}
                    </div>
                    <div className="number-breakdown__value">
                      {totalValue}
                    </div>
                  </div>
                );
              }).reverse()}
            </div>
            <div className="number-breakdown__total">
              <strong>Totale: {decimalValue}</strong>
            </div>
          </div>
        )}

        {/* Informazioni aggiuntive */}
        <div className="number-display__info">
          <div className="number-display__info-item">
            <span className="number-display__info-label">Rappresentazione:</span>
            <span className="number-display__info-value">{value}</span>
          </div>
          <div className="number-display__info-item">
            <span className="number-display__info-label">Cifre:</span>
            <span className="number-display__info-value">{value.replace(/\s/g, '').length}</span>
          </div>
          <div className="number-display__info-item">
            <span className="number-display__info-label">Formato:</span>
            <span className="number-display__info-value">
              {getBaseName(base)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NumberDisplay;