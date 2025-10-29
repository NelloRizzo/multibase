// src/types/index.ts

// Tipi per le basi numeriche
export type NumericBase = 2 | 8 | 10 | 16;

export interface BaseInfo {
    value: NumericBase;
    name: string;
    description: string;
    symbol: string;
    color: string;
    digits: string;
}

// Tipi per le rappresentazioni numeriche
export interface NumberRepresentations {
    binary: string;
    octal: string;
    decimal: string;
    hexadecimal: string;
}

export interface FormattedNumberRepresentations {
    binary: string;
    octal: string;
    decimal: string;
    hexadecimal: string;
}

// Tipi per la cronologia
export type OperationType =
    | 'increment'
    | 'decrement'
    | 'reset'
    | 'manual-input'
    | 'init'
    | `base-change-${NumericBase}`
    | `auto-counter`;

export interface ConversionHistory {
    id: number;
    timestamp: Date;
    oldValue: number;
    newValue: number;
    base: NumericBase;
    operation: OperationType;
    representations: NumberRepresentations;
}
export type HistoryEntry = ConversionHistory;

export interface HistoryStats {
    totalOperations: number;
    increments: number;
    decrements: number;
    baseChanges: number;
    lastOperation: Date | null;
}

// Tipi per i componenti
export interface BaseSelectorProps {
    currentBase: NumericBase;
    onBaseChange: (base: NumericBase) => void;
    availableBases?: NumericBase[];
    className?: string;
}

export interface NumberDisplayProps {
    value: string;
    base: NumericBase;
    isAnimating?: boolean;
    decimalValue: number;
    className?: string;
}

export interface ControlPanelProps {
    onIncrement: () => void;
    onDecrement: () => void;
    onReset: () => void;
    onValueChange: (value: number) => void;
    currentValue: number;
    isAnimating: boolean;
    maxValue?: number;
    minValue?: number;
    className?: string;
}

export interface ConversionTableProps {
    representations: NumberRepresentations;
    currentBase: NumericBase;
    className?: string;
}

export interface HistoryPanelProps {
    history: HistoryEntry[];
    currentBase: NumericBase;
    maxEntries?: number;
    onClearHistory?: () => void;
    onRestoreValue?: (value: number) => void;
    className?: string;
}

// Tipi per il NumberConverter
export interface ConversionResult {
    value: string;
    isValid: boolean;
    error?: string;
}

export interface ConversionOptions {
    validateInput?: boolean;
    formatOutput?: boolean;
    maxValue?: number;
}

export interface DigitPosition {
    digit: string;
    position: number;
    value: number;
    totalValue: number;
}

export interface NumberBreakdown {
    original: string;
    base: NumericBase;
    decimalValue: number;
    digits: DigitPosition[];
    total: number;
}

// Tipi per le animazioni
export interface AnimationState {
    isAnimating: boolean;
    type?: 'increment' | 'decrement' | 'base-change' | 'reset';
    duration: number;
}

export interface DigitChange {
    position: number;
    oldDigit: string;
    newDigit: string;
    changed: boolean;
}

// Tipi per la configurazione dell'app
export interface AppConfig {
    maxHistoryEntries: number;
    animationDuration: number;
    maxValue: number;
    minValue: number;
    defaultBase: NumericBase;
    enableAnimations: boolean;
    showDetailsByDefault: boolean;
}

export interface AppState {
    currentBase: NumericBase;
    currentValue: number;
    history: HistoryEntry[];
    config: AppConfig;
    animation: AnimationState;
    ui: {
        showDetails: boolean;
        showHistory: boolean;
        theme: 'light' | 'dark';
    };
}

// Tipi per gli eventi
export interface ValueChangeEvent {
    type: 'increment' | 'decrement' | 'set' | 'reset';
    oldValue: number;
    newValue: number;
    base: NumericBase;
    timestamp: Date;
}

export interface BaseChangeEvent {
    oldBase: NumericBase;
    newBase: NumericBase;
    value: number;
    timestamp: Date;
}

// Tipi per i pulsanti e controlli
export interface ButtonVariant {
    primary: string;
    secondary: string;
    accent: string;
    outline: string;
    ghost: string;
}

export interface ButtonSize {
    sm: string;
    md: string;
    lg: string;
    xl: string;
}

export interface ControlStep {
    value: number;
    label: string;
    description?: string;
}

// Tipi per la formattazione
export interface FormatOptions {
    groupSeparator: boolean;
    groupSize: number;
    uppercase: boolean;
    padZeros: boolean;
    minLength?: number;
}

export interface BaseFormatOptions {
    [key: number]: FormatOptions;
}

// Tipi per i temi
export interface ColorPalette {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: {
        primary: string;
        secondary: string;
        disabled: string;
    };
    border: string;
    error: string;
    warning: string;
    success: string;
    info: string;
}

