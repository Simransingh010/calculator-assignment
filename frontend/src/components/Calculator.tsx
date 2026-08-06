import React, { useEffect, useState } from 'react';
import { useCalculator } from '../hooks/useCalculator';
import { Display } from './Display';
import { Keypad } from './Keypad';
import { HistoryPanel } from './HistoryPanel';
import { healthCheck } from '../services/api';
import './Calculator.css';

export const Calculator: React.FC = () => {
  const calc = useCalculator();
  const [isHealthy, setIsHealthy] = useState<boolean>(false);

  useEffect(() => {
    healthCheck().then(setIsHealthy);
  }, []);

  return (
    <div className="calc-wrapper">
      <div className="calc-card">
        <div className="status-indicator">
          <div className={`status-dot ${isHealthy ? 'healthy' : 'unreachable'}`} />
          <span className="status-text">
            {isHealthy ? 'Backend Active' : 'Offline'}
          </span>
        </div>

        <Display
          expression={calc.expression}
          displayValue={calc.displayValue}
          isLoading={calc.isLoading}
          error={calc.error}
          isResult={calc.isResult}
        />

        <Keypad
          handleDigit={calc.handleDigit}
          handleDecimal={calc.handleDecimal}
          handleOperator={calc.handleOperator}
          handleEquals={calc.handleEquals}
          handleSqrt={calc.handleSqrt}
          handlePercent={calc.handlePercent}
          handleClear={calc.handleClear}
          handleBackspace={calc.handleBackspace}
          handleNegate={calc.handleNegate}
          isLoading={calc.isLoading}
          activeOperator={calc.operator}
        />
      </div>

      <HistoryPanel
        history={calc.history}
        onClear={calc.clearHistory}
        onSelectEntry={(entry) => {
          calc.handleClear();
          calc.setDisplayValue(String(entry.result));
        }}
      />
    </div>
  );
};
