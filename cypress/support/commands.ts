/// <reference types="cypress" />

// Constante local (copiada de src/shared/config/index.ts do projeto original)
// Evita dependência de @/shared/config que não existe neste projeto de testes
const USAGE_OPTIONS = {
   NORMAL: {
      label: "Normal",
      value: "9",
   },
    NORMAL_MAE: {
      label: "Normal Mãe",
      value: "10",
   },
   VENDA_GRAOS: {
      label: "Barter",
      value: "63",
   },
   PEDIDO_BONIFICACAO: {
      label: "Bonificação",
      value: "23",
   },
};

export interface CadastroData {
   cnpj: string;
   razaoSocial: string;
   nomeFantasia?: string;
}

Cypress.Commands.add("login", (email?: string, senha?: string) => {
   const userEmail = email || Cypress.env("login_email");
   const userPassword = senha || Cypress.env("login_password");

   const baseUrl = Cypress.env("BASE_URL") || Cypress.config("baseUrl") || "http://localhost:3000";
   cy.visit(`${baseUrl}/login`);

   cy.get('input[data-testid="login-email-input"]').clear().type(userEmail);
   cy.get('input[data-testid="login-password-input"]')
      .should("not.be.disabled")
      .type(userPassword);

   cy.get('button[type="submit"]')
      .should("be.visible")
      .and("not.be.disabled")
      .click();
});

Cypress.Commands.add("preencherFormularioPedidoNormalNaoMae", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="tipo-de-pedido"]').click();
   cy.get('[role="option"]').eq(0).click(); // Pedido normal

   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-nao"]').click();

   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   // Pagamento à vista - não precisa de vencimento
   cy.get('[data-select-id="pagamento-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="tabela-select"]')
      .click()
      .then(() => {
         cy.get('[role="option"]').last().click();
      });

   cy.get("#clientList input").type("mar");
   cy.wait(3000);
   cy.get(".react-select__menu", { timeout: 20000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");

   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 10000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   // Quantidade alta múltiplo de 20 para atingir valor mínimo U$ 1.800
   const qtdNormal = (Math.floor(Math.random() * 50) + 150) * 20; // 3000-3980
   cy.get("#product-quantity").clear().type(qtdNormal.toString()).blur();
   cy.wait(500);
   cy.get("p.text-red-500").should("not.exist");

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
});

Cypress.Commands.add("preencherFormularioPedidoNormalMae", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(1).click();
   cy.get('[data-select-id="tipo-de-pedido"]').click();
   cy.get('[role="option"]').eq(0).click(); // Pedido normal
   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-sim"]').click(); // marca que é pedido mãe
   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();
   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   
   // Pagamento à vista - não precisa de vencimento
   cy.get('[data-select-id="pagamento-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="tabela-select"]')
      .click()
      .then(() => {
         cy.get('[role="option"]').last().click();
      });

   cy.get("#clientList input").type("mar");
   cy.wait(3000);
   cy.get(".react-select__menu", { timeout: 20000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");
   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 10000 })
      .find(".react-select__option")
      .first()
      .click();

   // Quantidade alta múltiplo de 20 para atingir valor mínimo U$ 1.800 (Mãe)
   const qtdMae = (Math.floor(Math.random() * 50) + 200) * 20; // 4000-4980
   cy.get("#product-quantity").clear().type(qtdMae.toString()).blur();
   cy.wait(500);
   cy.get("p.text-red-500").should("not.exist");

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
});