export interface Theme {
    name: string;
    colors: ColorPalette;
    typography: {
        fontFamily: string;
        fontSize: {
            xs: string;
            sm: string;
            base: string;
            lg: string;
            xl: string;
            xxl: string;
        };
        fontWeight: {
            light: number;
            normal: number;
            medium: number;
            semibold: number;
            bold: number;
        };
    };
    spacing: {
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
        xxl: string;
    };
    borderRadius: {
        sm: string;
        md: string;
        lg: string;
    };
    shadows: {
        sm: string;
        md: string;
        lg: string;
    };
}

// Tipi per le props comuni
export interface CommonProps {
    className?: string;
    style?: React.CSSProperties;
    'data-testid'?: string;
}

export interface WithChildren {
    children: React.ReactNode;
}

// Tipi per le utility functions
export type ValueOf<T> = T[keyof T];

export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// Tipi per i contesti
export interface AppContextType {
    state: AppState;
    dispatch: React.Dispatch<AppAction>;
}

export type AppAction =
    | { type: 'SET_BASE'; payload: NumericBase }
    | { type: 'SET_VALUE'; payload: number }
    | { type: 'INCREMENT' }
    | { type: 'DECREMENT' }
    | { type: 'RESET' }
    | { type: 'ADD_HISTORY_ENTRY'; payload: HistoryEntry }
    | { type: 'CLEAR_HISTORY' }
    | { type: 'SET_ANIMATION'; payload: Partial<AnimationState> }
    | { type: 'TOGGLE_DETAILS' }
    | { type: 'TOGGLE_HISTORY' }
    | { type: 'SET_THEME'; payload: 'light' | 'dark' }
    | { type: 'UPDATE_CONFIG'; payload: DeepPartial<AppConfig> };

// Tipi per i custom hooks
export interface UseNumberConverterReturn {
    convert: (value: number, toBase: NumericBase) => string;
    parse: (value: string, fromBase: NumericBase) => number;
    isValidNumber: (value: string, base: NumericBase) => boolean;
    getAllRepresentations: (value: number) => NumberRepresentations;
    getBaseInfo: (base: NumericBase) => BaseInfo;
}

export interface UseHistoryReturn {
    history: HistoryEntry[];
    addEntry: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
    clearHistory: () => void;
    stats: HistoryStats;
    canUndo: boolean;
    undo: () => void;
}

export interface UseAnimationReturn {
    isAnimating: boolean;
    startAnimation: (type: AnimationState['type']) => void;
    stopAnimation: () => void;
}

// Enums
export enum NumericBaseEnum {
    BINARY = 2,
    OCTAL = 8,
    DECIMAL = 10,
    HEXADECIMAL = 16
}

export enum OperationTypeEnum {
    INCREMENT = 'increment',
    DECREMENT = 'decrement',
    RESET = 'reset',
    MANUAL_INPUT = 'manual-input',
    INIT = 'init',
    BASE_CHANGE = 'base-change'
}

export enum AnimationType {
    INCREMENT = 'increment',
    DECREMENT = 'decrement',
    BASE_CHANGE = 'base-change',
    RESET = 'reset'
}

// Costanti
export const DEFAULT_APP_CONFIG: AppConfig = {
    maxHistoryEntries: 50,
    animationDuration: 600,
    maxValue: 1023,
    minValue: 0,
    defaultBase: 10,
    enableAnimations: true,
    showDetailsByDefault: true
};

export const BASE_INFO: Record<NumericBase, BaseInfo> = {
    2: {
        value: 2,
        name: 'Binario',
        description: 'Sistema numerico in base 2',
        symbol: '01',
        color: '#e74c3c',
        digits: '0-1'
    },
    8: {
        value: 8,
        name: 'Ottale',
        description: 'Sistema numerico in base 8',
        symbol: '0-7',
        color: '#f39c12',
        digits: '0-7'
    },
    10: {
        value: 10,
        name: 'Decimale',
        description: 'Sistema numerico in base 10',
        symbol: '0-9',
        color: '#3498db',
        digits: '0-9'
    },
    16: {
        value: 16,
        name: 'Esadecimale',
        description: 'Sistema numerico in base 16',
        symbol: '0-9, A-F',
        color: '#9b59b6',
        digits: '0-9, A-F'
    }
};

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type ComponentProps<T extends React.ElementType> = React.ComponentPropsWithoutRef<T>;

// Tipi per i form
export interface NumberInputProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    base?: NumericBase;
    disabled?: boolean;
    placeholder?: string;
}

export interface BaseRadioGroupProps {
    value: NumericBase;
    onChange: (value: NumericBase) => void;
    options: BaseInfo[];
    disabled?: boolean;
}

// Esporta tutto come namespace per un uso più pulito
export * as AppTypes from './types';