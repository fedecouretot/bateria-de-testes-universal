/**
 * Template: Teste de Integração
 *
 * Use para testar integração entre componentes (API, DB, etc)
 */

import { apiClient } from '@tests/helpers/integration/api-client';
import { dbUtils } from '@tests/helpers/integration/db-utils';

describe('Integration: NomeDoRecurso', () => {
  // Setup do banco antes de todos os testes
  beforeAll(async () => {
    // await dbUtils.truncateTables(['tabela1', 'tabela2']);
    // await dbUtils.seed('tabela1', [
    //   { id: '1', name: 'Test 1' },
    //   { id: '2', name: 'Test 2' }
    // ]);
  });

  // Limpa entre testes se necessário
  afterEach(async () => {
    // await dbUtils.truncateTables(['tabela_temporaria']);
  });

  // Fecha conexões
  afterAll(async () => {
    // await dbUtils.close();
  });

  describe('POST /recurso', () => {
    it('deve criar recurso com dados válidos', async () => {
      // Arrange
      const payload = {
        name: 'Novo Recurso',
        description: 'Descrição',
      };

      // Act
      const response = await apiClient.post('/api/recurso', payload);

      // Assert
      expect(response.status).toBe(201);
      expect(response.data).toMatchObject({
        id: expect.any(String),
        name: payload.name,
      });
    });

    it('deve retornar 400 para dados inválidos', async () => {
      // Arrange
      const invalidPayload = { name: '' };

      // Act
      const response = await apiClient.post('/api/recurso', invalidPayload);

      // Assert
      expect(response.status).toBe(400);
    });

    it('deve retornar 401 sem autenticação', async () => {
      // Arrange
      apiClient.clearAuthToken();

      // Act
      const response = await apiClient.post('/api/recurso', { name: 'Test' });

      // Assert
      expect(response.status).toBe(401);
    });

    it('deve ter tempo de resposta aceitável', async () => {
      // Act
      const response = await apiClient.get('/api/health');

      // Assert
      expect(response.duration).toBeLessThan(500); // max 500ms
    });
  });
});