Cypress.Commands.add("preencherFormularioPedidoBarter", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(1).click();
   cy.get('[data-select-id="tipo-de-pedido"]').click();
   cy.get('[role="option"]').eq(1).click(); // Barter = eq(1)
   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-nao"]').click(); // marca que não é pedido mãe
   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();
   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   // Tabela de Preço
   cy.get('[data-select-id="tabela-select"]')
      .click()
      .then(() => {
         cy.get('[role="option"]').last().click();
      });
   
   // Pagamento à vista
   cy.get('[data-select-id="pagamento-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get("#clientList input").type("mar");
   cy.wait(3000);
   cy.get(".react-select__menu", { timeout: 20000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");
   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 10000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   // Quantidade fixa múltiplo de 20 para atingir valor mínimo U$ 1.800 (Barter)
   cy.get("#product-quantity").type("{selectall}3280").blur();

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
   
   // Aguarda o formulário processar antes de salvar
   cy.wait(1000);
});

Cypress.Commands.add("preencherFormularioBonificacaoNaoMae", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(1).click();
   cy.get('[data-select-id="tipo-de-pedido"]').click();
   cy.get('[role="option"]').eq(2).click(); // Pedido de Bonificação
   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-nao"]').click(); // marca que é pedido mãe
   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();
   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   // Tabela de Preço
   cy.get('[data-select-id="tabela-select"]')
      .click()
      .then(() => {
         cy.get('[role="option"]').last().click();
      });

   // Pagamento já vem predeterminado à vista para Bonificação
   cy.wait(500);

   cy.get("#clientList input").type("mar");
   cy.wait(3000);
   cy.get(".react-select__menu", { timeout: 20000 })
      .should("be.visible")
      .find(".react-select__option")
      .eq(2)
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");
   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();
   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 10000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   // Quantidade fixa múltiplo de 20 para atingir valor mínimo U$ 1.800 (Bonificação)
   cy.get("#product-quantity").type("{selectall}3280").blur();

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
   
   // Aguarda o formulário processar antes de salvar
   cy.wait(1000);
});

Cypress.Commands.add("preencherFormularioAprovaDiretoria", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(3).click();

   cy.get('[data-select-id="tipo-de-pedido"]').click();

   // Pedido normal
   cy.get('[role="option"]').contains("Normal").click(); // Pedido normal

   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-nao"]').click();

   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   // Pagamento à vista - não precisa de vencimento
   cy.get('[data-select-id="pagamento-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="tabela-select"]').click();
   cy.get('[role="option"]').last().click();

   cy.get("#clientList input").type("mar");
   cy.get(".react-select__menu")
      .should("be.visible")
      .find(".react-select__option", { timeout: 10000 })
      .first()
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");

   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 10000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get("#product-quantity").clear().type("15").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "be.visible"
   );

   cy.get("#product-quantity").clear().type("80").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "not.exist"
   );
   cy.get("p.text-red-500").should("not.exist");

   cy.get('[data-teste-id="preco-select"]', { timeout: 10000 })
      .invoke("val")
      .then((valorStr) => {
         // Verifica se é uma string
         if (typeof valorStr === "string") {
            const valorLimpo = valorStr
               .replace(/[^\d,.-]/g, "")
               .replace(",", ".");
            const valorOriginal = parseFloat(valorLimpo) || 0;

            const descontoPercent = Math.random() * 0.03;
            const valorComDesconto = valorOriginal * (1 - descontoPercent);

            const valorFormatado = valorComDesconto
               .toFixed(2)
               .replace(".", ",");

            cy.get('[data-teste-id="preco-select"]')
               .clear()
               .type(valorFormatado);
         } else {
            // Caso não seja string (array ou undefined), trate aqui ou faça fallback
            cy.log("Valor retornado não é uma string válida");
         }
      });

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
});

Cypress.Commands.add("preencherFormularioAprovaGerente", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(3).click();

   cy.get('[data-select-id="tipo-de-pedido"]').click();
   cy.get('[role="option"]').eq(0).click(); // Pedido normal

   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-nao"]').click();

   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   // Pagamento à vista - não precisa de vencimento
   cy.get('[data-select-id="pagamento-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="tabela-select"]').click();
   cy.get('[role="option"]').last().click();

   cy.get("#clientList input").type("tec", { force: true });
   // Seleciona o primeiro cliente que contém "tec"
   cy.get(".react-select__menu")
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");

   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 15000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get("#product-quantity").clear().type("15").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "be.visible"
   );

   cy.get("#product-quantity").clear().type("80").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "not.exist"
   );
   cy.get("p.text-red-500").should("not.exist");

   cy.get('[data-teste-id="preco-select"]')
      .invoke("val")
      .then((valorStr) => {
         if (typeof valorStr === "string") {
            const valorLimpo = valorStr
               .replace(/[^\d,.-]/g, "")
               .replace(",", ".");
            const valorOriginal = parseFloat(valorLimpo) || 0;

            const descontoPercent = 0.03 + Math.random() * 0.02; // Desconto entre 3% e 5%
            const valorComDesconto = valorOriginal * (1 - descontoPercent);
            const valorFormatado = valorComDesconto
               .toFixed(2)
               .replace(".", ",");

            cy.get('[data-teste-id="preco-select"]')
               .clear()
               .type(valorFormatado);
         } else {
            // Caso não seja string (array ou undefined), trate aqui ou faça fallback
            cy.log("Valor retornado não é uma string válida");
         }
      });

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
});

