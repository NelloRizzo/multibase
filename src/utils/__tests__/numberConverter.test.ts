// src/utils/__tests__/numberConverter.test.ts
import { NumberConverter } from '../numberConverter';

describe('NumberConverter', () => {
  let converter: NumberConverter;

  beforeEach(() => {
    converter = new NumberConverter();
  });

  describe('convert', () => {
    it('dovrebbe convertire correttamente i numeri in base 2', () => {
      expect(converter.convert(5, 2)).toBe('101');
      expect(converter.convert(10, 2)).toBe('1010');
      expect(converter.convert(0, 2)).toBe('0');
    });

    it('dovrebbe convertire correttamente i numeri in base 8', () => {
      expect(converter.convert(8, 8)).toBe('10');
      expect(converter.convert(63, 8)).toBe('77');
    });

    it('dovrebbe convertire correttamente i numeri in base 16', () => {
      expect(converter.convert(15, 16)).toBe('F');
      expect(converter.convert(255, 16)).toBe('FF');
      expect(converter.convert(170, 16)).toBe('AA');
    });

    it('dovrebbe lanciare errore per base non valida', () => {
      expect(() => converter.convert(5, 3)).toThrow();
    });
  });

  describe('parse', () => {
    it('dovrebbe parsare correttamente i numeri binari', () => {
      expect(converter.parse('1010', 2)).toBe(10);
      expect(converter.parse('1111', 2)).toBe(15);
    });

    it('dovrebbe parsare correttamente i numeri esadecimali', () => {
      expect(converter.parse('FF', 16)).toBe(255);
      expect(converter.parse('A1', 16)).toBe(161);
    });

    it('dovrebbe gestire spazi nella formattazione', () => {
      expect(converter.parse('1010 1010', 2)).toBe(170);
      expect(converter.parse('1A F3', 16)).toBe(0x1AF3);
    });
  });

  describe('isValidNumber', () => {
    it('dovrebbe validare correttamente i numeri binari', () => {
      expect(converter.isValidNumber('1010', 2)).toBe(true);
      expect(converter.isValidNumber('1020', 2)).toBe(false);
    });

    it('dovrebbe validare correttamente i numeri esadecimali', () => {
      expect(converter.isValidNumber('ABC', 16)).toBe(true);
      expect(converter.isValidNumber('XYZ', 16)).toBe(false);
    });
  });
});