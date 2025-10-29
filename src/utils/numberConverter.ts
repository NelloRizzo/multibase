// src/utils/numberConverter.ts

export interface ConversionResult {
  value: string;
  isValid: boolean;
  error?: string;
}

export interface BaseInfo {
  name: string;
  symbols: string;
  description: string;
  color: string;
}

export class NumberConverter {
  private static readonly BASE_INFO: { [key: number]: BaseInfo } = {
    2: {
      name: 'Binario',
      symbols: '0-1',
      description: 'Sistema numerico in base 2, utilizzato nell\'informatica',
      color: '#e74c3c'
    },
    8: {
      name: 'Ottale',
      symbols: '0-7',
      description: 'Sistema numerico in base 8',
      color: '#f39c12'
    },
    10: {
      name: 'Decimale',
      symbols: '0-9',
      description: 'Sistema numerico in base 10, quello di uso comune',
      color: '#3498db'
    },
    16: {
      name: 'Esadecimale',
      symbols: '0-9, A-F',
      description: 'Sistema numerico in base 16, ampiamente usato in informatica',
      color: '#9b59b6'
    }
  };

  /**
   * Converte un numero da una base a un'altra
   */
  convert(value: number, toBase: number): string {
    if (!this.isValidBase(toBase)) {
      throw new Error(`Base non valida: ${toBase}. Le basi supportate sono: 2, 8, 10, 16`);
    }

    if (!Number.isInteger(value) || value < 0) {
      throw new Error(`Il valore deve essere un numero intero non negativo: ${value}`);
    }

    try {
      if (toBase === 10) {
        return value.toString();
      }

      let result = '';
      let currentValue = value;

      // Caso speciale per lo zero
      if (currentValue === 0) {
        return '0';
      }

      // Conversione per basi diverse da 10
      while (currentValue > 0) {
        const remainder = currentValue % toBase;
        result = this.digitToSymbol(remainder, toBase) + result;
        currentValue = Math.floor(currentValue / toBase);
      }

      return result;
    } catch (error) {
      throw new Error(`Errore nella conversione: ${error instanceof Error ? error.message : error}`);
    }
  }

  /**
   * Converte una stringa in una base specifica in numero decimale
   */
  parse(value: string, fromBase: number): number {
    if (!this.isValidBase(fromBase)) {
      throw new Error(`Base non valida: ${fromBase}. Le basi supportate sono: 2, 8, 10, 16`);
    }

    if (!this.isValidNumber(value, fromBase)) {
      throw new Error(`Valore non valido per la base ${fromBase}: ${value}`);
    }

    try {
      // Rimuovi spazi e converti in maiuscolo per esadecimale
      const cleanValue = value.replace(/\s/g, '').toUpperCase();

      if (fromBase === 10) {
        return parseInt(cleanValue, 10);
      }

      let result = 0;
      const digits = cleanValue.split('').reverse();

      for (let i = 0; i < digits.length; i++) {
        const digitValue = this.symbolToDigit(digits[i], fromBase);
        result += digitValue * Math.pow(fromBase, i);
      }

      return result;
    } catch (error) {
      throw new Error(`Errore nel parsing: ${error instanceof Error ? error.message : error}`);
    }
  }

  /**
   * Converte un numero tra diverse basi
   */
  convertBetweenBases(value: string, fromBase: number, toBase: number): ConversionResult {
    try {
      // Prima converti in decimale
      const decimalValue = this.parse(value, fromBase);
      
      // Poi converti nella base di destinazione
      const result = this.convert(decimalValue, toBase);
      
      return {
        value: result,
        isValid: true
      };
    } catch (error) {
      return {
        value: '',
        isValid: false,
        error: error instanceof Error ? error.message : 'Errore di conversione sconosciuto'
      };
    }
  }

  /**
   * Verifica se un numero è valido per una data base
   */
  isValidNumber(value: string, base: number): boolean {
    if (!this.isValidBase(base)) {
      return false;
    }

    const cleanValue = value.replace(/\s/g, '').toUpperCase();
    
    if (cleanValue === '') {
      return false;
    }

    // Pattern di validazione per ogni base
    const patterns: { [key: number]: RegExp } = {
      2: /^[01]+$/,
      8: /^[0-7]+$/,
      10: /^[0-9]+$/,
      16: /^[0-9A-F]+$/
    };

    return patterns[base].test(cleanValue);
  }

  /**
   * Ottiene informazioni su una base specifica
   */
  getBaseInfo(base: number): BaseInfo {
    const info = NumberConverter.BASE_INFO[base];
    if (!info) {
      return {
        name: `Base ${base}`,
        symbols: '?',
        description: 'Base numerica non supportata',
        color: '#7f8c8d'
      };
    }
    return info;
  }

  /**
   * Restituisce tutte le basi supportate
   */
  getSupportedBases(): number[] {
    return Object.keys(NumberConverter.BASE_INFO).map(Number);
  }