Cypress.Commands.add("preencherFormularioAprovaDiretoria", () => {
   cy.get('[data-teste-id="select-vendedor"]').click();
   cy.get('[role="option"]').eq(3).click();

   cy.get('[data-select-id="tipo-de-pedido"]').click();
   cy.get('[role="option"]').eq(0).click(); // Pedido normal

   cy.get('[data-select-id="pedido-mae"]').click();
   cy.get('[data-teste-id="pedido-mae-nao"]').click();

   cy.get('[data-select-id="filial-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="safra-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="moeda-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   // Pagamento à vista - não precisa de vencimento
   cy.get('[data-select-id="pagamento-select"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-select-id="tabela-select"]').click();
   cy.get('[role="option"]').last().click();

   cy.get("#clientList input").type("mar");
   cy.wait(3000);
   cy.get(".react-select__menu", { timeout: 20000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get('[data-select-id="endereco-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="numero-de-controle-select"]').type("123456");

   cy.get('[data-select-id="uf-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="municipio-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="endereco-retorno-select"]').click();
   cy.get('[role="option"]').eq(0).click();

   cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
   const longText = "a".repeat(200);
   cy.get("@textarea").type(longText, { delay: 0 });
   cy.get("@textarea").invoke("val").should("have.length", 195);

   cy.get('[data-select-id="adicionar-item-select"]').click();

   cy.get("#product-select-input").type("tecno", { force: true });

   cy.get(".react-select__menu", { timeout: 15000 })
      .should("be.visible")
      .find(".react-select__option")
      .first()
      .click();

   cy.get("#product-quantity").clear().type("15").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "be.visible"
   );

   cy.get("#product-quantity").clear().type("240").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "not.exist"
   );
   cy.get("p.text-red-500").should("not.exist");

   cy.get('[data-teste-id="preco-select"]')
      .invoke("val")
      .then((valorStr) => {
         if (typeof valorStr === "string") {
            const valorLimpo = valorStr
               .replace(/[^\d,.-]/g, "")
               .replace(",", ".");
            const valorOriginal = parseFloat(valorLimpo) || 0;

            const descontoPercent = 0.05 + Math.random() * 0.05; // Desconto entre 5% e 10%
            const valorComDesconto = valorOriginal * (1 - descontoPercent);
            const valorFormatado = valorComDesconto
               .toFixed(2)
               .replace(".", ",");

            cy.get('[data-teste-id="preco-select"]')
               .clear()
               .type(valorFormatado);
         } else {
            // Caso não seja string (array ou undefined), trate aqui ou faça fallback
            cy.log("Valor retornado não é uma string válida");
         }
      });

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento(); // ou 'change' se o sistema só reagir a esse evento
});

Cypress.Commands.add("gerarDataPrevisaoFaturamento", () => {
   // Gera uma data válida (amanhã)
   const hoje = new Date();
   const previsaoFaturamento = new Date(hoje);
   previsaoFaturamento.setDate(hoje.getDate() + 1);

   const ano = previsaoFaturamento.getFullYear();
   const mes = String(previsaoFaturamento.getMonth() + 1).padStart(2, "0");
   const dia = String(previsaoFaturamento.getDate()).padStart(2, "0");
   const dataValida = `${ano}-${mes}-${dia}`;

   cy.get('input[data-testid="previsao-faturamento-input"]').then(($input) => {
      const input = $input[0] as HTMLInputElement;

      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
         window.HTMLInputElement.prototype,
         "value"
      )?.set;

      if (nativeInputValueSetter) {
         nativeInputValueSetter.call(input, dataValida);
         input.dispatchEvent(new Event("input", { bubbles: true }));
         input.dispatchEvent(new Event("change", { bubbles: true }));
         input.dispatchEvent(new Event("blur", { bubbles: true }));
      }
   });
});

