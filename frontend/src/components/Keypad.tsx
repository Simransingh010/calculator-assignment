import React, { useCallback } from 'react';
import type { Operation } from '../types/calculator';

interface KeypadProps {
  handleDigit: (digit: string) => void;
  handleDecimal: () => void;
  handleOperator: (op: Operation) => void;
  handleEquals: () => void;
  handleSqrt: () => void;
  handlePercent: () => void;
  handleClear: () => void;
  handleBackspace: () => void;
  handleNegate: () => void;
  isLoading: boolean;
  activeOperator: Operation | null;
}

export const Keypad: React.FC<KeypadProps> = ({
  handleDigit,
  handleDecimal,
  handleOperator,
  handleEquals,
  handleSqrt,
  handlePercent,
  handleClear,
  handleBackspace,
  handleNegate,
  isLoading,
  activeOperator,
}) => {
  // Ripple effect at click position using CSS custom properties
  const ripple = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    btn.style.setProperty('--rx', `${x}%`);
    btn.style.setProperty('--ry', `${y}%`);
    btn.classList.add('ripple-active');
    setTimeout(() => btn.classList.remove('ripple-active'), 380);
  }, []);

  const isActive = (op: Operation) =>
    activeOperator === op ? 'operator-active' : '';

  return (
    <div className="keypad">
      {/* Row 1 */}
      <button
        data-testid="btn-clear"
        className="btn btn-special"
        onClick={(e) => { ripple(e); handleClear(); }}
        disabled={isLoading}
      >
        C
      </button>
      <button
        data-testid="btn-negate"
        className="btn btn-special"
        onClick={(e) => { ripple(e); handleNegate(); }}
        disabled={isLoading}
      >
        ±
      </button>
      <button
        data-testid="btn-percent"
        className="btn btn-special"
        onClick={(e) => { ripple(e); handlePercent(); }}
        disabled={isLoading}
      >
        %
      </button>
      <button
        data-testid="btn-divide"
        className={`btn btn-operator ${isActive('divide')}`}
        onClick={(e) => { ripple(e); handleOperator('divide'); }}
        disabled={isLoading}
      >
        ÷
      </button>

      {/* Row 2 */}
      <button data-testid="btn-7" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('7'); }} disabled={isLoading}>7</button>
      <button data-testid="btn-8" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('8'); }} disabled={isLoading}>8</button>
      <button data-testid="btn-9" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('9'); }} disabled={isLoading}>9</button>
      <button
        data-testid="btn-multiply"
        className={`btn btn-operator ${isActive('multiply')}`}
        onClick={(e) => { ripple(e); handleOperator('multiply'); }}
        disabled={isLoading}
      >
        ×
      </button>

      {/* Row 3 */}
      <button data-testid="btn-4" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('4'); }} disabled={isLoading}>4</button>
      <button data-testid="btn-5" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('5'); }} disabled={isLoading}>5</button>
      <button data-testid="btn-6" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('6'); }} disabled={isLoading}>6</button>
      <button
        data-testid="btn-subtract"
        className={`btn btn-operator ${isActive('subtract')}`}
        onClick={(e) => { ripple(e); handleOperator('subtract'); }}
        disabled={isLoading}
      >
        −
      </button>

      {/* Row 4 */}
      <button data-testid="btn-1" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('1'); }} disabled={isLoading}>1</button>
      <button data-testid="btn-2" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('2'); }} disabled={isLoading}>2</button>
      <button data-testid="btn-3" className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('3'); }} disabled={isLoading}>3</button>
      <button
        data-testid="btn-add"
        className={`btn btn-operator ${isActive('add')}`}
        onClick={(e) => { ripple(e); handleOperator('add'); }}
        disabled={isLoading}
      >
        +
      </button>

      {/* Row 5 */}
      <button data-testid="btn-sqrt" className="btn btn-fn" onClick={(e) => { ripple(e); handleSqrt(); }} disabled={isLoading}>√</button>
      <button data-testid="btn-0"    className="btn btn-number" onClick={(e) => { ripple(e); handleDigit('0'); }} disabled={isLoading}>0</button>
      <button data-testid="btn-decimal" className="btn btn-number" onClick={(e) => { ripple(e); handleDecimal(); }} disabled={isLoading}>.</button>
      <button data-testid="btn-equals" className="btn btn-equals" onClick={(e) => { ripple(e); handleEquals(); }} disabled={isLoading}>=</button>

      {/* Row 6 */}
      <button
        data-testid="btn-power"
        className={`btn btn-fn col-span-2 ${isActive('power')}`}
        onClick={(e) => { ripple(e); handleOperator('power'); }}
        disabled={isLoading}
      >
        xʸ
      </button>
      <button
        data-testid="btn-backspace"
        className="btn btn-backspace col-span-2"
        onClick={(e) => { ripple(e); handleBackspace(); }}
        disabled={isLoading}
      >
        ⌫
      </button>
    </div>
  );
};
