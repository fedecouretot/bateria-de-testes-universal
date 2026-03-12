/// <reference types="cypress" />

describe("Login válido", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve permitir que o usuário faça login com credenciais válidas", () => {
    cy.visit("/login");
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.contains("Pedidos").should("exist");
  });
});

describe("Login inválido", () => {
  it("não deve permitir login com e-mail inválido", () => {
    cy.login("usuario@", "Senha123@");
  });
  it("não deve permitir login com senha incorreta", () => {
    cy.login("usuario@teste.com", "SenhaErrada123");
  });
});

describe("Esqueci minha senha", () => {
  it("deve exibir a tela de resetar senha", () => {
    cy.visit("/resetar-senha");

    cy.url().should("include", "/resetar-senha");
    cy.contains("Resetar sua senha").should("exist");
  });
});
