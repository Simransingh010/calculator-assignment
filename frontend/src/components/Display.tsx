import React, { useRef } from 'react';

interface DisplayProps {
  expression: string;
  displayValue: string;
  isLoading: boolean;
  error: string | null;
  isResult: boolean; // true right after = is pressed → bigger pop animation
}

export const Display: React.FC<DisplayProps> = ({
  expression,
  displayValue,
  isLoading,
  error,
  isResult,
}) => {
  const prevValueRef = useRef(displayValue);
  const valueChanged = prevValueRef.current !== displayValue;
  prevValueRef.current = displayValue;

  const getFontSize = (): string => {
    if (displayValue.length > 16) return '1.4rem';
    if (displayValue.length > 12) return '1.9rem';
    if (displayValue.length > 9)  return '2.4rem';
    return '3rem';
  };

  return (
    <div className={`display${error ? ' has-error' : ''}`}>
      <div className={`expression-line${expression ? ' has-content' : ''}`}>
        {expression}
      </div>
      <div className="value-line" style={{ fontSize: getFontSize() }}>
        {isLoading ? (
          <div className="loading-spinner" />
        ) : error ? (
          // key forces remount → replays error-enter animation on each new error
          <span key={error} className="error-line">
            {error}
          </span>
        ) : (
          // key forces remount → replays pop animation on every value change
          <span
            key={displayValue}
            className={isResult ? 'result-pop' : valueChanged ? 'digit-pop' : undefined}
          >
            {displayValue}
          </span>
        )}
      </div>
    </div>
  );
};