Cypress.Commands.add("gerarDataVencimento", (dataValida?: string) => {
   const hoje = new Date();
   const vencimento = new Date(hoje);
   vencimento.setMonth(vencimento.getMonth() + 1);

   const ano = vencimento.getFullYear();
   const mes = String(vencimento.getMonth() + 1).padStart(2, "0");
   const dia = String(vencimento.getDate()).padStart(2, "0");
   const data = dataValida || `${ano}-${mes}-${dia}`;

   cy.get('input[data-testid="vencimento-input"]').then(($input) => {
      const input = $input[0] as HTMLInputElement;

      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
         window.HTMLInputElement.prototype,
         "value"
      )?.set;

      if (nativeInputValueSetter) {
         nativeInputValueSetter.call(input, data);
         input.dispatchEvent(new Event("input", { bubbles: true }));
         input.dispatchEvent(new Event("change", { bubbles: true }));
         input.dispatchEvent(new Event("blur", { bubbles: true }));
      }
   });
   cy.get("#product-quantity").clear().type("15").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "be.visible"
   );

   cy.get("#product-quantity").clear().type("80").blur();
   cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
      "not.exist"
   );
   cy.get("p.text-red-500").should("not.exist");

   cy.get("#cultura-select-input").click();
   cy.get('[role="option"]').first().click();

   cy.gerarDataPrevisaoFaturamento();
});

Cypress.Commands.add("testarEnvioPedidoAPI", () => {
   // Intercepta o POST para o endpoint da API antes de salvar
   cy.intercept("POST", "**/v2/preorder").as("postPedido");

   // Dispara a ação que envia o pedido
   cy.get('[data-teste-id="salvar-select"]').click();
   cy.get('[data-teste-id="salvar-pedido-select"]', { timeout: 5000 }).click();

   // Espera o modal ou tela seguinte, se necessário
   cy.get('[data-teste-id="summary-order-continuar-button"]', {
      timeout: 10000,
   }).click();

   // Aguarda a requisição e valida o retorno com base nos dados enviados
   cy.wait("@postPedido").then((interception) => {
      const { request, response } = interception;
      const dadosEnviados = request.body;

      if (!response) {
         throw new Error("Resposta da API está indefinida");
      }
      const dadosRecebidos = response.body;
      // Validações principais
      expect(dadosRecebidos.nomeCliente).to.eq(dadosEnviados.nomeCliente);
      expect(dadosRecebidos.nomeVendedor).to.eq(dadosEnviados.nomeVendedor);
      const pedidoJsonEnviado = JSON.parse(dadosEnviados.pedidoJson);
      const pedidoJsonRecebido = JSON.parse(dadosRecebidos.pedidoJson);

      let tipoEsperado: "N" | "M" | "F";
      const tipoPedidoEntrada = pedidoJsonEnviado.U_TipoPedido; // tipo N, M ou F

      if (tipoPedidoEntrada === "N") tipoEsperado = "N";
      else if (tipoPedidoEntrada === "M") tipoEsperado = "M";
      else if (tipoPedidoEntrada === "F") tipoEsperado = "F";
      else throw new Error("Tipo de pedido inválido");

      expect(pedidoJsonRecebido.U_TipoPedido).to.eq(tipoEsperado);

      // Validação do tipo de venda
      const tipoVendaEnviado =
         pedidoJsonEnviado.AGRV_ORVICollection[0].U_CodigoUtilizacao; // pegando dentro do JSON
      const tipoVendaRecebido =
         pedidoJsonRecebido.AGRV_ORVICollection[0].U_CodigoUtilizacao; // já tem no JSON recebido

      const valoresValidos = Object.values(USAGE_OPTIONS).map(
         (opt) => opt.value
      );
      console.log("tipoVendaEnviado:", tipoVendaEnviado);
      console.log("valoresValidos:", valoresValidos);
      expect(valoresValidos).to.include(tipoVendaEnviado);
      expect(tipoVendaRecebido).to.eq(tipoVendaEnviado);

      // Validação dos códigos de utilização
      pedidoJsonRecebido.AGRV_ORVICollection.forEach(
         (item: any, index: number) => {
            const codigo = String(item.U_CodigoUtilizacao);
            const isValido = valoresValidos.includes(codigo);

            assert.isTrue(
               isValido,
               `Item ${index + 1} tem código de utilização inválido: ${codigo}`
            );
         }
      );

      const permissoesDoUsuario = [
         "read:orders",
         "create:order",
         "approve:pre-order-manager",
         "approve:pre-order-director",
      ];

      const temPermissaoGerente = permissoesDoUsuario.includes(
         "approve:pre-order-manager"
      );
      const temPermissaoDiretor = permissoesDoUsuario.includes(
         "approve:pre-order-director"
      );

      const item = pedidoJsonEnviado?.AGRV_ORVICollection?.[0];

      const precoOriginal = Number(
         Cypress.env("precoOriginal") ?? item?.U_Preco ?? 0
      );
      const precoFinalUnitario =
         item?.U_Quantidade > 0
            ? Number(item?.U_ValorTotal ?? 0) / Number(item?.U_Quantidade)
            : 0;

      const descontoAplicado =
         precoOriginal > 0
            ? (precoOriginal - precoFinalUnitario) / precoOriginal
            : 0;

      const descontoFormatado = (descontoAplicado * 100).toFixed(2) + "%";

      console.log("📦 Preço original:", item?.U_Preco);
      console.log("📦 Valor total:", item?.U_ValorTotal);
      console.log("📦 Quantidade:", item?.U_Quantidade);
      console.log("📊 Desconto aplicado:", descontoFormatado);
      console.log("🛠️ Permissão GERENTE (API):", temPermissaoGerente);
      console.log("🛠️ Permissão DIRETOR (API):", temPermissaoDiretor);
   });
});

