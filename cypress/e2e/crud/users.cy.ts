/**
 * Template: Teste E2E com Cypress - CRUD de Usuários
 * 
 * Demonstra boas práticas para testar operações CRUD:
 * - Intercept de API para isolamento
 * - Fixtures para dados de teste
 * - Custom Commands para reutilização
 */

describe('CRUD de Usuários', () => {
  beforeEach(() => {
    // Simular autenticação
    cy.window().then((win) => {
      win.localStorage.setItem('token', 'fake-jwt-token');
    });

    cy.intercept('GET', '/api/auth/me', {
      statusCode: 200,
      body: { id: '1', email: 'admin@test.com', role: 'admin' },
    });
  });

  // ============================================
  // CREATE (Criar)
  // ============================================
  describe('Create - Criar Usuário', () => {
    it('deve criar usuário com dados válidos', () => {
      // Arrange
      const newUser = {
        name: 'Novo Usuário',
        email: 'novo@test.com',
        role: 'user',
      };

      cy.intercept('POST', '/api/users', {
        statusCode: 201,
        body: { id: '100', ...newUser },
      }).as('createUser');

      // Act
      cy.visit('/users/new');
      cy.get('[data-testid="name-input"]').type(newUser.name);
      cy.get('[data-testid="email-input"]').type(newUser.email);
      cy.get('[data-testid="role-select"]').select(newUser.role);
      cy.get('[data-testid="submit-button"]').click();

      // Assert
      cy.wait('@createUser').its('request.body').should('deep.include', newUser);
      cy.get('[data-testid="toast-success"]').should('contain', 'criado');
      cy.url().should('include', '/users');
    });

    it('deve mostrar erro ao criar usuário com email duplicado', () => {
      // Arrange
      cy.intercept('POST', '/api/users', {
        statusCode: 409,
        body: { error: 'Email já cadastrado' },
      }).as('createUser');

      // Act
      cy.visit('/users/new');
      cy.get('[data-testid="name-input"]').type('Usuário');
      cy.get('[data-testid="email-input"]').type('existente@test.com');
      cy.get('[data-testid="role-select"]').select('user');
      cy.get('[data-testid="submit-button"]').click();

      // Assert
      cy.wait('@createUser');
      cy.get('[data-testid="error-message"]').should('contain', 'já cadastrado');
    });

    it('deve validar campos obrigatórios', () => {
      // Arrange
      cy.visit('/users/new');

      // Act
      cy.get('[data-testid="submit-button"]').click();

      // Assert
      cy.get('[data-testid="name-error"]').should('be.visible');
      cy.get('[data-testid="email-error"]').should('be.visible');
    });
  });

  // ============================================
  // READ (Ler/Listar)
  // ============================================
  describe('Read - Listar Usuários', () => {
    it('deve listar todos os usuários', () => {
      // Arrange
      const users = [
        { id: '1', name: 'User 1', email: 'user1@test.com', role: 'admin' },
        { id: '2', name: 'User 2', email: 'user2@test.com', role: 'user' },
        { id: '3', name: 'User 3', email: 'user3@test.com', role: 'user' },
      ];

      cy.intercept('GET', '/api/users*', {
        statusCode: 200,
        body: { data: users, total: 3, page: 1, limit: 10 },
      }).as('getUsers');

      // Act
      cy.visit('/users');

      // Assert
      cy.wait('@getUsers');
      cy.get('[data-testid="users-table"]').should('be.visible');
      cy.get('[data-testid="user-row"]').should('have.length', 3);
    });

    it('deve mostrar mensagem quando não há usuários', () => {
      // Arrange
      cy.intercept('GET', '/api/users*', {
        statusCode: 200,
        body: { data: [], total: 0, page: 1, limit: 10 },
      }).as('getUsers');

      // Act
      cy.visit('/users');

      // Assert
      cy.wait('@getUsers');
      cy.get('[data-testid="empty-state"]').should('contain', 'Nenhum usuário');
    });

    it('deve filtrar usuários por nome', () => {
      // Arrange
      cy.intercept('GET', '/api/users*', {
        statusCode: 200,
        body: { data: [{ id: '1', name: 'João', email: 'joao@test.com' }], total: 1 },
      }).as('getUsers');

      // Act
      cy.visit('/users');
      cy.get('[data-testid="search-input"]').type('João');
      cy.get('[data-testid="search-button"]').click();

      // Assert
      cy.wait('@getUsers').its('request.url').should('include', 'search=Jo');
      cy.get('[data-testid="user-row"]').should('have.length', 1);
    });

    it('deve paginar resultados', () => {
      // Arrange
      cy.intercept('GET', '/api/users?page=1*', {
        body: { data: Array(10).fill({ id: '1', name: 'User' }), total: 25, page: 1 },
      }).as('page1');

      cy.intercept('GET', '/api/users?page=2*', {
        body: { data: Array(10).fill({ id: '11', name: 'User' }), total: 25, page: 2 },
      }).as('page2');

      // Act
      cy.visit('/users');
      cy.wait('@page1');
      cy.get('[data-testid="pagination-next"]').click();

      // Assert
      cy.wait('@page2').its('request.url').should('include', 'page=2');
    });

    it('deve exibir detalhes do usuário', () => {
      // Arrange
      const user = {
        id: '1',
        name: 'Usuário Teste',
        email: 'teste@test.com',
        role: 'admin',
        createdAt: '2024-01-01',
      };

      cy.intercept('GET', '/api/users/1', {
        statusCode: 200,
        body: user,
      }).as('getUser');

      // Act
      cy.visit('/users/1');

      // Assert
      cy.wait('@getUser');
      cy.get('[data-testid="user-name"]').should('contain', user.name);
      cy.get('[data-testid="user-email"]').should('contain', user.email);
      cy.get('[data-testid="user-role"]').should('contain', user.role);
    });

    it('deve mostrar 404 para usuário inexistente', () => {
      // Arrange
      cy.intercept('GET', '/api/users/999', {
        statusCode: 404,
        body: { error: 'Usuário não encontrado' },
      }).as('getUser');

      // Act
      cy.visit('/users/999');

      // Assert
      cy.wait('@getUser');
      cy.get('[data-testid="not-found"]').should('be.visible');
    });
  });

  // ============================================
  // UPDATE (Atualizar)
  // ============================================
  describe('Update - Atualizar Usuário', () => {
    beforeEach(() => {
      cy.intercept('GET', '/api/users/1', {
        statusCode: 200,
        body: { id: '1', name: 'Original', email: 'original@test.com', role: 'user' },
      }).as('getUser');
    });

    it('deve atualizar dados do usuário', () => {
      // Arrange
      cy.intercept('PUT', '/api/users/1', {
        statusCode: 200,
        body: { id: '1', name: 'Atualizado', email: 'atualizado@test.com', role: 'admin' },
      }).as('updateUser');

      // Act
      cy.visit('/users/1/edit');
      cy.wait('@getUser');
      cy.get('[data-testid="name-input"]').clear().type('Atualizado');
      cy.get('[data-testid="email-input"]').clear().type('atualizado@test.com');
      cy.get('[data-testid="role-select"]').select('admin');
      cy.get('[data-testid="submit-button"]').click();

      // Assert
      cy.wait('@updateUser').its('request.body').should('deep.include', {
        name: 'Atualizado',
        email: 'atualizado@test.com',
        role: 'admin',
      });
      cy.get('[data-testid="toast-success"]').should('contain', 'atualizado');
    });

    it('deve mostrar erro ao atualizar com email duplicado', () => {
      // Arrange
      cy.intercept('PUT', '/api/users/1', {
        statusCode: 409,
        body: { error: 'Email já está em uso' },
      }).as('updateUser');

      // Act
      cy.visit('/users/1/edit');
      cy.wait('@getUser');
      cy.get('[data-testid="email-input"]').clear().type('duplicado@test.com');
      cy.get('[data-testid="submit-button"]').click();

      // Assert
      cy.wait('@updateUser');
      cy.get('[data-testid="error-message"]').should('contain', 'já está em uso');
    });

    it('deve cancelar edição e voltar', () => {
      // Arrange & Act
      cy.visit('/users/1/edit');
      cy.wait('@getUser');
      cy.get('[data-testid="name-input"]').clear().type('Modificado');
      cy.get('[data-testid="cancel-button"]').click();

      // Assert
      cy.url().should('not.include', '/edit');
    });
  });

  // ============================================
  // DELETE (Excluir)
  // ============================================
  describe('Delete - Excluir Usuário', () => {
    it('deve excluir usuário com confirmação', () => {
      // Arrange
      cy.intercept('GET', '/api/users*', {
        body: { data: [{ id: '1', name: 'User', email: 'user@test.com' }], total: 1 },
      });

      cy.intercept('DELETE', '/api/users/1', {
        statusCode: 204,
      }).as('deleteUser');

      // Act
      cy.visit('/users');
      cy.get('[data-testid="delete-button-1"]').click();
      cy.get('[data-testid="confirm-delete"]').click();

      // Assert
      cy.wait('@deleteUser');
      cy.get('[data-testid="toast-success"]').should('contain', 'excluído');
    });

    it('deve cancelar exclusão', () => {
      // Arrange
      cy.intercept('GET', '/api/users*', {
        body: { data: [{ id: '1', name: 'User', email: 'user@test.com' }], total: 1 },
      });

      // Act
      cy.visit('/users');
      cy.get('[data-testid="delete-button-1"]').click();
      cy.get('[data-testid="cancel-delete"]').click();

      // Assert
      cy.get('[data-testid="confirm-modal"]').should('not.exist');
      cy.get('[data-testid="user-row"]').should('have.length', 1);
    });

    it('deve mostrar erro ao tentar excluir usuário com dependências', () => {
      // Arrange
      cy.intercept('GET', '/api/users*', {
        body: { data: [{ id: '1', name: 'User', email: 'user@test.com' }], total: 1 },
      });

      cy.intercept('DELETE', '/api/users/1', {
        statusCode: 400,
        body: { error: 'Não é possível excluir. Usuário possui dados vinculados.' },
      }).as('deleteUser');

      // Act
      cy.visit('/users');
      cy.get('[data-testid="delete-button-1"]').click();
      cy.get('[data-testid="confirm-delete"]').click();

      // Assert
      cy.wait('@deleteUser');
      cy.get('[data-testid="error-message"]').should('contain', 'dados vinculados');
    });
  });

  // ============================================
  // PERMISSÕES
  // ============================================
  describe('Permissões', () => {
    it('não deve permitir criar usuário sem permissão', () => {
      // Arrange - Usuário sem permissão de admin
      cy.window().then((win) => {
        win.localStorage.setItem('token', 'regular-user-token');
      });

      cy.intercept('GET', '/api/auth/me', {
        statusCode: 200,
        body: { id: '1', email: 'user@test.com', role: 'user' },
      });

      // Act
      cy.visit('/users/new');

      // Assert - Deve redirecionar ou mostrar erro
      cy.url().should('not.include', '/users/new');
    });

    it('não deve mostrar botão de exclusão para não-admin', () => {
      // Arrange
      cy.window().then((win) => {
        win.localStorage.setItem('token', 'regular-user-token');
      });

      cy.intercept('GET', '/api/auth/me', {
        body: { id: '1', role: 'user' },
      });

      cy.intercept('GET', '/api/users*', {
        body: { data: [{ id: '2', name: 'Other User' }], total: 1 },
      });

      // Act
      cy.visit('/users');

      // Assert
      cy.get('[data-testid="delete-button-2"]').should('not.exist');
    });
  });
});
