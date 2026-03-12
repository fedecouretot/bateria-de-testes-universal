describe("Criar novo registro com campos não obrigatórios vazios", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("deve logar, criar um registro PJ e verificar campos de contato", () => {
    // Login e navegação
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");

    // Clicar no menu Cadastros
    cy.contains("Cadastros", { timeout: 10000 }).should("be.visible").click();

    // Clicar no botão Novo cadastro
    cy.contains("Novo cadastro", { timeout: 10000 })
      .should("be.visible")
      .click();

    // Verifica se a aba de Cadastro está visível
    cy.contains("Dados Básicos", { timeout: 10000 }).should("exist");

    // Verifica se os campos obrigatórios estão visíveis
    cy.contains("CNPJ*").should("exist");
    cy.contains("Razão social*").should("exist");
    cy.contains("Nome fantasia").should("exist");
    cy.contains("CNAE Principal").should("exist");

    // Verifica botões do modal
    cy.contains("Pessoa Física").should("exist");
    cy.contains("Pessoa Jurídica").should("exist");

    // Clica em Pessoa Jurídica
    cy.contains("Pessoa Jurídica").click();

    // ===== Preenchimento de dados básicos =====
    cy.get("#cnpjList input").type("00360305000104");
    cy.get('[role="option"]', { timeout: 10000 }).first().click();

    cy.get('input[name="razaoSocial"]').type("CAIXA ECONOMICA FEDERAL");
    cy.get('input[name="nomeFantasia"]').type("Cef Matriz");

    cy.get("#cnaeList input").type("1011-2/01");
    cy.get('[role="option"]').first().click();

    // ===== Segmentação =====
    const checkboxes = [
      "revenda",
      "agropecuaria",
      "cooperativa",
      "trading",
      "industria",
      "outros",
    ];

    checkboxes.forEach((id) =>
      cy.get(`[data-testid="${id}-checkbox"]`).click()
    );
    cy.get('[data-testid="agropecuaria-checkbox"]').click(); // Deixa só Agropecuária

    // ===== Tipo CNPJ =====
    cy.get('[data-testid="matriz-checkbox"]').click();
    cy.get('[data-testid="filial-checkbox"]').click();
    cy.get('[data-testid="matriz-checkbox"]').click(); // Mantém só Matriz

    // ===== Quantidade de filiais =====
    cy.get('input[name="quantidadeFiliais"]').clear().type("-1");
    cy.get('input[name="quantidadeFiliais"]').clear().type("2");

    // ===== Compras Totais =====
    cy.get('input[name="comprasTotais"]').type("-1").type("-1000");
    cy.log("error");
    cy.get('input[name="comprasTotais"]').clear().type("15000");

    // ===== Gerente de conta =====
    cy.get("#clientList input").type("David");
    cy.get('[role="option"]').first().click();

    // ===== Grupo Comercial =====
    cy.get("#comercialGroupList").type("Agro");
    cy.get('[role="option"]').eq(1).click();

    // ===== Atribuir CTC =====
    cy.get('[data-testid="select-ctc"]').click();
    cy.get('[role="option"]').eq(1).click();

    // ===== Observações Gerais =====
    cy.get('[data-testid="observacoes-gerais-input"]').type(
      "Testando Observações gerais do cadastro"
    );

    // ===== Consultas externas =====
    cy.contains("Consultas externas", { timeout: 10000 }).should("exist");

    // Campos automáticos
    cy.get("#ufEstado").should("exist").invoke("val");
    cy.get("#municipio").should("exist").invoke("val");
    cy.get('input[name="logradouro"]').should("exist").invoke("val");

    // Adiciona complemento ao logradouro
    cy.get("#logradouro").type(" - Caixa Econômica Federal");

    // ===== Status Ativa =====
    cy.contains("Ativa").should("exist");

    // ===== Sintegra =====
    cy.contains("Inscrição estadual", { timeout: 10000 }).should("exist");

    // ===== Áreas =====
    cy.contains("Áreas", { timeout: 10000 }).should("exist");
    cy.get('[data-testid="nomeFazenda"]').type("Bon senhor");
    cy.get('[data-testid="cep-sintegra"]').type("cep-001");
    cy.get('[data-testid="logradouro-sintegra"]').type("Adva lol");
    cy.get('[data-testid="numero-sintegra"]').type("7000");
    cy.get('[data-testid="complemento-sintegra"]').type("3");
    cy.get('[data-testid="bairro-sintegra"]').type("San Isidro");

    cy.get('[data-testid="select-estado"]').click();
    cy.get('[role="option"]').eq(3).click();

    cy.get('[data-select-id="municipio-select"]').click();
    cy.get('[role="option"]').eq(0).click();

    cy.get('[data-testid="areaPlantio"]').type("1200");
    cy.get('[data-testid="areaCultivo"]').type("200");
    cy.get('[data-testid="potencialCompra"]').type("48000");

    // ===== Upload Comprovante Endereço =====
    cy.get('[data-testid="area-0731282500175-input"]').selectFile(
      "cypress/fixtures/comprovanteEnderecoOk.jpg",
      { force: true }
    );

    // ===== Contatos =====
    const contatos = [
      {
        tel: "09751063239",
        email: "vicente1fleitas1@gmail.com",
        nome: "Vicente",
      },
      { tel: "09876543210", email: "contato2@exemplo.com", nome: "Contato 2" },
      { tel: "12345679801", email: "jose@gmail.com", nome: "Jose" },
    ];

    contatos.forEach((contato, i) => {
      if (i > 0) cy.contains("Adicionar outro contato").click();
      cy.get('[data-testid="telefone-contato-test"]').eq(i).type(contato.tel);
      cy.get('[data-testid="email-contato-test"]').eq(i).type(contato.email);
      cy.get('[data-testid="responsavel-contato-test"]')
        .eq(i)
        .type(contato.nome);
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

    // ===== Enviar Pedido =====
    cy.get('[data-teste-id="enviar-pedido-select"]', {
      timeout: 10000,
    }).click();
    cy.get('[data-teste-id="enviar-pedido-select"]').should(
      "have.class",
      "disabled:cursor-not-allowed"
    );
  });

  it("deve logar, criar um registro PF e verificar campos de contato", () => {
    // Login e navegação
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");

    // Clicar no menu Cadastros
    cy.contains("Cadastros", { timeout: 10000 }).should("be.visible").click();

    // Clicar no botão Novo cadastro
    cy.contains("Novo cadastro", { timeout: 10000 })
      .should("be.visible")
      .click();

    // Verifica se a aba de Cadastro está visível
    cy.contains("Dados Básicos", { timeout: 10000 }).should("exist");

    // Verifica se a aba de Cadastro está visível
    cy.contains("Dados Básicos", { timeout: 10000 }).should("exist");

    // Verifica se os campos obrigatórios estão visíveis
    cy.contains("CNPJ*").should("exist");
    cy.contains("Razão social*").should("exist");
    cy.contains("Nome fantasia").should("exist");
    cy.contains("CNAE Principal").should("exist");

    // Verifica botões do modal
    cy.contains("Pessoa Física").should("exist");
    cy.contains("Pessoa Jurídica").should("exist");

    // Clica em Pessoa Física
    cy.contains("Pessoa Física").click();

    // ===== Preenchimento de dados básicos =====
    cy.get('[data-testid="cpf-list"] input').type("49277464968");

    cy.get('[data-testid="nome-completo-input"]').type("Teste Cadastro CPF");
    cy.get('[data-testid="vendaDireta-checkbox"]').click();

    cy.get('[data-testid="gerente-da-conta-input"]').type("David");
    cy.get('[role="option"]').first().click();

    // // ===== Preenchimento de Observações gerais =====
    cy.get('[data-testid="observacoes-gerais-input"]').type(
      "Observações gerais do cadastro"
    );

    // // ===== Preenchimento Sintegra =====
    cy.get('[data-testid="newSintegra-test"]').type("123");
    cy.get('[data-testid="inscricao-Estadual-Select"]').click({
      timeout: 10000,
    });
    cy.get('[data-testid="inscricao-estadual-multiselect"]').click();
    cy.get('[data-testid="inscricaoEstadual-option"]').first().click();

    // ===== Áreas =====
    cy.contains("Áreas", { timeout: 10000 }).should("exist");
    cy.get('[data-testid="nomeFazenda"]').type("Fazenda Teste No CPF");
    cy.get('[data-testid="cep-sintegra"]').type("cep-001");
    cy.get('[data-testid="logradouro-sintegra"]').type("Adva lol");
    cy.get('[data-testid="numero-sintegra"]').type("7000");
    cy.get('[data-testid="complemento-sintegra"]').type("3");
    cy.get('[data-testid="bairro-sintegra"]').type("San Isidro");

    cy.get('[data-testid="select-estado"]').click();
    cy.get('[role="option"]').eq(3).click();

    cy.get('[data-select-id="municipio-select"]').click();
    cy.get('[role="option"]').eq(0).click();

    cy.get('[data-testid="areaPlantio"]').type("1200");
    cy.get('[data-testid="areaCultivo"]').type("200");
    cy.get('[data-testid="potencialCompra"]').type("8000");

    // ===== Upload Comprovante Endereço =====
    cy.get('[data-testid="area-123-input"]').should("exist");
    cy.get('[data-testid="area-123-input"]')
      .invoke("val", "")
      .trigger("change", { force: true })
      .should("have.value", "");

    cy.get('[data-testid="area-123-input"]').selectFile(
      "cypress/fixtures/comprovanteEnderecoOk.jpg",
      { force: true }
    );

    // ===== Contatos =====
    const contatos = [
      {
        tel: "09751063239",
        email: "vicente1fleitas1@gmail.com",
        nome: "Vicente",
      },
      { tel: "09876543210", email: "contato2@exemplo.com", nome: "Contato 2" },
      { tel: "12345679801", email: "jose@gmail.com", nome: "Jose" },
    ];

    contatos.forEach((contato, i) => {
      if (i > 0) cy.contains("Adicionar outro contato").click();
      cy.get('[data-testid="telefone-contato-test"]').eq(i).type(contato.tel);
      cy.get('[data-testid="email-contato-test"]').eq(i).type(contato.email);
      cy.get('[data-testid="responsavel-contato-test"]')
        .eq(i)
        .type(contato.nome);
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

    // ===== Enviar Pedido =====
    cy.get('[data-teste-id="enviar-pedido-select"]', {
      timeout: 10000,
    }).click();
    cy.get('[data-teste-id="enviar-pedido-select"]').should(
      "have.class",
      "disabled:cursor-not-allowed"
    );
  });
});
