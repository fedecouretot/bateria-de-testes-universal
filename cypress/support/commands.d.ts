// cypress/support/commands.d.ts

export interface CadastroData {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
}

// Extiende Cypress para incluir tu comando
