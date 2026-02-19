// Setup específico para testes de integração

// Aumenta timeout para operações de banco/API
jest.setTimeout(30000);

// Limpa dados entre testes se necessário
afterEach(async () => {
  // Adicione cleanup específico aqui
});
