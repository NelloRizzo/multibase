import React from 'react';
import { NumberRepresentations, NumericBase } from '../../types';
import './ConversionTable.scss';

export interface ConversionTableProps {
    representations: NumberRepresentations;
    currentBase: NumericBase;
}

const ConversionTable: React.FC<ConversionTableProps> = ({
    representations,
    currentBase
}) => {
    const formatNumber = (value: string, base: number): string => {
        const cleanValue = value.replace(/\s/g, '');

        switch (base) {
            case 2:
                return cleanValue.replace(/(.{4})(?=.)/g, '$1 ');
            case 8:
                return cleanValue.replace(/(.{3})(?=.)/g, '$1 ');
            case 10:
                return parseInt(cleanValue).toLocaleString();
            case 16:
                return cleanValue.replace(/(.{2})(?=.)/g, '$1 ').toUpperCase();
            default:
                return value;
        }
    };

    const getBaseInfo = (base: number) => {
        const baseInfo = {
            2: { name: 'Binario', symbol: '01', color: '#e74c3c', description: 'Sistema base 2' },
            8: { name: 'Ottale', symbol: '0-7', color: '#f39c12', description: 'Sistema base 8' },
            10: { name: 'Decimale', symbol: '0-9', color: '#3498db', description: 'Sistema base 10' },
            16: { name: 'Esadecimale', symbol: '0-9, A-F', color: '#9b59b6', description: 'Sistema base 16' }
        };
        return baseInfo[base as keyof typeof baseInfo] || { name: `Base ${base}`, symbol: '', color: '#7f8c8d', description: '' };
    };

    // Mappa le basi numeriche alle chiavi di NumberRepresentations
    const getRepresentationKey = (base: NumericBase): keyof NumberRepresentations => {
        const mapping: Record<NumericBase, keyof NumberRepresentations> = {
            2: 'binary',
            8: 'octal',
            10: 'decimal',
            16: 'hexadecimal'
        };
        return mapping[base];
    };

    const tableData = [
        { base: 2, value: representations.binary, key: 'binary' as const },
        { base: 8, value: representations.octal, key: 'octal' as const },
        { base: 10, value: representations.decimal, key: 'decimal' as const },
        { base: 16, value: representations.hexadecimal, key: 'hexadecimal' as const }
    ];

    const calculateBitUsage = (binaryStr: string): number => {
        return binaryStr.replace(/\s/g, '').length;
    };

    const getByteBoundary = (bits: number): string => {
        if (bits <= 8) return '1 byte';
        if (bits <= 16) return '2 bytes';
        if (bits <= 32) return '4 bytes';
        if (bits <= 64) return '8 bytes';
        return 'Più di 8 bytes';
    };

    const binaryValue = representations.binary.replace(/\s/g, '');
    const bitCount = calculateBitUsage(representations.binary);
    const byteBoundary = getByteBoundary(bitCount);
    const currentRepresentationKey = getRepresentationKey(currentBase);

    return (
        <div className="conversion-table card">
            <div className="card__header">
                <h2 className="card__title">🔄 Tabella di Conversione</h2>
                <div className="conversion-table__subtitle">
                    Confronto tra tutte le basi numeriche
                </div>
            </div>

            <div className="card__body">
                {/* Informazioni rapide */}
                <div className="conversion-info">
                    <div className="conversion-info__item">
                        <span className="conversion-info__label">Bit utilizzati:</span>
                        <span className="conversion-info__value">{bitCount} bit</span>
                    </div>
                    <div className="conversion-info__item">
                        <span className="conversion-info__label">Dimensione:</span>
                        <span className="conversion-info__value">{byteBoundary}</span>
                    </div>
                    <div className="conversion-info__item">
                        <span className="conversion-info__label">Base corrente:</span>
                        <span
                            className="conversion-info__value conversion-info__value--highlight"
                            style={{ color: getBaseInfo(currentBase).color }}
                        >
                            {getBaseInfo(currentBase).name}
                        </span>
                    </div>
                </div>

                {/* Tabella principale */}
                <div className="table-container">
                    <table className="conversion-table__table">
                        <thead>
                            <tr>
                                <th>Sistema</th>
                                <th>Base</th>
                                <th>Simboli</th>
                                <th>Rappresentazione</th>
                                <th>Valore Decimale</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.map(({ base, value, key }) => {
                                const info = getBaseInfo(base);
                                const isCurrent = base === currentBase;
                                const decimalValue = parseInt(representations.binary.replace(/\s/g, ''), 2);

                                return (
                                    <tr
                                        key={base}
                                        className={`conversion-table__row ${isCurrent ? 'conversion-table__row--current' : ''
                                            }`}
                                    >
                                        <td>
                                            <div className="base-name">
                                                <span
                                                    className="base-name__color-indicator"
                                                    style={{ backgroundColor: info.color }}
                                                />
                                                {info.name}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="base-value">{base}</span>
                                        </td>
                                        <td>
                                            <span className="base-symbols">{info.symbol}</span>
                                        </td>
                                        <td>
                                            <div className="representation">
                                                <code className="representation__value">
                                                    {formatNumber(value, base)}
                                                </code>
                                                {isCurrent && (
                                                    <span className="representation__badge">Corrente</span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="decimal-value">
                                                {decimalValue.toLocaleString()}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Dettagli aggiuntivi per la base corrente */}
                <div className="current-base-details">
                    <h4 className="current-base-details__title">
                        Dettagli {getBaseInfo(currentBase).name}
                    </h4>
                    <div className="current-base-details__content">
                        <div className="base-characteristics">
                            <div className="characteristic">
                                <span className="characteristic__label">Radice:</span>
                                <span className="characteristic__value">{currentBase}</span>
                            </div>
                            <div className="characteristic">
                                <span className="characteristic__label">Cifre:</span>
                                <span className="characteristic__value">
                                    {representations[currentRepresentationKey].replace(/\s/g, '').length}
                                </span>
                            </div>
                            <div className="characteristic">
                                <span className="characteristic__label">Intervallo per cifra:</span>
                                <span className="characteristic__value">0 - {currentBase - 1}</span>
                            </div>
                        </div>

                        <div className="base-explanation">
                            <p>
                                <strong>Spiegazione:</strong> {getBaseInfo(currentBase).description}.
                                Ogni cifra rappresenta un valore moltiplicato per {currentBase} elevato
                                alla posizione della cifra.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Confronto visuale */}
                <div className="visual-comparison">
                    <h4 className="visual-comparison__title">Confronto Visuale</h4>
                    <div className="visual-comparison__grid">
                        {tableData.map(({ base, value }) => {
                            const info = getBaseInfo(base);
                            const isCurrent = base === currentBase;
                            const formattedValue = formatNumber(value, base);

                            return (
                                <div
                                    key={base}
                                    className={`visual-comparison__item ${isCurrent ? 'visual-comparison__item--current' : ''
                                        }`}
                                    style={{
                                        borderLeftColor: info.color,
                                        background: isCurrent ? `linear-gradient(135deg, ${info.color}15, ${info.color}08)` : 'transparent'
                                    }}
                                >
                                    <div className="visual-comparison__header">
                                        <span
                                            className="visual-comparison__base-name"
                                            style={{ color: info.color }}
                                        >
                                            Base {base}
                                        </span>
                                        {isCurrent && (
                                            <span className="visual-comparison__current-badge">✓</span>
                                        )}
                                    </div>
                                    <div className="visual-comparison__value">
                                        {formattedValue}
                                    </div>
                                    <div className="visual-comparison__info">
                                        {info.name} • {value.replace(/\s/g, '').length} cifre
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConversionTable;