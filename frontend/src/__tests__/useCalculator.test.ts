import { renderHook, act } from '@testing-library/react';
import { useCalculator } from '../hooks/useCalculator';
import { calculate } from '../services/api';
import { vi, describe, it, expect, beforeEach } from 'vitest';

vi.mock('../services/api', () => ({
  calculate: vi.fn(),
  healthCheck: vi.fn(() => Promise.resolve(true)),
}));

describe('useCalculator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('initial state is correct', () => {
    const { result } = renderHook(() => useCalculator());
    expect(result.current.displayValue).toBe('0');
    expect(result.current.error).toBeNull();
    expect(result.current.operator).toBeNull();
  });

  it('handleDigit appends digits correctly', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
    });
    expect(result.current.displayValue).toBe('5');
    
    act(() => {
      result.current.handleDigit('4');
    });
    expect(result.current.displayValue).toBe('54');
  });

  it('handleClear resets state', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
      result.current.handleClear();
    });
    expect(result.current.displayValue).toBe('0');
  });

  it('handleBackspace removes last char', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
      result.current.handleDigit('4');
      result.current.handleBackspace();
    });
    expect(result.current.displayValue).toBe('5');
    
    act(() => {
      result.current.handleBackspace();
    });
    expect(result.current.displayValue).toBe('0');
  });

  it('handleNegate negates value', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
      result.current.handleNegate();
    });
    expect(result.current.displayValue).toBe('-5');
    
    act(() => {
      result.current.handleNegate();
    });
    expect(result.current.displayValue).toBe('5');
  });

  it('handleDecimal adds decimal once', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
      result.current.handleDecimal();
    });
    expect(result.current.displayValue).toBe('5.');
    
    act(() => {
      result.current.handleDecimal();
    });
    expect(result.current.displayValue).toBe('5.');
  });

  it('handleOperator sets operator and firstOperand', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
      result.current.handleOperator('add');
    });
    expect(result.current.operator).toBe('add');
    expect(result.current.firstOperand).toBe(5);
    expect(result.current.waitingForOperand).toBe(true);
  });

  it('handleEquals calls api.calculate and updates state', async () => {
    vi.mocked(calculate).mockResolvedValueOnce({
      result: 9,
      operation: 'add',
      expression: '4 + 5'
    });
    
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('4');
      result.current.handleOperator('add');
    });
    act(() => {
      result.current.handleDigit('5');
    });
    
    await act(async () => {
      await result.current.handleEquals();
    });
    
    expect(calculate).toHaveBeenCalledWith({ operation: 'add', a: 4, b: 5 });
    expect(result.current.displayValue).toBe('9');
    expect(result.current.history).toHaveLength(1);
  });

  it('handleEquals shows error on failure', async () => {
    vi.mocked(calculate).mockRejectedValueOnce(new Error('Division by zero'));
    
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('4');
      result.current.handleOperator('divide');
    });
    act(() => {
      result.current.handleDigit('0');
    });
    
    await act(async () => {
      await result.current.handleEquals();
    });
    
    expect(result.current.error).toBe('Division by zero');
  });

  it('handleSqrt calls api.calculate with operation=sqrt', async () => {
    vi.mocked(calculate).mockResolvedValueOnce({
      result: 4,
      operation: 'sqrt',
      expression: '√16'
    });
    
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('1');
      result.current.handleDigit('6');
    });
    
    await act(async () => {
      await result.current.handleSqrt();
    });
    
    expect(calculate).toHaveBeenCalledWith({ operation: 'sqrt', a: 16 });
    expect(result.current.displayValue).toBe('4');
  });

  it('handlePercent computes percent', async () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.handleDigit('5');
      result.current.handleDigit('0');
    });
    
    await act(async () => {
      await result.current.handlePercent();
    });
    
    expect(result.current.displayValue).toBe('0.5');
  });

  it('clearHistory empties history', () => {
    const { result } = renderHook(() => useCalculator());
    act(() => {
      result.current.clearHistory();
    });
    expect(result.current.history).toHaveLength(0);
  });
});
