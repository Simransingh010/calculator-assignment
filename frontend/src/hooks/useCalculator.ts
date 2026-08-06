import { useState, useCallback, useEffect, useRef } from 'react';
import { calculate } from '../services/api';
import type { Operation, HistoryEntry } from '../types/calculator';

export function useCalculator() {
  // Refs hold the live values; state drives re-renders.
  // Updating both synchronously means callbacks always read current data
  // regardless of React's batching, including inside act() in tests.
  const displayRef = useRef<string>('0');
  const operatorRef = useRef<Operation | null>(null);
  const firstOperandRef = useRef<number | null>(null);
  const waitingRef = useRef<boolean>(false);

  const [displayValue, _setDisplayValue] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [operator, _setOperator] = useState<Operation | null>(null);
  const [firstOperand, _setFirstOperand] = useState<number | null>(null);
  const [waitingForOperand, _setWaitingForOperand] = useState<boolean>(false);
  const [result, setResult] = useState<number | null>(null);
  const [isResult, setIsResult] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Wrapped setters that keep refs in sync immediately
  const setDisplayValue = useCallback((val: string | ((prev: string) => string)) => {
    _setDisplayValue(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      displayRef.current = next;
      return next;
    });
  }, []);

  const setOperator = useCallback((val: Operation | null) => {
    operatorRef.current = val;
    _setOperator(val);
  }, []);

  const setFirstOperand = useCallback((val: number | null) => {
    firstOperandRef.current = val;
    _setFirstOperand(val);
  }, []);

  const setWaitingForOperand = useCallback((val: boolean) => {
    waitingRef.current = val;
    _setWaitingForOperand(val);
  }, []);

  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('calculator_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('calculator_history', JSON.stringify(history));
  }, [history]);

  const addToHistory = useCallback((entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
    setHistory(prev => {
      const newEntry: HistoryEntry = {
        ...entry,
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        timestamp: Date.now(),
      };
      return [newEntry, ...prev].slice(0, 50);
    });
  }, []);

  const handleDigit = useCallback((digit: string) => {
    setError(null);
    setIsResult(false);
    if (waitingRef.current) {
      setDisplayValue(digit);
      setWaitingForOperand(false);
    } else {
      setDisplayValue(prev => (prev === '0' ? digit : prev + digit));
    }
  }, []);

  const handleDecimal = useCallback(() => {
    setError(null);
    if (waitingRef.current) {
      setDisplayValue('0.');
      setWaitingForOperand(false);
      return;
    }
    setDisplayValue(prev => (prev.includes('.') ? prev : prev + '.'));
  }, []);

  const handleOperator = useCallback(async (op: Operation) => {
    setError(null);
    setIsResult(false);
    const inputValue = parseFloat(displayRef.current);
    const currentFirst = firstOperandRef.current;
    const currentOp = operatorRef.current;
    const currentWaiting = waitingRef.current;

    if (currentFirst === null) {
      setFirstOperand(inputValue);
      setOperator(op);
      setWaitingForOperand(true);
      setExpression(`${inputValue} ${getOperatorSymbol(op)}`);
      return;
    }

    if (currentOp && !currentWaiting) {
      setIsLoading(true);
      try {
        const res = await calculate({ operation: currentOp, a: currentFirst, b: inputValue });
        setDisplayValue(String(res.result));
        setFirstOperand(res.result);
        setOperator(op);
        setWaitingForOperand(true);
        setExpression(`${res.result} ${getOperatorSymbol(op)}`);
        addToHistory({ expression: res.expression, result: res.result });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error');
      } finally {
        setIsLoading(false);
      }
    } else {
      setOperator(op);
      setExpression(`${currentFirst} ${getOperatorSymbol(op)}`);
    }
  }, [addToHistory]);

  const handleEquals = useCallback(async () => {
    const currentFirst = firstOperandRef.current;
    const currentOp = operatorRef.current;
    const currentWaiting = waitingRef.current;

    if (currentFirst === null || currentOp === null || currentWaiting) return;

    const inputValue = parseFloat(displayRef.current);
    setIsLoading(true);
    setError(null);

    try {
      const res = await calculate({ operation: currentOp, a: currentFirst, b: inputValue });
      setDisplayValue(String(res.result));
      setFirstOperand(null);
      setOperator(null);
      setWaitingForOperand(true);
      setExpression(res.expression);
      setResult(res.result);
      setIsResult(true);
      addToHistory({ expression: res.expression, result: res.result });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setIsLoading(false);
    }
  }, [addToHistory]);

  const handleSqrt = useCallback(async () => {
    const inputValue = parseFloat(displayRef.current);
    setIsLoading(true);
    setError(null);

    try {
      const res = await calculate({ operation: 'sqrt', a: inputValue });
      setDisplayValue(String(res.result));
      setWaitingForOperand(true);
      setExpression(res.expression);
      setResult(res.result);
      setIsResult(true);
      addToHistory({ expression: res.expression, result: res.result });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setIsLoading(false);
    }
  }, [addToHistory]);

  const handlePercent = useCallback(async () => {
    const inputValue = parseFloat(displayRef.current);
    const currentFirst = firstOperandRef.current;
    const currentOp = operatorRef.current;
    const currentWaiting = waitingRef.current;

    if (currentFirst !== null && currentOp !== null && !currentWaiting) {
      setIsLoading(true);
      setError(null);
      try {
        const res = await calculate({ operation: 'percent', a: inputValue, b: currentFirst });
        setDisplayValue(String(res.result));
        setWaitingForOperand(false);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error');
      } finally {
        setIsLoading(false);
      }
    } else {
      setDisplayValue(String(inputValue / 100));
      setWaitingForOperand(true);
    }
  }, []);

  const handleClear = useCallback(() => {
    setDisplayValue('0');
    setExpression('');
    setOperator(null);
    setFirstOperand(null);
    setWaitingForOperand(false);
    setResult(null);
    setIsResult(false);
    setError(null);
  }, []);

  const handleBackspace = useCallback(() => {
    if (waitingRef.current) return;
    setDisplayValue(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    setError(null);
  }, []);

  const handleNegate = useCallback(() => {
    setDisplayValue(prev => (prev.startsWith('-') ? prev.slice(1) : '-' + prev));
    setError(null);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    displayValue,
    expression,
    operator,
    firstOperand,
    waitingForOperand,
    result,
    isResult,
    error,
    isLoading,
    history,
    handleDigit,
    handleDecimal,
    handleOperator,
    handleEquals,
    handleSqrt,
    handlePercent,
    handleClear,
    handleBackspace,
    handleNegate,
    clearHistory,
    setDisplayValue,
  };
}

function getOperatorSymbol(op: Operation): string {
  switch (op) {
    case 'add': return '+';
    case 'subtract': return '−';
    case 'multiply': return '×';
    case 'divide': return '÷';
    case 'power': return '^';
    default: return '';
  }
}
