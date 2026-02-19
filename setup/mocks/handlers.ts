import { http, HttpResponse } from 'msw';

// Handlers para Mock Service Worker
// Adicione seus mocks de API aqui

export const handlers = [
  // Exemplo de mock de GET
  http.get('/api/users', () => {
    return HttpResponse.json([
      { id: '1', name: 'Test User 1', email: 'user1@test.com' },
      { id: '2', name: 'Test User 2', email: 'user2@test.com' },
    ]);
  }),

  // Exemplo de mock de POST
  http.post('/api/users', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      {
        id: Math.random().toString(36).substring(7),
        ...body,
        createdAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  }),

  // Exemplo de mock de autenticação
  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json() as { email: string; password: string };
    
    if (email === 'user@test.com' && password === 'password123') {
      return HttpResponse.json({
        token: 'mock-jwt-token',
        user: { id: '1', email, name: 'Test User' },
      });
    }
    
    return HttpResponse.json(
      { error: 'Credenciais inválidas' },
      { status: 401 }
    );
  }),
];