Cypress.Commands.add("criarNovoCadastro", (data) => {
   if (!data || !data.cnpj) {
      throw new Error(`
      ⚠️ Erro no comando criarNovoCadastro:
      Você precisa passar um objeto data com o campo "cnpj".

      Exemplo:
        cy.criarNovoCadastro({
          cnpj: "01173714000164",
          razaoSocial: "PRODUTOS AGROPECUARIOS LTDA",
          nomeFantasia: "MADRUGA"
        });
    `);
   }

   cy.contains("Dados Básicos", { timeout: 10000 }).should("exist");
   cy.contains("Pessoa Jurídica").click();

   cy.get("#cnpjList").find("input").type(data.cnpj);
   cy.get('[role="option"]').first().click();

   cy.get('input[name="razaoSocial"]').type(data.razaoSocial);
   cy.get('input[name="nomeFantasia"]')
      .clear()
      .type(data.nomeFantasia || "");

   cy.get("#cnaeList").find("input").type("1011-2/01");
   cy.get('[role="option"]').first().click();

   cy.get('[data-testid="revenda-checkbox"]').click();
   cy.get('[data-testid="agropecuaria-checkbox"]').click();
   cy.get('[data-testid="cooperativa-checkbox"]').click();
   cy.get('[data-testid="trading-checkbox"]').click();
   cy.get('[data-testid="industria-checkbox"]').click();
   cy.get('[data-testid="outros-checkbox"]').click();
   cy.get('[data-testid="agropecuaria-checkbox"]').click();

   cy.get('[data-testid="matriz-checkbox"]').click();
   cy.get('[data-testid="filial-checkbox"]').click();
   cy.get('[data-testid="matriz-checkbox"]').click();

   cy.get('input[name="quantidadeFiliais"]').type("-1");
   cy.get('input[name="quantidadeFiliais"]').clear().type("2");

   cy.get('input[name="comprasTotais"]').type("-1").type("-1000");
   cy.log("error");
   cy.get('input[name="comprasTotais"]').clear().type("15000");

   cy.get("#clientList").find("input").type("David");
   cy.get('[role="option"]').first().click();

   cy.get("#comercialGroupList").type("Agro");
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-testid="select-ctc"]').click();
   cy.get('[role="option"]').eq(1).click();

   cy.get('[data-testid="observacoes-gerais-input"]').type(
      "Testando Observações gerais do cadastro"
   );

   cy.contains("Consultas externas", { timeout: 10000 }).should("exist");

   cy.get("#ufEstado").should("exist").invoke("val");
   cy.get("#municipio").should("exist").invoke("val");
   cy.get("#logradouro").should("exist").invoke("val");
   cy.get('input[name="logradouro"]').should("exist").invoke("val");

   cy.contains("Ativa").should("exist");

   cy.contains("Inscrição estadual", { timeout: 10000 }).should("exist");

   cy.contains("Áreas", { timeout: 10000 }).should("exist");

   cy.get(`[data-testid="nomeFazenda"]`).type("Bon senhor");
   cy.get(`[data-testid="cep-sintegra"]`).type("cep-001");
   cy.get(`[data-testid="logradouro-sintegra"]`).type("Adva lol");
   cy.get(`[data-testid="numero-sintegra"]`).type("7000");
   cy.get(`[data-testid="complemento-sintegra"]`).type("3");
   cy.get(`[data-testid="bairro-sintegra"]`).type("San Isidro");

   cy.get(`[data-testid="select-estado"]`).click();
   cy.get('[role="option"]').eq(3).click();

   cy.get(`[data-select-id="municipio-select"]`).click();
   cy.get('[role="option"]').eq(0).click();

   cy.get(`[data-testid="areaPlantio"]`).type("1200");
   cy.get(`[data-testid="areaCultivo"]`).type("200");
   cy.get(`[data-testid="potencialCompra"]`).type("48000");

   cy.get('[data-testid="telefone-contato-test"]').eq(0).type("09751063239");
   cy.get('[data-testid="email-contato-test"]')
      .eq(0)
      .type("vicente1fleitas1@gmail.com");
   cy.get('[data-testid="responsavel-contato-test"]').eq(0).type("Vicente");

   cy.contains("Adicionar outro contato").click();

   cy.get('[data-testid="telefone-contato-test"]').eq(1).type("09876543210");
   cy.get('[data-testid="email-contato-test"]')
      .eq(1)
      .type("contato2@exemplo.com");
   cy.get('[data-testid="responsavel-contato-test"]').eq(1).type("Contato 2");

   cy.contains("Adicionar outro contato").click();

   cy.get('[data-testid="telefone-contato-test"]').eq(2).type("12345679801");
   cy.get('[data-testid="email-contato-test"]').eq(2).type("jose@gmail.com");
   cy.get('[data-testid="responsavel-contato-test"]').eq(2).type("Jose");

   cy.contains("Documentação Complementar", { timeout: 10000 }).should("exist");
   cy.contains(
      "Certificado de Armazenamento de Agrotóxico (se aplicável)"
   ).should("exist");
   cy.contains("Contrato Social (se aplicável)").should("exist");

   cy.get('[data-teste-id="enviar-pedido-select"]', {
      timeout: 10000,
   }).click();

   cy.get('[data-teste-id="enviar-pedido-select"]').should(
      "have.class",
      "disabled:cursor-not-allowed"
   );
});

