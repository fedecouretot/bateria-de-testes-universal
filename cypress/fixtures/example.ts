/**
 * Fixtures para testes E2E
 * 
 * Dados de exemplo para serem usados nos testes Cypress
 */

export const users = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@test.com',
    role: 'admin',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-15T00:00:00.000Z',
  },
  {
    id: '2',
    name: 'Regular User',
    email: 'user@test.com',
    role: 'user',
    createdAt: '2024-02-01T00:00:00.000Z',
    updatedAt: '2024-02-15T00:00:00.000Z',
  },
  {
    id: '3',
    name: 'Test User',
    email: 'test@test.com',
    role: 'user',
    createdAt: '2024-03-01T00:00:00.000Z',
    updatedAt: '2024-03-15T00:00:00.000Z',
  },
];

export const products = [
  {
    id: '1',
    name: 'Product A',
    description: 'Description for Product A',
    price: 99.99,
    stock: 100,
    category: 'electronics',
    active: true,
  },
  {
    id: '2',
    name: 'Product B',
    description: 'Description for Product B',
    price: 149.99,
    stock: 50,
    category: 'electronics',
    active: true,
  },
  {
    id: '3',
    name: 'Product C',
    description: 'Description for Product C',
    price: 29.99,
    stock: 0,
    category: 'accessories',
    active: false,
  },
];

export const orders = [
  {
    id: '1',
    userId: '2',
    status: 'pending',
    total: 249.98,
    items: [
      { productId: '1', quantity: 1, price: 99.99 },
      { productId: '2', quantity: 1, price: 149.99 },
    ],
    createdAt: '2024-03-20T10:00:00.000Z',
  },
  {
    id: '2',
    userId: '2',
    status: 'completed',
    total: 99.99,
    items: [{ productId: '1', quantity: 1, price: 99.99 }],
    createdAt: '2024-03-15T14:30:00.000Z',
  },
];

export const auth = {
  validCredentials: {
    email: 'user@test.com',
    password: 'Password123!',
  },
  invalidCredentials: {
    email: 'wrong@test.com',
    password: 'WrongPassword!',
  },
  tokenResponse: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiaWF0IjoxNjE2MjM5MDIyfQ.fake',
    refreshToken: 'fake-refresh-token',
    expiresIn: 3600,
  },
};
