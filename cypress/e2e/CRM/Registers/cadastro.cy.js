describe("CRM - Cadastro de Clientes", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  beforeEach(() => {
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
  });

  it("Deve acessar a tela de clientes", () => {
    cy.get('[data-teste-id="menu-clients"], [href*="client"], a').contains(/client/i).click();
    cy.url().should("include", "/client");
  });

  it("Deve exibir lista de clientes", () => {
    cy.get('[data-teste-id="menu-clients"], [href*="client"], a').contains(/client/i).click();
    cy.get('[data-teste-id="clients-list"], table, .client-list').should("be.visible");
  });
});
