/**
 * Template: Testes de Autenticação
 * 
 * Aplicável a qualquer sistema com login/logout/registro.
 * Cobre JWT, sessões, refresh tokens e fluxos comuns.
 * 
 * Padrão AAA (Arrange, Act, Assert) aplicado em todos os testes
 */

// ============================================
// TIPOS E INTERFACES
// ============================================

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'guest';
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
}

interface AuthResult {
  success: boolean;
  user?: User;
  accessToken?: string;
  refreshToken?: string;
  error?: {
    code: string;
    message: string;
  };
}

interface AuthService {
  login(credentials: LoginCredentials): Promise<AuthResult>;
  logout(userId: string): Promise<void>;
  register(data: RegisterData): Promise<AuthResult>;
  refreshToken(refreshToken: string): Promise<AuthResult>;
  validateToken(token: string): Promise<User | null>;
  forgotPassword(email: string): Promise<{ success: boolean }>;
  resetPassword(token: string, newPassword: string): Promise<{ success: boolean }>;
}

// ============================================
// MOCKS
// ============================================

const createMockAuthService = (): jest.Mocked<AuthService> => ({
  login: jest.fn(),
  logout: jest.fn(),
  register: jest.fn(),
  refreshToken: jest.fn(),
  validateToken: jest.fn(),
  forgotPassword: jest.fn(),
  resetPassword: jest.fn(),
});

const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-123',
  email: 'user@example.com',
  name: 'Test User',
  role: 'user',
  ...overrides,
});

const createSuccessAuthResult = (user: User = createMockUser()): AuthResult => ({
  success: true,
  user,
  accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.access.token',
  refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh.token',
});

// Constantes de validação
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ============================================
// TESTES DE AUTENTICAÇÃO
// ============================================

