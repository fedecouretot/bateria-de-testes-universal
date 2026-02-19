/**
 * Helpers para testes unitários
 */

/**
 * Aguarda um tempo específico (útil para testes async)
 */
export const waitFor = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Cria um mock de função com tipagem
 */
export const createMockFn = <T extends (...args: any[]) => any>(): jest.MockedFunction<T> =>
  jest.fn() as unknown as jest.MockedFunction<T>;

/**
 * Wrapper para testar funções async que devem falhar
 */
export const expectToThrowAsync = async (
  fn: () => Promise<unknown>,
  errorMessage?: string
): Promise<void> => {
  let error: Error | null = null;
  try {
    await fn();
  } catch (e) {
    error = e as Error;
  }
  expect(error).not.toBeNull();
  if (errorMessage) {
    expect(error?.message).toContain(errorMessage);
  }
};

/**
 * Gera dados fake para testes
 */
export const generateTestData = {
  id: () => Math.random().toString(36).substring(7),
  uuid: () =>
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    }),
  email: () => `test-${Date.now()}@example.com`,
  date: () => new Date().toISOString(),
  name: () => `User ${Math.random().toString(36).substring(7)}`,
  phone: () =>
    `+55${Math.floor(Math.random() * 100)}${Math.floor(Math.random() * 100000000)}`,
};

/**
 * Cria um spy que restaura automaticamente após o teste
 */
export const createAutoRestoreSpy = <T extends object, M extends keyof T>(
  object: T,
  method: M
) => {
  const spy = jest.spyOn(object, method as never);
  afterEach(() => spy.mockRestore());
  return spy;
};

/**
 * Testa se uma função foi chamada com argumentos parciais
 */
export const expectCalledWithPartial = <T extends jest.Mock>(
  mockFn: T,
  partialArgs: Record<string, unknown>
) => {
  expect(mockFn).toHaveBeenCalledWith(expect.objectContaining(partialArgs));
};
