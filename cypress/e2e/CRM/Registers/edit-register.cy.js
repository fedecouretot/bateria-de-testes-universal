function randomString(prefix = "", length = 5) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return prefix + result;
}

function randomNumber(min, max) {
  return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

function randomEmail() {
  return `test${randomNumber(100, 999)}@mail.com`;
}

function randomPhone() {
  return `09${randomNumber(100000000, 999999999)}`;
}

// describe("deve criar um cadastro com CNPJ com mais de uma inscrição estadual", () => {
//   const emailValido = Cypress.env("login_email");
//   const senhaValida = Cypress.env("login_password");

//   it("deve logar, criar um registro PJ e verificar campos de contato", () => {
//     // Login e navegação
//     cy.login(emailValido, senhaValida);
//     cy.url({ timeout: 10000 }).should("include", "/orders");

//     // Clicar no menu Cadastros
//     cy.contains("Cadastros", { timeout: 10000 }).should("be.visible").click();

//     // Clicar no botão Novo cadastro
//     cy.contains("Novo cadastro", { timeout: 10000 })
//       .should("be.visible")
//       .click();

//     // Verifica se a aba de Cadastro está visível
//     cy.contains("Dados Básicos", { timeout: 10000 }).should("exist");
//     // Verifica se os campos obrigatórios estão visíveis
//     cy.contains("CNPJ*").should("exist");
//     cy.contains("Razão social*").should("exist");
//     cy.contains("Nome fantasia").should("exist");
//     cy.contains("CNAE Principal").should("exist");

//     // Verifica botões do modal
//     cy.contains("Pessoa Física").should("exist");
//     cy.contains("Pessoa Jurídica").should("exist");

//     // Clica em Pessoa Jurídica
//     cy.contains("Pessoa Jurídica").click();

//     // Preenche campos Informações de dados Básicos

//     //CNPJ
//     cy.get("#cnpjList").find("input").type("08070566001254");
//     cy.get('[role="option"]', { timeout: 10000 }).first().click();

//     // Razão social
//     cy.get('input[name="razaoSocial"]').type("CAIXA ECONOMICA FEDERAL");

//     // Nome fantasia
//     cy.get('input[name="nomeFantasia"]').type("Cef Matriz");

//     // CNAE Principal
//     cy.get("#cnaeList").find("input").type("1011-2/01");
//     cy.get('[role="option"]').first().click();

//     // Segmentacion testar todos os checkboxes e deixar so Agropecuaria marcado

//     // Marca todos
//     cy.get('[data-testid="revenda-checkbox"]').click();
//     cy.get('[data-testid="agropecuaria-checkbox"]').click();
//     cy.get('[data-testid="cooperativa-checkbox"]').click();
//     cy.get('[data-testid="trading-checkbox"]').click();
//     cy.get('[data-testid="industria-checkbox"]').click();
//     cy.get('[data-testid="outros-checkbox"]').click();

//     // No fim, garante apenas Agropecuaria
//     cy.get('[data-testid="agropecuaria-checkbox"]').click();

//     // Tipo CNPJ testa todos os checkboxes e deixa so Matriz marcado
//     // Marca todos
//     cy.get('[data-testid="matriz-checkbox"]').click();
//     cy.get('[data-testid="filial-checkbox"]').click();

//     // No fim, garante apenas Matriz
//     cy.get('[data-testid="matriz-checkbox"]').click();

//     // Quantidade de filiais

//     // Digita um valor inválido (-1)
//     cy.get('input[name="quantidadeFiliais"]').type("-1");

//     // Limpa o campo e digita valor correto (1)
//     cy.get('input[name="quantidadeFiliais"]').clear().type("2");

//     //Compras totais

//     //Error
//     cy.get('input[name="comprasTotais"]').type("-1").type("-1000");

//     cy.log("error");
//     //OK
//     cy.get('input[name="comprasTotais"]').clear().type("15000");

//     //     //Gerente de conta
//     cy.get("#clientList").find("input").type("David");
//     cy.get('[role="option"]').first().click();

//     //     //Grupo Comercial
//     cy.get("#comercialGroupList").type("Agro");
//     cy.get('[role="option"]').eq(1).click();

//     // Atribuir CTC ctcSelect
//     cy.get('[data-testid="select-ctc"]').click();
//     cy.get('[role="option"]').eq(1).click();

//     // Campo de Observações Gerais

//     cy.get('[data-testid="observacoes-gerais-input"]').type(
//       "Testando Observações gerais do cadastro"
//     );

//     // Verifica se a aba de Consultas  externas está visível
//     cy.contains("Consultas externas", { timeout: 10000 }).should("exist");

//     // Verifica se os campos obrigatórios estão visíveis
//     cy.get("#ufEstado").should("exist").invoke("val");
//     cy.get("#municipio").should("exist").invoke("val");
//     cy.get("#logradouro").should("exist").invoke("val");
//     cy.get('input[name="logradouro"]').should("exist").invoke("val");
//     cy.contains("Ativa").should("exist");

//     // Testando Sintegra

//     cy.contains("Inscrição estadual", { timeout: 10000 }).should("exist");

//     // Preenchendo formulario de Area
//     cy.preencherAreasAleatorias();

//     // Primeiro contato
//     cy.get('[data-testid="telefone-contato-test"]').eq(0).type("09751063239");
//     cy.get('[data-testid="email-contato-test"]')
//       .eq(0)
//       .type("vicente1fleitas1@gmail.com");
//     cy.get('[data-testid="responsavel-contato-test"]').eq(0).type("Vicente");

//     // Adiciona outro contato
//     cy.contains("Adicionar outro contato").click();

//     // Segundo contato
//     cy.get('[data-testid="telefone-contato-test"]').eq(1).type("09876543210");
//     cy.get('[data-testid="email-contato-test"]')
//       .eq(1)
//       .type("contato2@exemplo.com");
//     cy.get('[data-testid="responsavel-contato-test"]').eq(1).type("Contato 2");

//     // Adiciona outro contato
//     cy.contains("Adicionar outro contato").click();

//     // Terceiro contato
//     cy.get('[data-testid="telefone-contato-test"]').eq(2).type("12345679801");
//     cy.get('[data-testid="email-contato-test"]').eq(2).type("jose@gmail.com");
//     cy.get('[data-testid="responsavel-contato-test"]').eq(2).type("Jose");

//     // Documentação Complementar
//     cy.contains("Documentação Complementar", { timeout: 10000 }).should(
//       "exist"
//     );
//     cy.contains(
//       "Certificado de Armazenamento de Agrotóxico (se aplicável)"
//     ).should("exist");
//     cy.contains("Contrato Social (se aplicável)").should("exist");

//     // Verificação se os campos de upload existem
//     cy.get('[data-testid="certificadoArmazenamento-upload"]').should("exist");
//     cy.get('[data-testid="contratoSocial-upload"]').should("exist");

//     // Verificação de upload

//     cy.get('[data-testid="certificadoArmazenamento-input"]').selectFile(
//       "cypress/fixtures/certificadoPdfNotOk.png",
//       { force: true }
//     );

//     cy.get('[data-testid="certificadoArmazenamento-input"]')
//       .invoke("val", "")
//       .trigger("change", { force: true });

//     cy.get('[data-testid="certificadoArmazenamento-input"]').selectFile(
//       "cypress/fixtures/certificadoPdfOk.png",
//       { force: true }
//     );

//     cy.get('[data-testid="contratoSocial-input"]').selectFile(
//       "cypress/fixtures/contratoPdfNotOk.png",
//       { force: true }
//     );

//     cy.get('[data-testid="contratoSocial-input"]')
//       .invoke("val", "")
//       .trigger("change", { force: true });

//     cy.get('[data-testid="contratoSocial-input"]').selectFile(
//       "cypress/fixtures/contratoPdfOk.png",
//       { force: true }
//     );

//     cy.get('[data-teste-id="enviar-pedido-select"]', {
//       timeout: 10000,
//     }).click();

//     //Verificar se o botão "enviar para credito" se desactiva enquanto faz o post
//     cy.get('[data-teste-id="enviar-pedido-select"]').should(
//       "have.class",
//       "disabled:cursor-not-allowed"
//     );
//   });
// });

describe("deve iniciar sessao e editar cadastros aleatorios e botoes next e previous", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve editar aleatoriamente os cadastros do Card principal", () => {
    // Login e navegação
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");

    // Clicar no menu Cadastros
    cy.contains("Cadastros", { timeout: 10000 }).should("be.visible").click();

    // Pegar botão de editar e clicar aleatoriamente
    cy.get('[data-testid="edit-button-teste"]', { timeout: 10000 })
      .should("have.length.greaterThan", 0)
      .then(($buttons) => {
        const count = $buttons.length;
        const randomIndex = Math.floor(Math.random() * count);
        cy.wrap($buttons.eq(randomIndex)).click();
      });

    // Verifica botões do modal
    cy.contains("Pessoa Física", { timeout: 10000 }).click();
    cy.contains("Pessoa Jurídica", { timeout: 10000 }).click();

    // Razão social
    cy.get('input[name="razaoSocial"]')
      .should("not.be.disabled")
      .clear()
      .type(randomString("RAZAO_", 10));

    // Nome fantasia
    cy.get('input[name="nomeFantasia"]')
      .should("not.be.disabled")
      .clear()
      .type(randomString("FANT_", 8));

    // Quantidade de filiais
    cy.get('input[name="quantidadeFiliais"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('input[name="quantidadeFiliais"]')
            .clear()
            .type(randomNumber(1, 10));
        }
      });

    // Compras totais
    cy.get('input[name="comprasTotais"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('input[name="comprasTotais"]')
            .clear()
            .type(randomNumber(1000, 50000));
        }
      });

    // Observações Gerais
    cy.get('[data-testid="observacoes-gerais-input"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="observacoes-gerais-input"]')
            .clear()
            .type(randomString("OBS_", 20));
        }
      });

    // Logradouro básico
    cy.get('input[name="logradouro"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('input[name="logradouro"]')
            .clear()
            .type(randomString("LOGR_", 12));
        }
      });

    // Campos Sintegra
    cy.get('[data-testid="nomeFazenda"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="nomeFazenda"]')
            .clear()
            .type(randomString("FAZENDA_", 10));
        }
      });

    cy.get('[data-testid="cep-sintegra"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="cep-sintegra"]')
            .clear()
            .type(`CEP${randomNumber(100, 999)}`);
        }
      });

    cy.get('[data-testid="logradouro-sintegra"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="logradouro-sintegra"]')
            .clear()
            .type(randomString("LOGR_", 8));
        }
      });

    cy.get('[data-testid="bairro-sintegra"]')
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="bairro-sintegra"]')
            .clear()
            .type(randomString("BAIRRO_", 6));
        }
      });

    // Contatos
    cy.get('[data-testid="telefone-contato-test"]')
      .eq(0)
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="telefone-contato-test"]')
            .eq(0)
            .clear()
            .type(randomPhone());
        }
      });

    cy.get('[data-testid="email-contato-test"]')
      .eq(0)
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="email-contato-test"]')
            .eq(0)
            .clear()
            .type(randomEmail());
        }
      });

    cy.get('[data-testid="responsavel-contato-test"]')
      .eq(0)
      .invoke("val")
      .then((value) => {
        if (value && value.trim() !== "") {
          cy.get('[data-testid="responsavel-contato-test"]')
            .eq(0)
            .clear()
            .type(randomString("RESP_", 8));
        }
      });

    // ===== Documentação Complementar =====
    cy.contains("Documentação Complementar", { timeout: 10000 }).should(
      "exist"
    );
    cy.contains(
      "Certificado de Armazenamento de Agrotóxico (se aplicável)"
    ).should("exist");
    cy.contains("Contrato Social (se aplicável)").should("exist");

    cy.get('[data-testid="certificadoArmazenamento-upload"]').should("exist");
    cy.get('[data-testid="contratoSocial-upload"]').should("exist");

    const uploadComTroca = (selector, arquivos) => {
      cy.get(selector).selectFile(arquivos[0], { force: true });
      cy.get(selector).invoke("val", "").trigger("change", { force: true });
      cy.get(selector).selectFile(arquivos[1], { force: true });
    };

    uploadComTroca('[data-testid="certificadoArmazenamento-input"]', [
      "cypress/fixtures/certificadoPdfNotOk.png",
      "cypress/fixtures/certificadoPdfOk.png",
    ]);

    uploadComTroca('[data-testid="contratoSocial-input"]', [
      "cypress/fixtures/contratoPdfNotOk.png",
      "cypress/fixtures/contratoPdfOk.png",
    ]);

    cy.contains("Editar Cadastro", { timeout: 10000 })
      .should("be.visible")
      .click();
  });
});