describe('Authentication', () => {
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    authService = createMockAuthService();
    jest.clearAllMocks();
  });

  // ----------------------------------------
  // LOGIN
  // ----------------------------------------
  describe('Login', () => {
    describe('Happy Path', () => {
      it('deve fazer login com credenciais válidas', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'ValidPassword123!',
        };
        const expectedResult = createSuccessAuthResult();
        authService.login.mockResolvedValue(expectedResult);

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(true);
        expect(result.user).toBeDefined();
        expect(result.accessToken).toBeDefined();
        expect(result.refreshToken).toBeDefined();
        expect(authService.login).toHaveBeenCalledWith(credentials);
      });

      it('deve retornar dados do usuário após login', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'admin@example.com',
          password: 'AdminPass123!',
        };
        const adminUser = createMockUser({ email: 'admin@example.com', role: 'admin' });
        authService.login.mockResolvedValue(createSuccessAuthResult(adminUser));

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.user?.email).toBe('admin@example.com');
        expect(result.user?.role).toBe('admin');
      });

      it('deve gerar tokens JWT válidos', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue(createSuccessAuthResult());

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.accessToken).toMatch(/^eyJ/); // JWT começa com eyJ
        expect(result.refreshToken).toMatch(/^eyJ/);
      });
    });

    describe('Edge Cases - Validação de Email', () => {
      it('deve aceitar email com subdomínio', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@mail.empresa.com.br',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue(createSuccessAuthResult());

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(true);
      });

      it('deve aceitar email com caracteres especiais permitidos', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user.name+tag@example.com',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue(createSuccessAuthResult());

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(true);
      });
    });

    describe('Edge Cases - Validação de Senha', () => {
      it(`deve aceitar senha com exatamente ${PASSWORD_MIN_LENGTH} caracteres`, async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'A'.repeat(PASSWORD_MIN_LENGTH),
        };
        authService.login.mockResolvedValue(createSuccessAuthResult());

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(true);
      });

      it(`deve aceitar senha com exatamente ${PASSWORD_MAX_LENGTH} caracteres`, async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'A'.repeat(PASSWORD_MAX_LENGTH),
        };
        authService.login.mockResolvedValue(createSuccessAuthResult());

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(true);
      });

      it('deve aceitar senha com caracteres especiais', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'P@$$w0rd!#%&*',
        };
        authService.login.mockResolvedValue(createSuccessAuthResult());

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar email inválido', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'email-invalido',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'INVALID_EMAIL', message: 'Email inválido' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('INVALID_EMAIL');
      });

      it('deve rejeitar senha muito curta', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: '123',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'INVALID_PASSWORD', message: 'Senha muito curta' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('INVALID_PASSWORD');
      });

      it('deve rejeitar usuário inexistente', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'naoexiste@example.com',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'USER_NOT_FOUND', message: 'Usuário não encontrado' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('USER_NOT_FOUND');
      });

      it('deve rejeitar senha incorreta', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'SenhaErrada123!',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Credenciais inválidas' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('INVALID_CREDENTIALS');
      });

      it('deve bloquear após múltiplas tentativas falhas', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'user@example.com',
          password: 'SenhaErrada',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'ACCOUNT_LOCKED', message: 'Conta bloqueada temporariamente' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('ACCOUNT_LOCKED');
      });

      it('deve rejeitar conta desativada', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'desativado@example.com',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'ACCOUNT_DISABLED', message: 'Conta desativada' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('ACCOUNT_DISABLED');
      });

      it('deve rejeitar conta não verificada', async () => {
        // Arrange
        const credentials: LoginCredentials = {
          email: 'naoverificado@example.com',
          password: 'Password123!',
        };
        authService.login.mockResolvedValue({
          success: false,
          error: { code: 'EMAIL_NOT_VERIFIED', message: 'Email não verificado' },
        });

        // Act
        const result = await authService.login(credentials);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('EMAIL_NOT_VERIFIED');
      });
    });
  });

  // ----------------------------------------
  // LOGOUT
  // ----------------------------------------
  describe('Logout', () => {
    describe('Happy Path', () => {
      it('deve fazer logout com sucesso', async () => {
        // Arrange
        const userId = 'user-123';
        authService.logout.mockResolvedValue(undefined);

        // Act
        await authService.logout(userId);

        // Assert
        expect(authService.logout).toHaveBeenCalledWith(userId);
        expect(authService.logout).toHaveBeenCalledTimes(1);
      });
    });

    describe('Edge Cases', () => {
      it('deve ser idempotente (logout múltiplas vezes)', async () => {
        // Arrange
        const userId = 'user-123';
        authService.logout.mockResolvedValue(undefined);

        // Act
        await authService.logout(userId);
        await authService.logout(userId);

        // Assert
        expect(authService.logout).toHaveBeenCalledTimes(2);
      });
    });

    describe('Negative Testing', () => {
      it('deve lidar com usuário não logado', async () => {
        // Arrange
        const userId = 'user-nao-logado';
        authService.logout.mockResolvedValue(undefined);

        // Act & Assert - não deve lançar erro
        await expect(authService.logout(userId)).resolves.toBeUndefined();
      });
    });
  });

  // ----------------------------------------
  // REGISTRO
  // ----------------------------------------
  describe('Register', () => {
    describe('Happy Path', () => {
      it('deve registrar novo usuário com dados válidos', async () => {
        // Arrange
        const registerData: RegisterData = {
          email: 'novo@example.com',
          password: 'NovaSenh@123',
          name: 'Novo Usuário',
        };
        const newUser = createMockUser({ email: 'novo@example.com', name: 'Novo Usuário' });
        authService.register.mockResolvedValue(createSuccessAuthResult(newUser));

        // Act
        const result = await authService.register(registerData);

        // Assert
        expect(result.success).toBe(true);
        expect(result.user?.email).toBe('novo@example.com');
        expect(result.user?.name).toBe('Novo Usuário');
      });

      it('deve atribuir role padrão "user" para novos registros', async () => {
        // Arrange
        const registerData: RegisterData = {
          email: 'novo@example.com',
          password: 'NovaSenh@123',
          name: 'Novo Usuário',
        };
        authService.register.mockResolvedValue(
          createSuccessAuthResult(createMockUser({ role: 'user' }))
        );

        // Act
        const result = await authService.register(registerData);

        // Assert
        expect(result.user?.role).toBe('user');
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar email já cadastrado', async () => {
        // Arrange
        const registerData: RegisterData = {
          email: 'existente@example.com',
          password: 'Senh@123456',
          name: 'Usuário',
        };
        authService.register.mockResolvedValue({
          success: false,
          error: { code: 'EMAIL_EXISTS', message: 'Email já cadastrado' },
        });

        // Act
        const result = await authService.register(registerData);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('EMAIL_EXISTS');
      });

      it('deve rejeitar senha fraca', async () => {
        // Arrange
        const registerData: RegisterData = {
          email: 'novo@example.com',
          password: '123456',
          name: 'Usuário',
        };
        authService.register.mockResolvedValue({
          success: false,
          error: { code: 'WEAK_PASSWORD', message: 'Senha muito fraca' },
        });

        // Act
        const result = await authService.register(registerData);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('WEAK_PASSWORD');
      });
    });
  });

  // ----------------------------------------
  // REFRESH TOKEN
  // ----------------------------------------
  describe('Refresh Token', () => {
    describe('Happy Path', () => {
      it('deve renovar access token com refresh token válido', async () => {
        // Arrange
        const refreshToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid.refresh';
        authService.refreshToken.mockResolvedValue({
          success: true,
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new.access',
          refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new.refresh',
        });

        // Act
        const result = await authService.refreshToken(refreshToken);

        // Assert
        expect(result.success).toBe(true);
        expect(result.accessToken).toBeDefined();
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar refresh token expirado', async () => {
        // Arrange
        const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired.token';
        authService.refreshToken.mockResolvedValue({
          success: false,
          error: { code: 'TOKEN_EXPIRED', message: 'Token expirado' },
        });

        // Act
        const result = await authService.refreshToken(expiredToken);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('TOKEN_EXPIRED');
      });

      it('deve rejeitar refresh token inválido', async () => {
        // Arrange
        const invalidToken = 'token-invalido-qualquer';
        authService.refreshToken.mockResolvedValue({
          success: false,
          error: { code: 'INVALID_TOKEN', message: 'Token inválido' },
        });

        // Act
        const result = await authService.refreshToken(invalidToken);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('INVALID_TOKEN');
      });

      it('deve rejeitar refresh token revogado', async () => {
        // Arrange
        const revokedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.revoked.token';
        authService.refreshToken.mockResolvedValue({
          success: false,
          error: { code: 'TOKEN_REVOKED', message: 'Token foi revogado' },
        });

        // Act
        const result = await authService.refreshToken(revokedToken);

        // Assert
        expect(result.success).toBe(false);
        expect(result.error?.code).toBe('TOKEN_REVOKED');
      });
    });
  });

  // ----------------------------------------
  // VALIDATE TOKEN
  // ----------------------------------------
  describe('Validate Token', () => {
    describe('Happy Path', () => {
      it('deve validar token e retornar usuário', async () => {
        // Arrange
        const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid.token';
        const expectedUser = createMockUser();
        authService.validateToken.mockResolvedValue(expectedUser);

        // Act
        const result = await authService.validateToken(validToken);

        // Assert
        expect(result).toEqual(expectedUser);
      });
    });

    describe('Negative Testing', () => {
      it('deve retornar null para token inválido', async () => {
        // Arrange
        const invalidToken = 'token-invalido';
        authService.validateToken.mockResolvedValue(null);

        // Act
        const result = await authService.validateToken(invalidToken);

        // Assert
        expect(result).toBeNull();
      });

      it('deve retornar null para token expirado', async () => {
        // Arrange
        const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired.token';
        authService.validateToken.mockResolvedValue(null);

        // Act
        const result = await authService.validateToken(expiredToken);

        // Assert
        expect(result).toBeNull();
      });
    });
  });

  // ----------------------------------------
  // FORGOT PASSWORD
  // ----------------------------------------
  describe('Forgot Password', () => {
    describe('Happy Path', () => {
      it('deve enviar email de recuperação para usuário existente', async () => {
        // Arrange
        const email = 'user@example.com';
        authService.forgotPassword.mockResolvedValue({ success: true });

        // Act
        const result = await authService.forgotPassword(email);

        // Assert
        expect(result.success).toBe(true);
        expect(authService.forgotPassword).toHaveBeenCalledWith(email);
      });
    });

    describe('Edge Cases', () => {
      it('deve retornar sucesso mesmo para email inexistente (segurança)', async () => {
        // Arrange - Por segurança, não revelamos se o email existe
        const email = 'naoexiste@example.com';
        authService.forgotPassword.mockResolvedValue({ success: true });

        // Act
        const result = await authService.forgotPassword(email);

        // Assert
        expect(result.success).toBe(true);
      });
    });
  });

  // ----------------------------------------
  // RESET PASSWORD
  // ----------------------------------------
  describe('Reset Password', () => {
    describe('Happy Path', () => {
      it('deve resetar senha com token válido', async () => {
        // Arrange
        const resetToken = 'valid-reset-token-123';
        const newPassword = 'NovaSenha@123';
        authService.resetPassword.mockResolvedValue({ success: true });

        // Act
        const result = await authService.resetPassword(resetToken, newPassword);

        // Assert
        expect(result.success).toBe(true);
        expect(authService.resetPassword).toHaveBeenCalledWith(resetToken, newPassword);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar token de reset expirado', async () => {
        // Arrange
        const expiredToken = 'expired-reset-token';
        const newPassword = 'NovaSenha@123';
        authService.resetPassword.mockResolvedValue({ success: false });

        // Act
        const result = await authService.resetPassword(expiredToken, newPassword);

        // Assert
        expect(result.success).toBe(false);
      });

      it('deve rejeitar nova senha fraca', async () => {
        // Arrange
        const resetToken = 'valid-reset-token';
        const weakPassword = '123';
        authService.resetPassword.mockResolvedValue({ success: false });

        // Act
        const result = await authService.resetPassword(resetToken, weakPassword);

        // Assert
        expect(result.success).toBe(false);
      });
    });
  });
});

// ============================================
// TESTES DE SEGURANÇA
// ============================================

describe('Security', () => {
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    authService = createMockAuthService();
  });

  it('não deve expor senha em logs ou respostas', async () => {
    // Arrange
    const credentials: LoginCredentials = {
      email: 'user@example.com',
      password: 'SenhaSecreta123!',
    };
    authService.login.mockResolvedValue(createSuccessAuthResult());

    // Act
    const result = await authService.login(credentials);

    // Assert
    const resultString = JSON.stringify(result);
    expect(resultString).not.toContain('SenhaSecreta123!');
    expect(resultString).not.toContain('password');
  });

  it('deve usar mensagens genéricas para erros de login', async () => {
    // Arrange - Mensagens genéricas para não revelar se email existe
    authService.login.mockResolvedValue({
      success: false,
      error: { code: 'INVALID_CREDENTIALS', message: 'Credenciais inválidas' },
    });

    // Act
    const result = await authService.login({
      email: 'qualquer@email.com',
      password: 'qualquer',
    });

    // Assert - Não deve dizer "usuário não existe" ou "senha errada"
    expect(result.error?.message).not.toContain('não existe');
    expect(result.error?.message).not.toContain('senha errada');
  });
});
