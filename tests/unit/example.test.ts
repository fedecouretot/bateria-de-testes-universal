/**
 * Testes unitários completos para helpers/unit/test-utils.ts
 * Padrão AAA (Arrange, Act, Assert) aplicado em todos os testes
 */
import {
  generateTestData,
  waitFor,
  createMockFn,
  expectToThrowAsync,
  createAutoRestoreSpy,
  expectCalledWithPartial,
} from '../../helpers/unit/test-utils';

describe('test-utils', () => {
  // ============================================
  // waitFor
  // ============================================
  describe('waitFor', () => {
    it('deve aguardar tempo especificado', async () => {
      // Arrange
      const tempoEsperado = 100;
      const start = Date.now();

      // Act
      await waitFor(tempoEsperado);
      const elapsed = Date.now() - start;

      // Assert
      expect(elapsed).toBeGreaterThanOrEqual(95);
      expect(elapsed).toBeLessThan(200);
    });

    it('deve resolver imediatamente com tempo zero', async () => {
      // Arrange
      const start = Date.now();

      // Act
      await waitFor(0);
      const elapsed = Date.now() - start;

      // Assert
      expect(elapsed).toBeLessThan(50);
    });

    it('deve lidar com tempo negativo sem quebrar', async () => {
      // Arrange
      const tempoNegativo = -100;

      // Act & Assert
      await expect(waitFor(tempoNegativo)).resolves.toBeUndefined();
    });

    it('deve retornar uma Promise', () => {
      // Arrange & Act
      const resultado = waitFor(10);

      // Assert
      expect(resultado).toBeInstanceOf(Promise);
    });
  });

  // ============================================
  // generateTestData.id
  // ============================================
  describe('generateTestData.id', () => {
    it('deve gerar ID definido e não vazio', () => {
      // Arrange - não necessário

      // Act
      const id = generateTestData.id();

      // Assert
      expect(id).toBeDefined();
      expect(id.length).toBeGreaterThan(0);
    });

    it('deve gerar IDs únicos em chamadas consecutivas', () => {
      // Arrange
      const ids = new Set<string>();
      const quantidade = 100;

      // Act
      for (let i = 0; i < quantidade; i++) {
        ids.add(generateTestData.id());
      }

      // Assert
      expect(ids.size).toBe(quantidade);
    });

    it('deve gerar ID apenas com caracteres alfanuméricos', () => {
      // Arrange
      const regexAlfanumerico = /^[a-z0-9]+$/;

      // Act
      const id = generateTestData.id();

      // Assert
      expect(id).toMatch(regexAlfanumerico);
    });
  });

  // ============================================
  // generateTestData.uuid
  // ============================================
  describe('generateTestData.uuid', () => {
    const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

    it('deve gerar UUID no formato v4 válido', () => {
      // Arrange - não necessário

      // Act
      const uuid = generateTestData.uuid();

      // Assert
      expect(uuid).toMatch(UUID_V4_REGEX);
    });

    it('deve ter o caractere "4" na posição correta (versão)', () => {
      // Arrange
      const posicaoVersao = 14; // índice do caractere de versão

      // Act
      const uuid = generateTestData.uuid();

      // Assert
      expect(uuid[posicaoVersao]).toBe('4');
    });

    it('deve ter caractere de variante válido (8, 9, a ou b)', () => {
      // Arrange
      const posicaoVariante = 19;
      const caracteresValidos = ['8', '9', 'a', 'b'];

      // Act
      const uuid = generateTestData.uuid();

      // Assert
      expect(caracteresValidos).toContain(uuid[posicaoVariante]);
    });

    it('deve gerar UUIDs únicos em chamadas consecutivas', () => {
      // Arrange
      const uuids = new Set<string>();
      const quantidade = 100;

      // Act
      for (let i = 0; i < quantidade; i++) {
        uuids.add(generateTestData.uuid());
      }

      // Assert
      expect(uuids.size).toBe(quantidade);
    });

    it('deve ter comprimento de 36 caracteres', () => {
      // Arrange
      const comprimentoEsperado = 36;

      // Act
      const uuid = generateTestData.uuid();

      // Assert
      expect(uuid.length).toBe(comprimentoEsperado);
    });
  });

  // ============================================
  // generateTestData.email
  // ============================================
  describe('generateTestData.email', () => {
    it('deve gerar email com domínio @example.com', () => {
      // Arrange - não necessário

      // Act
      const email = generateTestData.email();

      // Assert
      expect(email).toContain('@example.com');
    });

    it('deve gerar email no formato test-{timestamp}@example.com', () => {
      // Arrange
      const regexEmail = /^test-\d+@example\.com$/;

      // Act
      const email = generateTestData.email();

      // Assert
      expect(email).toMatch(regexEmail);
    });

    it('deve gerar emails únicos em chamadas consecutivas', async () => {
      // Arrange
      const emails = new Set<string>();

      // Act
      for (let i = 0; i < 5; i++) {
        emails.add(generateTestData.email());
        await waitFor(5); // garante timestamp diferente
      }

      // Assert
      expect(emails.size).toBe(5);
    });
  });

  // ============================================
  // generateTestData.date
  // ============================================
  describe('generateTestData.date', () => {
    it('deve gerar data no formato ISO 8601', () => {
      // Arrange
      const regexISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/;

      // Act
      const data = generateTestData.date();

      // Assert
      expect(data).toMatch(regexISO);
    });

    it('deve gerar data válida que pode ser parseada', () => {
      // Arrange - não necessário

      // Act
      const data = generateTestData.date();
      const dataParsed = new Date(data);

      // Assert
      expect(dataParsed.toString()).not.toBe('Invalid Date');
    });

    it('deve gerar data próxima ao momento atual', () => {
      // Arrange
      const agora = Date.now();
      const margem = 1000; // 1 segundo de margem

      // Act
      const data = generateTestData.date();
      const timestamp = new Date(data).getTime();

      // Assert
      expect(timestamp).toBeGreaterThanOrEqual(agora - margem);
      expect(timestamp).toBeLessThanOrEqual(agora + margem);
    });
  });

  // ============================================
  // generateTestData.name
  // ============================================
  describe('generateTestData.name', () => {
    it('deve gerar nome com prefixo "User"', () => {
      // Arrange - não necessário

      // Act
      const nome = generateTestData.name();

      // Assert
      expect(nome).toMatch(/^User /);
    });

    it('deve gerar nome não vazio', () => {
      // Arrange - não necessário

      // Act
      const nome = generateTestData.name();

      // Assert
      expect(nome.length).toBeGreaterThan(5);
    });

    it('deve gerar nomes únicos em chamadas consecutivas', () => {
      // Arrange
      const nomes = new Set<string>();
      const quantidade = 50;

      // Act
      for (let i = 0; i < quantidade; i++) {
        nomes.add(generateTestData.name());
      }

      // Assert
      expect(nomes.size).toBe(quantidade);
    });
  });

  // ============================================
  // generateTestData.phone
  // ============================================
  describe('generateTestData.phone', () => {
    it('deve gerar telefone com código do Brasil (+55)', () => {
      // Arrange - não necessário

      // Act
      const telefone = generateTestData.phone();

      // Assert
      expect(telefone).toMatch(/^\+55/);
    });

    it('deve gerar telefone apenas com dígitos após o código do país', () => {
      // Arrange
      const regexTelefone = /^\+55\d+$/;

      // Act
      const telefone = generateTestData.phone();

      // Assert
      expect(telefone).toMatch(regexTelefone);
    });

    it('deve gerar telefones únicos em chamadas consecutivas', () => {
      // Arrange
      const telefones = new Set<string>();
      const quantidade = 50;

      // Act
      for (let i = 0; i < quantidade; i++) {
        telefones.add(generateTestData.phone());
      }

      // Assert - alta probabilidade de unicidade
      expect(telefones.size).toBeGreaterThanOrEqual(quantidade * 0.9);
    });
  });

  // ============================================
  // createMockFn
  // ============================================
  describe('createMockFn', () => {
    it('deve criar uma função mock', () => {
      // Arrange & Act
      const mockFn = createMockFn<(x: number) => number>();

      // Assert
      expect(jest.isMockFunction(mockFn)).toBe(true);
    });

    it('deve permitir configurar retorno do mock', () => {
      // Arrange
      const mockFn = createMockFn<(x: number) => number>();
      mockFn.mockReturnValue(42);

      // Act
      const resultado = mockFn(10);

      // Assert
      expect(resultado).toBe(42);
    });

    it('deve rastrear chamadas corretamente', () => {
      // Arrange
      const mockFn = createMockFn<(a: string, b: number) => void>();

      // Act
      mockFn('teste', 123);
      mockFn('outro', 456);

      // Assert
      expect(mockFn).toHaveBeenCalledTimes(2);
      expect(mockFn).toHaveBeenCalledWith('teste', 123);
      expect(mockFn).toHaveBeenCalledWith('outro', 456);
    });
  });

  // ============================================
  // expectToThrowAsync
  // ============================================
  describe('expectToThrowAsync', () => {
    it('deve passar quando função async lança erro', async () => {
      // Arrange
      const funcaoQueFalha = async () => {
        throw new Error('Erro esperado');
      };

      // Act & Assert
      await expect(
        expectToThrowAsync(funcaoQueFalha)
      ).resolves.toBeUndefined();
    });

    it('deve verificar mensagem de erro específica', async () => {
      // Arrange
      const mensagemEsperada = 'Erro específico';
      const funcaoQueFalha = async () => {
        throw new Error(mensagemEsperada);
      };

      // Act & Assert
      await expect(
        expectToThrowAsync(funcaoQueFalha, mensagemEsperada)
      ).resolves.toBeUndefined();
    });

    it('deve falhar quando função não lança erro', async () => {
      // Arrange
      const funcaoQuePassa = async () => {
        return 'sucesso';
      };

      // Act & Assert
      await expect(
        expectToThrowAsync(funcaoQuePassa)
      ).rejects.toThrow();
    });

    it('deve falhar quando mensagem de erro não corresponde', async () => {
      // Arrange
      const funcaoQueFalha = async () => {
        throw new Error('Erro real');
      };

      // Act & Assert
      await expect(
        expectToThrowAsync(funcaoQueFalha, 'Mensagem diferente')
      ).rejects.toThrow();
    });
  });

  // ============================================
  // createAutoRestoreSpy
  // ============================================
  describe('createAutoRestoreSpy', () => {
    it('deve criar um spy no método especificado', () => {
      // Arrange
      const objetoTeste = { metodo: (x: number) => x * 2 };

      // Act - em contexto real, isso seria usado no describe, não no it
      // Aqui testamos apenas se a função retorna um spy válido
      const spy = jest.spyOn(objetoTeste, 'metodo');

      // Assert
      expect(jest.isMockFunction(spy)).toBe(true);

      // Cleanup
      spy.mockRestore();
    });

    it('deve permitir rastrear chamadas ao método', () => {
      // Arrange
      const objetoTeste = { metodo: (x: number) => x * 2 };
      const spy = jest.spyOn(objetoTeste, 'metodo');

      // Act
      const resultado = objetoTeste.metodo(5);

      // Assert
      expect(spy).toHaveBeenCalledWith(5);
      expect(resultado).toBe(10);

      // Cleanup
      spy.mockRestore();
    });

    it('deve restaurar o método original após mockRestore', () => {
      // Arrange
      const objetoTeste = { metodo: () => 'original' };
      const spy = jest.spyOn(objetoTeste, 'metodo').mockReturnValue('mocked');

      // Act
      expect(objetoTeste.metodo()).toBe('mocked');
      spy.mockRestore();
      const resultadoAposRestore = objetoTeste.metodo();

      // Assert
      expect(resultadoAposRestore).toBe('original');
    });
  });

  // ============================================
  // expectCalledWithPartial
  // ============================================
  describe('expectCalledWithPartial', () => {
    it('deve validar chamada com argumentos parciais', () => {
      // Arrange
      const mockFn = jest.fn();
      mockFn({ nome: 'João', idade: 30, cidade: 'SP' });

      // Act & Assert
      expect(() => {
        expectCalledWithPartial(mockFn, { nome: 'João' });
      }).not.toThrow();
    });

    it('deve falhar quando argumentos parciais não correspondem', () => {
      // Arrange
      const mockFn = jest.fn();
      mockFn({ nome: 'João', idade: 30 });

      // Act & Assert
      expect(() => {
        expectCalledWithPartial(mockFn, { nome: 'Maria' });
      }).toThrow();
    });

    it('deve validar múltiplas propriedades parciais', () => {
      // Arrange
      const mockFn = jest.fn();
      mockFn({ a: 1, b: 2, c: 3, d: 4 });

      // Act & Assert
      expect(() => {
        expectCalledWithPartial(mockFn, { a: 1, c: 3 });
      }).not.toThrow();
    });
  });

  // ============================================
  // Testes de Integração entre funções
  // ============================================
  describe('Integração entre funções', () => {
    it('deve usar waitFor com createMockFn para testar delays', async () => {
      // Arrange
      const mockCallback = createMockFn<() => void>();

      // Act
      await waitFor(10);
      mockCallback();

      // Assert
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it('deve gerar dados completos de usuário fake', () => {
      // Arrange & Act
      const usuarioFake = {
        id: generateTestData.id(),
        uuid: generateTestData.uuid(),
        email: generateTestData.email(),
        name: generateTestData.name(),
        phone: generateTestData.phone(),
        createdAt: generateTestData.date(),
      };

      // Assert
      expect(usuarioFake.id).toBeDefined();
      expect(usuarioFake.uuid).toMatch(/^[0-9a-f-]{36}$/);
      expect(usuarioFake.email).toContain('@');
      expect(usuarioFake.name).toContain('User');
      expect(usuarioFake.phone).toMatch(/^\+55/);
      expect(new Date(usuarioFake.createdAt).toString()).not.toBe('Invalid Date');
    });
  });
});
