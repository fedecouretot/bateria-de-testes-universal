/// <reference types="cypress" />

const aprovarPrimeiroPedidoSeExistir = () => {
  cy.visit("/orders");

  cy.get('a[href="/pre-orders"]', { timeout: 15000 })
    .should("be.visible")
    .click();

  cy.get("table tbody tr", { timeout: 15000 }).should(
    "have.length.greaterThan",
    0
  );

  cy.get("table tbody tr")
    .first()
    .within(() => {
      // Procura o primeiro botão em qualquer coluna
      cy.get("button").first().as("btnAcao");
    });

  cy.get("@btnAcao")
    .should("exist")
    .then(($btn) => {
      if ($btn.is(":visible")) {
        cy.wrap($btn).click();
      } else {
        cy.log("Botão de ação não está visível, pulando clique.");
        // Opcional: cy.wrap($btn).scrollIntoView();
      }
    });

  cy.get("button", { timeout: 15000 }).then(($buttons) => {
    const botaoAprovar = $buttons.filter((i, el) =>
      el.innerText.includes("Aprovar")
    );

    if (botaoAprovar.length) {
      cy.wrap(botaoAprovar).as("btnAprovar"); // Salva referência
      cy.get("@btnAprovar").click();

      cy.get("button", { timeout: 15000 }).then(($confirmButtons) => {
        const botaoConfirmar = $confirmButtons.filter((i, el) =>
          el.innerText.includes("Confirmar")
        );

        if (botaoConfirmar.length) {
          cy.wrap(botaoConfirmar).as("btnConfirmar");
          cy.get("@btnConfirmar").click();
        } else {
          cy.log("Botão Confirmar não encontrado");
        }
      });
    } else {
      cy.log("Botão Aprovar não encontrado");
    }
  });
};

describe("fazer login e aprovar pedidos", () => {
  const perfis = [
    {
      role: "gerente",
      email: Cypress.env("login_gerente"),
      senha: Cypress.env("senha_gerente"),
    },
    {
      role: "diretor",
      email: Cypress.env("login_diretor"),
      senha: Cypress.env("senha_diretor"),
    },
    {
      role: "cobranca",
      email: Cypress.env("login_cobranca"),
      senha: Cypress.env("senha_cobranca"),
    },
  ];

  perfis.forEach(({ role, email, senha }) => {
    it(`deve fazer login como ${role} e aprovar o pedido se disponível`, () => {
      cy.login(email, senha);
      cy.url({ timeout: 10000 }).should("include", "/orders");
      cy.viewport(1280, 800);
      aprovarPrimeiroPedidoSeExistir();
    });
  });
});