Cypress.Commands.add("preencherAreasAleatorias", () => {
   cy.get('[data-testid^="area-card-"]').then(($areas) => {
      const totalAreas = $areas.length;

      console.log(`📝 Total de áreas a preencher: ${totalAreas}`);

      for (let i = 0; i < totalAreas; i++) {
         cy.wrap($areas[i]).within(() => {
            const nomeFazenda = `Fazenda ${Math.floor(Math.random() * 1000)}`;
            const cep = `${Math.floor(10000000 + Math.random() * 89999999)}`;
            const logradouro = `Rua ${Math.random()
               .toString(36)
               .substring(2, 7)}`;
            const numero = `${Math.floor(Math.random() * 1000)}`;
            const complemento = `${Math.floor(Math.random() * 10)}`;
            const bairro = `Bairro ${Math.random()
               .toString(36)
               .substring(2, 6)}`;
            const areaPlantio = `${Math.floor(Math.random() * 2000)}`;
            const areaCultivo = `${Math.floor(Math.random() * 1000)}`;
            const potencialCompra = `${Math.floor(Math.random() * 100000)}`;

            cy.get('[data-testid="nomeFazenda"]').clear().type(nomeFazenda);
            cy.get('[data-testid="cep-sintegra"]').clear().type(cep);
            cy.get('[data-testid="logradouro-sintegra"]')
               .clear()
               .type(logradouro);

            cy.get('[data-testid="numero-sintegra"]').clear().type(numero);
            cy.get('[data-testid="complemento-sintegra"]')
               .clear()
               .type(complemento);
            cy.get('[data-testid="bairro-sintegra"]').clear().type(bairro);

            // // Estado dentro do card
            cy.get('[data-testid="select-estado"]').click({ force: true });
            cy.focused().type("{downarrow}{downarrow}{enter}");

            // // Cidade dentro do card
            cy.get('[data-select-id="municipio-select"]').click();
            cy.focused().type("{downarrow}{downarrow}{enter}");

            cy.get('[data-testid="areaPlantio"]').clear().type(areaPlantio);
            cy.get('[data-testid="areaCultivo"]').clear().type(areaCultivo);
            cy.get('[data-testid="potencialCompra"]')
               .clear()
               .type(potencialCompra);
         });
      }
   });
});