  /**
   * Formatta un numero con spazi per migliorare la leggibilità
   */
  formatWithSpaces(value: string, base: number): string {
    const cleanValue = value.replace(/\s/g, '');
    
    switch (base) {
      case 2:
        // Gruppi di 4 bit
        return cleanValue.replace(/(.{4})(?=.)/g, '$1 ');
      case 8:
        // Gruppi di 3 cifre
        return cleanValue.replace(/(.{3})(?=.)/g, '$1 ');
      case 10:
        // Separatori delle migliaia
        return parseInt(cleanValue).toLocaleString();
      case 16:
        // Gruppi di 2 cifre
        return cleanValue.replace(/(.{2})(?=.)/g, '$1 ').toUpperCase();
      default:
        return value;
    }
  }

  /**
   * Calcola il numero di bit necessari per rappresentare un numero
   */
  calculateBitLength(value: number): number {
    if (value === 0) return 1;
    return Math.floor(Math.log2(value)) + 1;
  }

  /**
   * Calcola il numero di byte necessari per rappresentare un numero
   */
  calculateByteBoundary(value: number): string {
    const bits = this.calculateBitLength(value);
    
    if (bits <= 8) return '1 byte';
    if (bits <= 16) return '2 bytes';
    if (bits <= 32) return '4 bytes';
    if (bits <= 64) return '8 bytes';
    return 'Più di 8 bytes';
  }

  /**
   * Converte tutte le rappresentazioni di un numero
   */
  getAllRepresentations(value: number): { [key: number]: string } {
    const bases = this.getSupportedBases();
    const representations: { [key: number]: string } = {};

    for (const base of bases) {
      representations[base] = this.convert(value, base);
    }

    return representations;
  }

  /**
   * Converte tutte le rappresentazioni con formattazione
   */
  getAllFormattedRepresentations(value: number): { [key: number]: string } {
    const representations = this.getAllRepresentations(value);
    const formatted: { [key: number]: string } = {};

    for (const [base, repr] of Object.entries(representations)) {
      const baseNum = parseInt(base);
      formatted[baseNum] = this.formatWithSpaces(repr, baseNum);
    }

    return formatted;
  }

  /**
   * Verifica se una base è supportata
   */
  private isValidBase(base: number): boolean {
    return base in NumberConverter.BASE_INFO;
  }

  /**
   * Converte una cifra in simbolo per la base specificata
   */
  private digitToSymbol(digit: number, base: number): string {
    if (digit < 0 || digit >= base) {
      throw new Error(`Cifra ${digit} non valida per la base ${base}`);
    }

    if (digit < 10) {
      return digit.toString();
    }

    // Per basi > 10, usa le lettere
    return String.fromCharCode(65 + (digit - 10)); // A, B, C, ...
  }

  /**
   * Converte un simbolo in cifra per la base specificata
   */
  private symbolToDigit(symbol: string, base: number): number {
    const upperSymbol = symbol.toUpperCase();
    
    if (/[0-9]/.test(upperSymbol)) {
      const value = parseInt(upperSymbol, 10);
      if (value >= base) {
        throw new Error(`Simbolo ${symbol} non valido per la base ${base}`);
      }
      return value;
    }

    if (/[A-F]/.test(upperSymbol)) {
      const value = upperSymbol.charCodeAt(0) - 55; // A=10, B=11, ...
      if (value >= base) {
        throw new Error(`Simbolo ${symbol} non valido per la base ${base}`);
      }
      return value;
    }

    throw new Error(`Simbolo non riconosciuto: ${symbol}`);
  }

  /**
   * Calcola il valore massimo rappresentabile con un certo numero di cifre
   */
  getMaxValueForDigits(digits: number, base: number): number {
    return Math.pow(base, digits) - 1;
  }

  /**
   * Calcola il numero minimo di cifre necessarie per rappresentare un valore
   */
  getMinDigitsForValue(value: number, base: number): number {
    if (value === 0) return 1;
    return Math.floor(Math.log(value) / Math.log(base)) + 1;
  }

  /**
   * Verifica se un'operazione causerebbe overflow
   */
  wouldCauseOverflow(currentValue: number, operation: 'increment' | 'decrement', maxValue?: number): boolean {
    const effectiveMaxValue = maxValue || Number.MAX_SAFE_INTEGER;
    
    if (operation === 'increment') {
      return currentValue >= effectiveMaxValue;
    } else {
      return currentValue <= 0;
    }
  }

  /**
   * Genera una tabella di conversione per un range di valori
   */
  generateConversionTable(start: number, end: number, step: number = 1): Array<{
    decimal: number;
    binary: string;
    octal: string;
    hexadecimal: string;
  }> {
    const table = [];
    
    for (let i = start; i <= end; i += step) {
      table.push({
        decimal: i,
        binary: this.convert(i, 2),
        octal: this.convert(i, 8),
        hexadecimal: this.convert(i, 16)
      });
    }
    
    return table;
  }
}

// Esporta un'istanza singleton per uso generale
export const numberConverter = new NumberConverter();