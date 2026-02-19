export default async function globalSetup() {
  console.log('\n🚀 Iniciando ambiente E2E...\n');

  process.env.NODE_ENV = 'test';
  process.env.BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

  // Aqui você pode adicionar:
  // - Iniciar servidor da aplicação
  // - Seed de dados para E2E
  // - Configurar mocks de serviços externos

  console.log('✅ Ambiente E2E pronto!\n');
}
