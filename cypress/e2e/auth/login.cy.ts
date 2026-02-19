/**
 * Template: Teste E2E com Cypress - Fluxo de Login
 * 
 * Demonstra boas práticas:
 * - Padrão AAA (Arrange, Act, Assert)
 * - Happy Path primeiro
 * - Edge Cases e Negative Testing
 * - Uso de data-testid para seletores
 * - Intercept de API para testes isolados
 */

describe('Fluxo de Login', () => {
  beforeEach(() => {
    // Limpar estado antes de cada teste
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // ============================================
  // HAPPY PATH
  // ============================================
  describe('Happy Path', () => {
    it('deve fazer login com credenciais válidas', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: {
          token: 'fake-jwt-token',
          user: { id: '1', email: 'user@test.com', name: 'Test User' },
        },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('user@test.com');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.wait('@loginRequest');
      cy.url().should('include', '/dashboard');
      cy.get('[data-testid="welcome-message"]').should('contain', 'Test User');
    });

    it('deve manter usuário logado após refresh', () => {
      // Arrange - Login via API (mais rápido)
      cy.intercept('GET', '/api/auth/me', {
        statusCode: 200,
        body: { id: '1', email: 'user@test.com', name: 'Test User' },
      }).as('getMe');
      
      window.localStorage.setItem('token', 'fake-jwt-token');

      // Act
      cy.visit('/dashboard');
      cy.reload();

      // Assert
      cy.wait('@getMe');
      cy.get('[data-testid="welcome-message"]').should('exist');
    });

    it('deve fazer logout corretamente', () => {
      // Arrange
      window.localStorage.setItem('token', 'fake-jwt-token');
      cy.intercept('GET', '/api/auth/me', {
        statusCode: 200,
        body: { id: '1', email: 'user@test.com', name: 'Test User' },
      });

      // Act
      cy.visit('/dashboard');
      cy.get('[data-testid="logout-button"]').click();

      // Assert
      cy.url().should('include', '/login');
      cy.window().its('localStorage.token').should('not.exist');
    });
  });

  // ============================================
  // EDGE CASES
  // ============================================
  describe('Edge Cases', () => {
    it('deve permitir login com email em maiúsculas', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: { token: 'fake-token', user: { email: 'user@test.com' } },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('USER@TEST.COM');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.wait('@loginRequest').its('request.body.email').should('eq', 'USER@TEST.COM');
    });

    it('deve trimmar espaços do email', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: { token: 'fake-token' },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('  user@test.com  ');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.wait('@loginRequest');
      // O backend deve receber o email sem espaços
    });

    it('deve mostrar/ocultar senha ao clicar no ícone', () => {
      // Arrange
      cy.visit('/login');

      // Act & Assert - Senha oculta por padrão
      cy.get('[data-testid="password-input"]').should('have.attr', 'type', 'password');

      // Act - Clicar para mostrar
      cy.get('[data-testid="toggle-password"]').click();
      
      // Assert - Senha visível
      cy.get('[data-testid="password-input"]').should('have.attr', 'type', 'text');

      // Act - Clicar para ocultar novamente
      cy.get('[data-testid="toggle-password"]').click();
      
      // Assert - Senha oculta
      cy.get('[data-testid="password-input"]').should('have.attr', 'type', 'password');
    });
  });

  // ============================================
  // NEGATIVE TESTING
  // ============================================
  describe('Negative Testing', () => {
    it('deve mostrar erro para credenciais inválidas', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 401,
        body: { error: 'Credenciais inválidas' },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('wrong@test.com');
      cy.get('[data-testid="password-input"]').type('WrongPass123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.wait('@loginRequest');
      cy.get('[data-testid="error-message"]').should('contain', 'Credenciais inválidas');
      cy.url().should('include', '/login'); // Não deve redirecionar
    });

    it('deve mostrar erro para usuário inexistente', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 404,
        body: { error: 'Usuário não encontrado' },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('notfound@test.com');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.wait('@loginRequest');
      cy.get('[data-testid="error-message"]').should('be.visible');
    });

    it('deve mostrar erro para conta bloqueada', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 403,
        body: { error: 'Conta bloqueada. Tente novamente em 15 minutos.' },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('blocked@test.com');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.wait('@loginRequest');
      cy.get('[data-testid="error-message"]').should('contain', 'bloqueada');
    });

    it('deve validar email vazio', () => {
      // Arrange
      cy.visit('/login');

      // Act
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.get('[data-testid="email-error"]').should('contain', 'obrigatório');
    });

    it('deve validar senha vazia', () => {
      // Arrange
      cy.visit('/login');

      // Act
      cy.get('[data-testid="email-input"]').type('user@test.com');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.get('[data-testid="password-error"]').should('contain', 'obrigatório');
    });

    it('deve validar formato de email inválido', () => {
      // Arrange
      cy.visit('/login');

      // Act
      cy.get('[data-testid="email-input"]').type('email-invalido');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.get('[data-testid="email-error"]').should('contain', 'inválido');
    });

    it('deve lidar com erro de rede', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        forceNetworkError: true,
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('user@test.com');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert
      cy.get('[data-testid="error-message"]').should('contain', 'conexão');
    });

    it('deve lidar com timeout da API', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        delay: 30000, // 30 segundos
        body: {},
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('user@test.com');
      cy.get('[data-testid="password-input"]').type('Password123!');
      cy.get('[data-testid="login-button"]').click();

      // Assert - Loading deve aparecer
      cy.get('[data-testid="loading"]').should('be.visible');
    });
  });

  // ============================================
  // ACESSIBILIDADE
  // ============================================
  describe('Acessibilidade', () => {
    it('deve permitir navegação por teclado', () => {
      // Arrange
      cy.visit('/login');

      // Act & Assert
      cy.get('[data-testid="email-input"]').focus();
      cy.focused().should('have.attr', 'data-testid', 'email-input');

      cy.get('[data-testid="email-input"]').tab();
      cy.focused().should('have.attr', 'data-testid', 'password-input');

      cy.get('[data-testid="password-input"]').tab();
      cy.focused().should('have.attr', 'data-testid', 'login-button');
    });

    it('deve submeter formulário com Enter', () => {
      // Arrange
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 200,
        body: { token: 'fake-token' },
      }).as('loginRequest');

      // Act
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('user@test.com');
      cy.get('[data-testid="password-input"]').type('Password123!{enter}');

      // Assert
      cy.wait('@loginRequest');
    });
  });

  // ============================================
  // RESPONSIVIDADE
  // ============================================
  describe('Responsividade', () => {
    const viewports: Cypress.ViewportPreset[] = ['iphone-6', 'ipad-2', 'macbook-15'];

    viewports.forEach((viewport) => {
      it(`deve renderizar corretamente em ${viewport}`, () => {
        // Arrange
        cy.viewport(viewport);

        // Act
        cy.visit('/login');

        // Assert
        cy.get('[data-testid="login-form"]').should('be.visible');
        cy.get('[data-testid="email-input"]').should('be.visible');
        cy.get('[data-testid="password-input"]').should('be.visible');
        cy.get('[data-testid="login-button"]').should('be.visible');
      });
    });
  });
});
