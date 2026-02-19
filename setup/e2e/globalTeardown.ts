export default async function globalTeardown() {
  console.log('\n🧹 Limpando ambiente E2E...\n');

  // Aqui você pode adicionar:
  // - Parar servidor da aplicação
  // - Limpar dados de teste
  // - Parar containers

  console.log('✅ Ambiente E2E limpo!\n');
}
