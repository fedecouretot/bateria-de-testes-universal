/// <reference types="cypress" />

describe("CRM - AsyncClientFilter Request Cancellation", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  beforeEach(() => {
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.wait(2000);
  });

  it("Deve enviar apenas uma requisição após digitar 3+ caracteres", () => {
    // Mock API com resposta atrasada
    cy.intercept("GET", "**/business-partners/**", {
      statusCode: 200,
      body: {
        data: [
          {
            CardCode: "TEST001",
            CardName: "Test Client ABC",
            FederalTaxID: "12345678000123",
            BPAddresses: [{ City: "São Paulo", State: "SP" }],
          },
        ],
      },
      delay: 100,
    }).as("searchClients");

    // Clicar em novo pedido para acessar formulário
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Buscar campo de cliente usando seletores do padrão
    cy.get('[data-teste-id="order-client-select"], [data-select-id="cliente"]', { timeout: 10000 })
      .should("be.visible")
      .click();

    // Digitar no campo de busca
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .type("ABC");

    // Validar que apenas uma requisição foi feita
    cy.wait("@searchClients", { timeout: 10000 });
    cy.get("@searchClients.all").should("have.length", 1);
  });

  it("Deve cancelar requisição anterior quando continua digitando", () => {
    let firstRequestMade = false;

    // Mock API com cancelamento
    cy.intercept("GET", "**/business-partners/**", (req) => {
      if (req.url.includes("ABC") && !firstRequestMade) {
        firstRequestMade = true;
        req.destroy();
      } else if (req.url.includes("ABCD")) {
        req.reply({
          statusCode: 200,
          body: {
            data: [
              {
                CardCode: "TEST002",
                CardName: "Test Client ABCD",
                FederalTaxID: "12345678000124",
                BPAddresses: [{ City: "Rio de Janeiro", State: "RJ" }],
              },
            ],
          },
        });
      }
    }).as("searchClients");

    // Acessar formulário de pedido
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Buscar campo de cliente
    cy.get('[data-teste-id="order-client-select"], [data-select-id="cliente"]', { timeout: 10000 })
      .should("be.visible")
      .click();

    // Digitar rápido para cancelar primeira requisição
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .type("ABC");
    cy.wait(300);
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .type("D");

    // Validar que apenas requisição final foi completada
    cy.wait("@searchClients", { timeout: 10000 });
    cy.get("@searchClients.all").should("have.length", 1);
    cy.get("@searchClients").should((interception) => {
      expect(interception.request.url).to.contain("ABCD");
    });
  });

  it("Não deve fazer requisições para menos de 3 caracteres", () => {
    // Monitorar chamadas da API
    cy.intercept("GET", "**/business-partners/**").as("searchClients");

    // Acessar formulário de pedido
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Buscar campo de cliente
    cy.get('[data-teste-id="order-client-select"], [data-select-id="cliente"]', { timeout: 10000 })
      .should("be.visible")
      .click();

    // Digitar 1 caractere
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .type("A");
    cy.wait(600);

    // Limpar e digitar 2 caracteres
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .clear()
      .type("AB");
    cy.wait(600);

    // Validar que nenhuma requisição foi feita
    cy.get("@searchClients.all").should("have.length", 0);
  });

  it("Deve ignorar respostas de requisições canceladas", () => {
    let firstRequestCancelled = false;

    // Mock com resposta atrasada para simular cancelamento
    cy.intercept("GET", "**/business-partners/**", (req) => {
      if (req.url.includes("ABC") && !firstRequestCancelled) {
        firstRequestCancelled = true;
        setTimeout(() => {
          req.reply({
            statusCode: 200,
            body: {
              data: [
                {
                  CardCode: "OLD001",
                  CardName: "Old Result",
                  FederalTaxID: "11111111111111",
                  BPAddresses: [{ City: "Cidade Velha", State: "CV" }],
                },
              ],
            },
          });
        }, 1000);
      } else if (req.url.includes("ABCD")) {
        req.reply({
          statusCode: 200,
          body: {
            data: [
              {
                CardCode: "NEW001",
                CardName: "New Result",
                FederalTaxID: "22222222222222",
                BPAddresses: [{ City: "Cidade Nova", State: "CN" }],
              },
            ],
          },
        });
      }
    }).as("searchClients");

    // Acessar formulário de pedido
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Buscar campo de cliente
    cy.get('[data-teste-id="order-client-select"], [data-select-id="cliente"]', { timeout: 10000 })
      .should("be.visible")
      .click();

    // Digitação rápida para disparar cancelamento
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .type("ABC");
    cy.wait(200);
    cy.get('[data-teste-id="order-client-select"] input, [data-select-id="cliente"] input')
      .first()
      .type("D");

    // Validar que apenas novo resultado aparece
    cy.contains("New Result", { timeout: 10000 }).should("exist");
    cy.contains("Old Result").should("not.exist");
  });
});
