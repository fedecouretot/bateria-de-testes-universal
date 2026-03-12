describe("deve iniciar sessao e criar novos cadastros", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve criar todos os cadastros do JSON", () => {
    cy.log("Iniciando login...");
    cy.login(emailValido, senhaValida);

    cy.log("Verificando URL após login...");
    cy.url().should("include", "/orders");

    cy.log("Clicando em Cadastros...");
    cy.contains("Cadastros").should("be.visible").click();

    cy.log("Carregando fixture cadastros.json...");
    cy.fixture("cadastros.json").then((cadastros) => {
      function criarCadastroSeq(index) {
        cy.log(`Entrou em criarCadastroSeq com index: ${index}`);

        if (index >= cadastros.length) {
          cy.log("✅ Todos os cadastros foram processados");

          cy.log("Voltando para tela de Cadastros...");
          cy.contains("Cadastros", { timeout: 10000 })
            .should("be.visible")
            .click();

          return;
        }

        const cadastro = cadastros[index];
        cy.log(`Criando cadastro para CNPJ: ${cadastro.cnpj}`);

        cy.log("Verificando se botão Novo cadastro existe...");
        cy.contains("Novo cadastro", { timeout: 5000 }).then(($btn) => {
          if ($btn.length > 0) {
            cy.wrap($btn).click();

            cy.log("Chamando cy.criarNovoCadastro...");
            cy.criarNovoCadastro(cadastro).then(() => {
              cy.log("Terminou cy.criarNovoCadastro");

              cy.log("Verificando se existe opção no autocomplete...");
              cy.get("body").then(($body) => {
                if ($body.find('[role="option"]').length > 0) {
                  cy.log("Encontrou opções no autocomplete");
                  cy.get('[role="option"]').first().click();
                  cy.log("Opção encontrada e clicada");
                } else {
                  cy.log("Nenhuma opção encontrada para o CNPJ");
                }
              });

              if (index < cadastros.length - 1) {
                cy.log("Voltando para lista de cadastros...");
                cy.contains("Voltar", { timeout: 10000 })
                  .scrollIntoView()
                  .should("be.visible")
                  .click();
              }

              cy.log("Esperando 30s antes do próximo cadastro...");
              cy.wait(30000).then(() => {
                cy.log("Chamando próximo cadastro...");
                criarCadastroSeq(index + 1);
              });
            });
          } else {
            cy.log(
              "🚫 Botão Novo cadastro não apareceu. Pulando para o próximo cadastro."
            );
            criarCadastroSeq(index + 1);
          }
        });
      }

      // ✅ Inicia o fluxo apenas aqui!
      criarCadastroSeq(0);
    });
  });
});
