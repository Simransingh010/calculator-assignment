import { describe, it, expect, vi, beforeEach } from 'vitest';
import { calculate, healthCheck, ApiError } from '../services/api';

describe('api service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('calculate() sends correct POST request and returns parsed response', async () => {
    const mockResponse = { result: 10, operation: 'add', expression: '5 + 5' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse)
    }));

    const result = await calculate({ operation: 'add', a: 5, b: 5 });
    
    expect(fetch).toHaveBeenCalledWith('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation: 'add', a: 5, b: 5 })
    });
    expect(result).toEqual(mockResponse);
  });

  it('calculate() throws ApiError on 400 response with detail message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: () => Promise.resolve({ detail: 'Bad Request' })
    }));

    await expect(calculate({ operation: 'divide', a: 5, b: 0 })).rejects.toThrow(ApiError);
    await expect(calculate({ operation: 'divide', a: 5, b: 0 })).rejects.toThrow('Bad Request');
  });

  it('calculate() throws ApiError on 422 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      json: () => Promise.resolve({ detail: 'Unprocessable Entity' })
    }));

    await expect(calculate({ operation: 'add', a: 5 })).rejects.toThrow('Unprocessable Entity');
  });

  it('healthCheck() returns true on 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true
    }));

    const result = await healthCheck();
    expect(result).toBe(true);
  });

  it('healthCheck() returns false on network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    const result = await healthCheck();
    expect(result).toBe(false);
  });
});