// Cypress.Commands.add("preencherFormularioBonificacaoNaoMae", () => {
//    cy.get('[data-teste-id="select-vendedor"]').click();
//    cy.get('[role="option"]').eq(1).click();
//    cy.get('[data-select-id="tipo-de-pedido"]').click();
//    cy.get('[role="option"]').eq(2).click(); // Pedido de Bonificação
//    cy.get('[data-select-id="pedido-mae"]').click();
//    cy.get('[data-teste-id="pedido-mae-nao"]').click(); // marca que é pedido mãe
//    cy.get('[data-select-id="filial-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="safra-select"]').click();
//    cy.get('[role="option"]').eq(1).click();
//    cy.get('[data-select-id="moeda-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
   
//    // Pagamento à vista - não precisa de vencimento
//    cy.get('[data-select-id="pagamento-select"]').click();
//    cy.get('[role="option"]').eq(1).click();

//    cy.get('[data-select-id="tabela-select"]')
//       .click()
//       .then(() => {
//          cy.get('[role="option"]').last().click();
//       });

//    cy.get("#clientList input").type("mar");
//    cy.get(".react-select__menu")
//       .should("be.visible")
//       .find(".react-select__option")
//       .first()
//       .click();

//    cy.get('[data-select-id="endereco-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="numero-de-controle-select"]').type("123456");
//    cy.get('[data-select-id="uf-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="municipio-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="endereco-retorno-select"]').click();
//    cy.get('[role="option"]').eq(0).click();

//    cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
//    const longText = "a".repeat(200);
//    cy.get("@textarea").type(longText, { delay: 0 });
//    cy.get("@textarea").invoke("val").should("have.length", 195);

//    cy.get('[data-select-id="adicionar-item-select"]').click();

//    cy.get("#product-select-input").type("tec", { force: true });

//    cy.get(".react-select__menu")
//       .should("be.visible")
//       .find(".react-select__option")
//       .first()
//       .click();

//    cy.get('[data-select-id="endereco-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="numero-de-controle-select"]').type("123456");
//    cy.get('[data-select-id="uf-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="municipio-select"]').click();
//    cy.get('[role="option"]').eq(0).click();
//    cy.get('[data-select-id="endereco-retorno-select"]').click();
//    cy.get('[role="option"]').eq(0).click();

//    cy.get('[data-select-id="observacoes-comerciais"]').as("textarea").clear();
//    cy.get("@textarea").type("a".repeat(200), { delay: 0 });
//    cy.get("@textarea").invoke("val").should("have.length", 195);

//    cy.get('[data-select-id="adicionar-item-select"]').click();

//    cy.get("#product-select-input").type("tecnomy", { force: true });

//    cy.get(".react-select__menu")
//       .should("be.visible")
//       .find(".react-select__option")
//       .first()
//       .click();

//    cy.get("#product-quantity").clear().type("15").blur();
//    cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
//       "be.visible"
//    );

//    cy.get("#product-quantity").clear().type("80").blur();
//    cy.contains("Valor da quantidade deve ser múltiplo de: 20").should(
//       "not.exist"
//    );
//    cy.get("p.text-red-500").should("not.exist");

