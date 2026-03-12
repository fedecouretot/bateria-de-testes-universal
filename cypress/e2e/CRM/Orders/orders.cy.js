describe("Validação de regras para pedidos Normal - não Mae", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("Deve criar um pedido do tipo normal, com 1 item para o primeiro vendedor e validar resposta da API", () => {
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Preenchimento do formulário
    cy.preencherFormularioPedidoNormalNaoMae();

    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 10000,
    }).click();

    cy.get('[data-teste-id="summary-order-continuar-button"]', {
      timeout: 10000,
    }).click();

    // Aguarda a requisição e valida o retorno com base nos dados enviados
    cy.wait("@postPedido").then(({ request, response }) => {
      const dadosEnviados = request.body;
      const dadosRecebidos = response.body;

      // Log para debug em caso de erro
      if (response.statusCode !== 201) {
        cy.log("❌ ERRO API Normal não Mãe - Status:", response.statusCode);
        cy.log("❌ ERRO API - Body:", JSON.stringify(dadosRecebidos));
      }

      expect(response.statusCode).to.eq(201);
      expect(dadosRecebidos.nomeCliente).to.eq(dadosEnviados.nomeCliente);
      expect(dadosRecebidos.nomeVendedor).to.eq(dadosEnviados.nomeVendedor);
      // Valida que o status existe e não está vazio (pode ser "Aprovado", "Pendente (Gerência)", etc.)
      expect(dadosRecebidos.status).to.be.a('string').and.not.be.empty;

      it("deve retornar N quando tipo de pedido for normal", () => {
        expect(dadosRecebidos.U_TipoPedido).to.eq("N");

        it("deve enviar e retornar corretamente o U_TipoVenda baseado na seleção do front", () => {
          const tipoVendaEnviado = dadosEnviados.U_TipoVenda;
          const tipoVendaRecebido = dadosRecebidos.U_TipoVenda;

          // Verifica se está entre as opções válidas
          const valoresValidos = Object.values(USAGE_OPTIONS).map(
            (opt) => opt.value
          );
          expect(valoresValidos).to.include(tipoVendaEnviado);

          // Verifica se o valor recebido bate com o enviado
          expect(tipoVendaRecebido).to.eq(tipoVendaEnviado);
        });
      });
    });
  });
});

describe("Validação de regras para pedido Normal - Mae", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("Deve criar um pedido do tipo Normal Mãe, com 1 item para o primeiro vendedor e validar resposta da API", () => {
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', {
      timeout: 10000,
    }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Preenchimento do formulário
    cy.preencherFormularioPedidoNormalMae();

    // Intercepta o POST para o endpoint da API antes de salvar
    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    // Dispara a ação que envia o pedido
    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 10000,
    }).click();

    // Espera o modal ou tela seguinte, se necessário
    cy.get('[data-teste-id="summary-order-continuar-button"]', {
      timeout: 10000,
    }).click();

    // Aguarda a requisição e valida o retorno com base nos dados enviados
    cy.wait("@postPedido").then(({ request, response }) => {
      const dadosEnviados = request.body;
      const dadosRecebidos = response.body;

      // Log para debug em caso de erro
      if (response.statusCode !== 201) {
        cy.log("❌ ERRO API Normal Mãe - Status:", response.statusCode);
        cy.log("❌ ERRO API - Body:", JSON.stringify(dadosRecebidos));
      }

      expect(response.statusCode).to.eq(201);
      expect(dadosRecebidos.nomeCliente).to.eq(dadosEnviados.nomeCliente);
      expect(dadosRecebidos.nomeVendedor).to.eq(dadosEnviados.nomeVendedor);
      // Valida que o status existe e não está vazio (pode ser "Aprovado", "Pendente (Gerência)", etc.)
      expect(dadosRecebidos.status).to.be.a('string').and.not.be.empty;

      // Verifica o tipo de pedido
      it("deve retornar M quando tipo de pedido for mãe", () => {
        expect(dadosRecebidos.U_TipoPedido).to.eq("M");
      });

      it("deve enviar e retornar corretamente o U_TipoVenda baseado na seleção do front", () => {
        const tipoVendaEnviado = dadosEnviados.U_TipoVenda;
        const tipoVendaRecebido = dadosRecebidos.U_TipoVenda;

        // Verifica se está entre as opções válidas
        const valoresValidos = Object.values(USAGE_OPTIONS).map(
          (opt) => opt.value
        );
        expect(valoresValidos).to.include(tipoVendaEnviado);

        // Verifica se o valor recebido bate com o enviado
        expect(tipoVendaRecebido).to.eq(tipoVendaEnviado);
      });
    });
  });
});

