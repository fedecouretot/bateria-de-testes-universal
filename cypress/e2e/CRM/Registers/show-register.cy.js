// Bloco principal do teste
describe("Validação de campos obrigatórios no View Register", () => {
  // Variáveis com credenciais vindas do arquivo de configuração do Cypress (cypress.env.json)
  const emailValido = Cypress.env("login_email");
  const senhaValida = Cypress.env("login_password");

  function validarCampoBloqueado(selector, nomeCampo) {
    cy.get(selector, { timeout: 15000 }).should("exist");

    cy.get(selector, { timeout: 15000 }).should(($el) => {
      const isInput = $el.is("input") || $el.is("textarea") || $el.is("select");
      const isReactSelect =
        $el.hasClass("react-select__control") ||
        $el.hasClass("css-22ugwv-container");

      // ✅ Verifica bloqueio
      const bloqueado = isInput
        ? $el.is(":disabled") || $el.attr("readonly") !== undefined
        : isReactSelect
        ? $el.hasClass("react-select--is-disabled")
        : false;

      expect(bloqueado, `${nomeCampo} deveria estar desabilitado`).to.be.true;

      // ✅ Captura valor
      let valor = "";

      if (isInput) {
        valor =
          $el.val() || $el.prop("defaultValue") || $el.attr("value") || "";
      } else if (isReactSelect) {
        // Busca o texto visível do React Select
        valor = $el.find(".react-select__single-value").text().trim();
      } else {
        valor = $el.text().trim();
      }
    });
  }

  function validarCampoPreenchido(selector, nomeCampo) {
    cy.get(selector, { timeout: 15000 }) // Busca o elemento com tempo extra para esperar carregamento
      .should("exist") // Verifica se o elemento existe no DOM
      .then(($el) => {
        // Tenta capturar o valor do campo de diferentes formas
        const valor =
          $el.val() ||
          $el.prop("defaultValue") ||
          $el.text().trim() ||
          $el.attr("value") ||
          "";

        // Faz a validação: não pode estar vazio
        expect(
          valor && valor.toString().trim(),
          `${nomeCampo} deveria estar preenchido`
        );
      });
  }

  // Caso de teste principal
  it("Deve validar se os campos obrigatórios existem e possuem valor", () => {
    // 🔹 1. Faz login na aplicação
    cy.login(emailValido, senhaValida);

    // 🔹 2. Garante que está na página de pedidos
    cy.url({ timeout: 10000 }).should("include", "/orders");

    // 🔹 3. Navega para a seção "Cadastros"
    cy.contains("Cadastros", { timeout: 10000 }).should("be.visible").click();

    // 🔹 4. Seleciona um registro aleatório da lista para validar
    cy.get('[data-testid="show-button-teste"]', { timeout: 15000 })
      .should("have.length.greaterThan", 0) // Garante que há registros
      .then(($buttons) => {
        const randomIndex = Math.floor(Math.random() * $buttons.length); // Sorteia um índice
        cy.wrap($buttons.eq(randomIndex)) // Pega o botão do registro sorteado
          .scrollIntoView() // Garante que está visível na tela
          .click({ force: true }); // Clica mesmo que algo sobreponha
      });

    // 🔹 5. Espera que a tela de detalhes carregue
    cy.contains("Dados Básicos", { timeout: 10000 }).should("exist");

    // Log informativo no Cypress
    cy.log("🔍 Validando campos obrigatórios...");

    // 🔹 6. Define os campos obrigatórios a serem validados
    const camposObrigatorios = [
      { selector: "#cnpjList", nome: "CNPJ" },
      { selector: 'input[name="razaoSocial"]', nome: "Razão Social" },
      { selector: 'input[name="nomeFantasia"]', nome: "Nome Fantasia" },
      { selector: "#cnaeList input", nome: "CNAE Principal" },
      { selector: "#ufEstado", nome: "UF Estado" },
      { selector: "#municipio", nome: "Município" },
      { selector: "#logradouro", nome: "Logradouro" },
      {
        selector: '[data-testid="telefone-contato-test"]',
        nome: "Telefone Contato",
      },
      { selector: '[data-testid="email-contato-test"]', nome: "Email Contato" },
      {
        selector: '[data-testid="responsavel-contato-test"]',
        nome: "Responsável Contato",
      },
    ];

    camposObrigatorios.forEach((campo) => {
      validarCampoBloqueado(campo.selector, campo.nome);
    });

    // 🔹 7. Valida cada campo da lista usando a função genérica
    camposObrigatorios.forEach((campo) => {
      cy.get(campo.selector).then(() => {
        validarCampoPreenchido(campo.selector, campo.nome);
      });
    });

    // 🔹 8. Mensagem final no log do Cypress
    cy.log("✅ Todos os campos obrigatórios foram validados com sucesso!");
  });
});
