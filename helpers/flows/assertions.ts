/**
 * Assertions específicas para fluxos de negócio
 */

export const flowAssertions = {
  /**
   * Verifica se uma entidade foi criada corretamente
   */
  entityCreated: <T extends { id: string; createdAt: string }>(
    entity: T,
    expectedFields: Partial<T>
  ): void => {
    expect(entity).toBeDefined();
    expect(entity.id).toBeDefined();
    expect(entity.createdAt).toBeDefined();

    for (const [key, value] of Object.entries(expectedFields)) {
      expect(entity[key as keyof T]).toEqual(value);
    }
  },

  /**
   * Verifica se um status mudou corretamente
   */
  statusChanged: <T extends { status: string }>(
    entity: T,
    expectedStatus: string,
    previousStatus?: string
  ): void => {
    expect(entity.status).toBe(expectedStatus);
    if (previousStatus) {
      expect(entity.status).not.toBe(previousStatus);
    }
  },

  /**
   * Verifica se uma lista contém os itens esperados
   */
  listContains: <T extends { id: string }>(
    list: T[],
    expectedIds: string[]
  ): void => {
    const ids = list.map((item) => item.id);
    for (const expectedId of expectedIds) {
      expect(ids).toContain(expectedId);
    }
  },

  /**
   * Verifica se uma lista NÃO contém os itens
   */
  listNotContains: <T extends { id: string }>(
    list: T[],
    excludedIds: string[]
  ): void => {
    const ids = list.map((item) => item.id);
    for (const excludedId of excludedIds) {
      expect(ids).not.toContain(excludedId);
    }
  },

  /**
   * Verifica se uma operação foi registrada em auditoria
   */
  auditLogCreated: (
    logs: Array<{ action: string; entityId: string; userId?: string }>,
    expectedAction: string,
    entityId: string
  ): void => {
    const log = logs.find(
      (l) => l.action === expectedAction && l.entityId === entityId
    );
    expect(log).toBeDefined();
  },

  /**
   * Verifica tempo de resposta
   */
  responseTime: (startTime: number, maxMs: number): void => {
    const duration = Date.now() - startTime;
    expect(duration).toBeLessThan(maxMs);
  },

  /**
   * Verifica se um array tem o tamanho esperado
   */
  arrayLength: <T>(array: T[], expectedLength: number): void => {
    expect(array).toHaveLength(expectedLength);
  },

  /**
   * Verifica se um objeto tem todas as propriedades esperadas
   */
  hasProperties: <T extends object>(
    obj: T,
    properties: (keyof T)[]
  ): void => {
    for (const prop of properties) {
      expect(obj).toHaveProperty(prop as string);
    }
  },
};
