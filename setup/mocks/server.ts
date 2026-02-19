import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Servidor MSW para interceptar requests em testes Node
export const server = setupServer(...handlers);
