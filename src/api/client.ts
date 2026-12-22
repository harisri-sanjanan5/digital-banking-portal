import { liveApi } from './liveApi';
import { mockApi } from './mockApi';
import type { BankingApi } from './types';

export const api: BankingApi = import.meta.env.VITE_API_MODE === 'live' ? liveApi : mockApi;

export const apiMode: 'mock' | 'live' = import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'mock';
