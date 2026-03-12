// Tipo para dados de cadastro
interface CadastroData {
  nome?: string;
  email?: string;
  telefone?: string;
  documento?: string;
  endereco?: string;
  [key: string]: any; // Permite campos adicionais
}

declare namespace Cypress {
  interface Chainable {
    login(email?: string, senha?: string): Chainable<void>;
    acessarNovoPedido(): Chainable<void>;
    abrirVendedorSelect(): Chainable<void>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    preencherFormularioPedidoNormalNaoMae(): 
    Chainable<Subject>;
  }
}
declare namespace Cypress {
  interface Chainable<Subject = any> {
    preencherFormularioPedidoNormalMae(): 
    Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    preencherFormularioPedidoBarter(): 
    Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    preencherFormularioBonificacaoNaoMae(): 
    Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    testarEnvioPedidoAPI(): 
    Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    preencherFormularioAprovaGerente(): Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    preencherFormularioAprovaDiretoria(): Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    testarEnvioPedidoAPI(): Chainable<Subject>;
  }
}
declare namespace Cypress {
  interface Chainable<Subject = any> {
    testarPedidoAPI(): Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    testarPedidoAPIBonificacao(): Chainable<Subject>;
  }
}
declare namespace Cypress {
  interface Chainable {
    gerarDataVencimento(): Chainable<string>;
  }
}

declare namespace Cypress {
  interface Chainable {
    selecionarDataNoCalendario(dataValida: string): Chainable<string>;
  }
}

declare namespace Cypress {
  interface Chainable {
    calcularDataVencimento(condicao: string): Chainable<string>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    gerarDataPrevisaoFaturamento(): Chainable<Subject>;
  }
}

declare namespace Cypress {
  interface Chainable {
    xpath(
      selector: string,
      options?: Partial<Loggable & Timeoutable>
    ): Chainable<JQuery<HTMLElement>>;
  }
}

declare namespace Cypress {
  interface Chainable {
    criarNovoCadastro(
      data: CadastroData,
      email?: string,
      senha?: string
    ): Chainable<void>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    /**
     * Comando custom que completa con datos aleatorios todos los formularios de área visibles
     * @example cy.preencherAreasAleatorias()
     */
    preencherAreasAleatorias(): Chainable<void>;
  }
}

declare namespace Cypress {
  interface Chainable<Subject = any> {
    /**
     * Comando custom que completa con datos aleatorios todos los formularios de área visibles
     * @example cy.preencherAreasAleatorias()
     */
    cadastroMultiInscricaoEstadual(): Chainable<void>;
  }
}

