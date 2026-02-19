export default async function globalSetup() {
  console.log('\n🔧 Configurando ambiente de integração...\n');

  // Configurar variáveis de ambiente para testes
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST || 'postgresql://test:test@localhost:5433/test_db';
  process.env.REDIS_URL = process.env.REDIS_URL_TEST || 'redis://localhost:6380';

  // Aqui você pode adicionar:
  // - Inicialização de containers (testcontainers)
  // - Setup de banco de dados
  // - Migrations
  // - Seed de dados

  console.log('✅ Ambiente de integração pronto!\n');
}