describe("Validação de regras para pedidos Barter - não Mae", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("Deve criar um pedido do tipo normal, com 1 item para o primeiro vendedor e validar resposta da API", () => {
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Preenchimento do formulário
    cy.preencherFormularioPedidoBarter();

    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 10000,
    }).click();

    cy.get('[data-teste-id="summary-order-continuar-button"]', {
      timeout: 10000,
    }).click();

    // Aguarda a requisição e valida o retorno com base nos dados enviados
    cy.wait("@postPedido").then(({ request, response }) => {
      const dadosEnviados = request.body;
      const dadosRecebidos = response.body;

      // Log para debug em caso de erro
      if (response.statusCode !== 201) {
        cy.log("❌ ERRO API Barter - Status:", response.statusCode);
        cy.log("❌ ERRO API - Body:", JSON.stringify(dadosRecebidos));
      }

      expect(response.statusCode).to.eq(201);
      expect(dadosRecebidos.nomeCliente).to.eq(dadosEnviados.nomeCliente);
      expect(dadosRecebidos.nomeVendedor).to.eq(dadosEnviados.nomeVendedor);
      // Valida que o status existe e não está vazio (pode ser "Aprovado", "Pendente (Gerência)", etc.)
      expect(dadosRecebidos.status).to.be.a('string').and.not.be.empty;

      it("deve retornar B quando tipo de pedido for Barter", () => {
        expect(dadosRecebidos.U_TipoPedido).to.eq("B");

        it("deve enviar e retornar corretamente o U_TipoVenda baseado na seleção do front", () => {
          const tipoVendaEnviado = dadosEnviados.U_TipoVenda;
          const tipoVendaRecebido = dadosRecebidos.U_TipoVenda;

          // Verifica se está entre as opções válidas
          const valoresValidos = Object.values(USAGE_OPTIONS).map(
            (opt) => opt.value
          );
          expect(valoresValidos).to.include(tipoVendaEnviado);

          // Verifica se o valor recebido bate com o enviado
          expect(tipoVendaRecebido).to.eq(tipoVendaEnviado);
        });
      });
    });
  });
});

describe("Validação de regras para pedidos Bonificação - não Mae", () => {
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  it("Deve criar um pedido do tipo Bonificação, com 1 item para o primeiro vendedor e validar resposta da API", () => {
    cy.login(emailValido, senhaValida);
    cy.url({ timeout: 10000 }).should("include", "/orders");
    cy.get('[data-teste-id="button-novo-pedido"]', { timeout: 10000 }).click();
    cy.url({ timeout: 10000 }).should("include", "/orders/create");

    // Preenchimento do formulário
    cy.preencherFormularioBonificacaoNaoMae();

    cy.intercept("POST", "**/v2/preorder").as("postPedido");

    cy.get('[data-teste-id="salvar-select"]').click();
    cy.get('[data-teste-id="salvar-pedido-select"]', {
      timeout: 10000,
    }).click();

    cy.get('[data-teste-id="summary-order-continuar-button"]', {
      timeout: 10000,
    }).click();

    // Aguarda a requisição e valida o retorno com base nos dados enviados
    cy.wait("@postPedido").then(({ request, response }) => {
      const dadosEnviados = request.body;
      const dadosRecebidos = response.body;
      expect(response.statusCode).to.eq(201);
      expect(dadosRecebidos.nomeCliente).to.eq(dadosEnviados.nomeCliente);
      expect(dadosRecebidos.nomeVendedor).to.eq(dadosEnviados.nomeVendedor);
      // Valida que o status existe e não está vazio (pode ser "Aprovado", "Pendente (Gerência)", etc.)
      expect(dadosRecebidos.status).to.be.a('string').and.not.be.empty;

      it("deve retornar BO quando tipo de pedido for Bonificação", () => {
        expect(dadosRecebidos.U_TipoPedido).to.eq("BO");

        it("deve enviar e retornar corretamente o U_TipoVenda baseado na seleção do front", () => {
          const tipoVendaEnviado = dadosEnviados.U_TipoVenda;
          const tipoVendaRecebido = dadosRecebidos.U_TipoVenda;

          // Verifica se o valor recebido bate com o enviado
          expect(tipoVendaRecebido).to.eq(tipoVendaEnviado);
        });
      });
    });
  });
});
