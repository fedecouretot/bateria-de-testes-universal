describe("criar um pedido com desconto de até 3%", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve aplicar o desconto corretamente e aprovar diretamente", () => {
    // login e navegação
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // preencher o formulário
    cy.preencherFormularioAprovacaoDireta();

    // interceptar requisição
    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    // ações de envio
    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 10000,
    }).click();
    cy.get('[data-teste-id="summary-order-continuar-button"]').click();

    cy.testarPedidoAPI();
  });
});

describe("criar um pedido com desconto de 3% até 5%", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve aplicar o desconto corretamente e aprovar Gerente", () => {
    // login e navegação
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // preencher o formulário
    cy.preencherFormularioAprovaGerente();

    // interceptar requisição
    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    // ações de envio
    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 10000,
    }).click();

    cy.get('[data-teste-id="summary-order-continuar-button"]').click();

    cy.testarPedidoAPI();
  });
});

describe("criar um pedido com desconto 5% em diante", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve aplicar o desconto corretamente e aprovar Diretoria", () => {
    // login e navegação
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // preencher o formulário
    cy.preencherFormularioAprovaDiretoria();

    // interceptar requisição
    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    // ações de envio
    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 15000,
    }).click();
    cy.get('[data-testid="order-blocked-button"]').click();
    cy.testarPedidoAPI();
  });
});