//    cy.get("#cultura-select-input").click();
//    cy.get('[role="option"]').first().click();

//    cy.gerarDataPrevisaoFaturamento();
// });

/* COMMENTED OUT PROBLEMATIC BLOCK - TODO: Fix this later
// Aguardar a requisição que foi interceptada
cy.wait("@postPedido", { timeout: 10000 }).then(({ request, response }) => {
   if (!response) throw new Error("Resposta da API está indefinida");
   expect(response.statusCode).to.eq(201);

   const dadosEnviados = request.body;
   console.log("Corpo enviado no request:", dadosEnviados);

   const dadosRecebidos = response?.body;
   const pedidoJson = JSON.parse(dadosRecebidos.pedidoJson);

   // Validações principais
   expect(dadosRecebidos.nomeCliente).to.eq(dadosEnviados.nomeCliente);
   expect(dadosRecebidos.nomeVendedor).to.eq(dadosEnviados.nomeVendedor);
   expect(dadosRecebidos.status).to.eq("Pendente (Gerência)");

   const pedidoJsonEnviado = JSON.parse(dadosEnviados.pedidoJson);

   const tipoPedidoEntrada = pedidoJsonEnviado.U_TipoPedido; // tipo N, M ou F
   let tipoEsperado: "N" | "M" | "F";

   if (tipoPedidoEntrada === "N") tipoEsperado = "N";
   else if (tipoPedidoEntrada === "M") tipoEsperado = "M";
   else if (tipoPedidoEntrada === "F") tipoEsperado = "F";
   else throw new Error("Tipo de pedido inválido");

   expect(pedidoJson.U_TipoPedido).to.eq(tipoEsperado);

   // Validação do tipo de venda
   const tipoVendaEnviado =
      pedidoJsonEnviado.AGRV_ORVICollection[0].U_CodigoUtilizacao; // pegando dentro do JSON
   const tipoVendaRecebido =
      pedidoJson.AGRV_ORVICollection[0].U_CodigoUtilizacao; // já tem no JSON recebido

   const valoresValidos = Object.values(USAGE_OPTIONS).map((opt) => opt.value);
   console.log("tipoVendaEnviado:", tipoVendaEnviado);
   console.log("valoresValidos:", valoresValidos);
   expect(valoresValidos).to.include(tipoVendaEnviado);
   expect(tipoVendaRecebido).to.eq(tipoVendaEnviado);

   // Validação dos códigos de utilização
   pedidoJson.AGRV_ORVICollection.forEach((item: any, index: number) => {
      const codigo = String(item.U_CodigoUtilizacao);
      const isValido = valoresValidos.includes(codigo);

      assert.isTrue(
         isValido,
         `Item ${index + 1} tem código de utilização inválido: ${codigo}`
      );
   });

   const permissoesDoUsuario = [
      "read:orders",
      "create:order",
      "approve:pre-order-manager",
      "approve:pre-order-director",
   ];

   const temPermissaoGerente = permissoesDoUsuario.includes(
      "approve:pre-order-manager"
   );
   const temPermissaoDiretor = permissoesDoUsuario.includes(
      "approve:pre-order-director"
   );

   const item = pedidoJsonEnviado?.AGRV_ORVICollection?.[0];

   const precoOriginal = Number(
      Cypress.env("precoOriginal") ?? item?.U_Preco ?? 0
   );
   const precoFinalUnitario =
      item?.U_Quantidade > 0
         ? Number(item?.U_ValorTotal ?? 0) / Number(item?.U_Quantidade)
         : 0;

   const descontoAplicado =
      precoOriginal > 0
         ? (precoOriginal - precoFinalUnitario) / precoOriginal
         : 0;

   const descontoFormatado = (descontoAplicado * 100).toFixed(2) + "%";

   console.log("📦 Preço original:", item?.U_Preco);
   console.log("📦 Valor total:", item?.U_ValorTotal);
   console.log("📦 Quantidade:", item?.U_Quantidade);
   console.log("📊 Desconto aplicado:", descontoFormatado);
   console.log("🛠️ Permissão GERENTE (API):", temPermissaoGerente);
   console.log("🛠️ Permissão DIRETOR (API):", temPermissaoDiretor);
});
END COMMENTED BLOCK */
