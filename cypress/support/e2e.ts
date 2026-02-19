/// <reference types="cypress" />
import '@testing-library/cypress/add-commands';

// ============================================
// COMANDOS CUSTOMIZADOS
// ============================================

/**
 * Login via API (mais rápido que via UI)
 */
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.request({
    method: 'POST',
    url: '/api/auth/login',
    body: { email, password },
  }).then((response) => {
    window.localStorage.setItem('token', response.body.token);
  });
});

/**
 * Login via UI
 */
Cypress.Commands.add('loginUI', (email: string, password: string) => {
  cy.visit('/login');
  cy.get('[data-testid="email-input"]').type(email);
  cy.get('[data-testid="password-input"]').type(password);
  cy.get('[data-testid="login-button"]').click();
  cy.url().should('not.include', '/login');
});

/**
 * Logout
 */
Cypress.Commands.add('logout', () => {
  window.localStorage.removeItem('token');
  cy.visit('/');
});

/**
 * Interceptar e mockar API
 */
Cypress.Commands.add('mockApi', (method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH', url: string, response: object, statusCode = 200) => {
  cy.intercept(method, url, {
    statusCode,
    body: response,
  }).as(url.replace(/\//g, '_'));
});

/**
 * Esperar carregamento da página
 */
Cypress.Commands.add('waitForPageLoad', () => {
  cy.get('[data-testid="loading"]').should('not.exist');
});

/**
 * Preencher formulário com objeto de dados
 */
Cypress.Commands.add('fillForm', (formData: Record<string, string>) => {
  Object.entries(formData).forEach(([field, value]) => {
    cy.get(`[data-testid="${field}"]`).clear().type(value);
  });
});

/**
 * Verificar toast/notificação
 */
Cypress.Commands.add('shouldShowToast', (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
  cy.get(`[data-testid="toast-${type}"]`)
    .should('be.visible')
    .and('contain', message);
});

/**
 * Tirar screenshot com nome descritivo
 */
Cypress.Commands.add('takeScreenshot', (name: string) => {
  cy.screenshot(`${Cypress.currentTest.title}-${name}`, {
    capture: 'viewport',
  });
});

// ============================================
// DECLARAÇÃO DE TIPOS
// ============================================

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      loginUI(email: string, password: string): Chainable<void>;
      logout(): Chainable<void>;
      mockApi(method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH', url: string, response: object, statusCode?: number): Chainable<void>;
      waitForPageLoad(): Chainable<void>;
      fillForm(formData: Record<string, string>): Chainable<void>;
      shouldShowToast(message: string, type?: 'success' | 'error' | 'warning'): Chainable<void>;
      takeScreenshot(name: string): Chainable<void>;
      tab(): Chainable<void>;
    }
  }
}

export {};
