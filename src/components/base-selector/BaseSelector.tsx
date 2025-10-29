import React from 'react';
import { NumericBase, BaseInfo } from '../../types';
import './BaseSelector.scss';

export interface BaseOption {
    value: NumericBase;
    label: string;
    description: string;
    symbol: string;
}

export interface BaseSelectorProps {
    currentBase: NumericBase;
    onBaseChange: (base: NumericBase) => void;
    availableBases?: NumericBase[];
}

const BaseSelector: React.FC<BaseSelectorProps> = ({
    currentBase,
    onBaseChange,
    availableBases = [2, 8, 10, 16]
}) => {
    const baseOptions: BaseOption[] = [
        {
            value: 2 as NumericBase,
            label: 'Binario',
            description: 'Base 2 (0-1)',
            symbol: '01'
        },
        {
            value: 8 as NumericBase,
            label: 'Ottale',
            description: 'Base 8 (0-7)',
            symbol: '0-7'
        },
        {
            value: 10 as NumericBase,
            label: 'Decimale',
            description: 'Base 10 (0-9)',
            symbol: '0-9'
        },
        {
            value: 16 as NumericBase,
            label: 'Esadecimale',
            description: 'Base 16 (0-9, A-F)',
            symbol: '0-9,A-F'
        }
    ].filter(option => availableBases.includes(option.value));

    const handleBaseChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newBase = parseInt(event.target.value, 10) as NumericBase;
        onBaseChange(newBase);
    };

    const handleRadioChange = (base: NumericBase) => {
        onBaseChange(base);
    };

    const getBaseInfo = (base: NumericBase): BaseInfo => {
        const baseInfo: Record<NumericBase, BaseInfo> = {
            2: {
                value: 2,
                name: 'Binario',
                description: 'Sistema base 2',
                symbol: '01',
                color: '#e74c3c',
                digits: '0-1'
            },
            8: {
                value: 8,
                name: 'Ottale',
                description: 'Sistema base 8',
                symbol: '0-7',
                color: '#f39c12',
                digits: '0-7'
            },
            10: {
                value: 10,
                name: 'Decimale',
                description: 'Sistema base 10',
                symbol: '0-9',
                color: '#3498db',
                digits: '0-9'
            },
            16: {
                value: 16,
                name: 'Esadecimale',
                description: 'Sistema base 16',
                symbol: '0-9, A-F',
                color: '#9b59b6',
                digits: '0-9, A-F'
            }
        };
        return baseInfo[base];
    };

    return (
        <div className="base-selector card">
            <div className="card__header">
                <h2 className="card__title">🎯 Seleziona Base Numerica</h2>
            </div>

            <div className="card__body">
                {/* Selezione tramite radio buttons per visualizzazione migliore */}
                <div className="base-selector__radio-group">
                    <label className="base-selector__label">
                        Sistema di numerazione:
                    </label>
                    <div className="base-selector__options">
                        {baseOptions.map(option => (
                            <div
                                key={option.value}
                                className={`base-selector__option ${currentBase === option.value ? 'base-selector__option--active' : ''
                                    }`}
                                onClick={() => handleRadioChange(option.value)}
                            >
                                <input
                                    type="radio"
                                    name="base"
                                    value={option.value}
                                    checked={currentBase === option.value}
                                    onChange={() => handleRadioChange(option.value)}
                                    className="base-selector__radio"
                                />
                                <div className="base-selector__option-content">
                                    <div className="base-selector__option-header">
                                        <span className="base-selector__option-label">
                                            {option.label}
                                        </span>
                                        <span className="base-selector__option-badge">
                                            {option.value}
                                        </span>
                                    </div>
                                    <div className="base-selector__option-details">
                                        <span className="base-selector__option-symbol">
                                            {option.symbol}
                                        </span>
                                        <span className="base-selector__option-description">
                                            {option.description}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Selezione tramite dropdown per mobile */}
                <div className="base-selector__dropdown-group">
                    <label htmlFor="base-select" className="base-selector__label">
                        Seleziona base:
                    </label>
                    <select
                        id="base-select"
                        value={currentBase}
                        onChange={handleBaseChange}
                        className="form__control form__select base-selector__select"
                    >
                        {baseOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label} (Base {option.value}) - {option.symbol}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Informazioni aggiuntive sulla base corrente */}
                <div className="base-selector__info">
                    <div className="base-selector__current-info">
                        <h4>Base Corrente: {currentBase}</h4>
                        <p>
                            <strong>Simboli utilizzati:</strong>{' '}
                            {baseOptions.find(opt => opt.value === currentBase)?.symbol}
                        </p>
                        <p>
                            <strong>Posizioni:</strong> Ogni cifra rappresenta una potenza di {currentBase}
                        </p>
                        <p>
                            <strong>Sistema:</strong> {getBaseInfo(currentBase).description}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BaseSelector;