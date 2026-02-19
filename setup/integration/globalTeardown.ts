export default async function globalTeardown() {
  console.log('\n🧹 Limpando ambiente de integração...\n');

  // Aqui você pode adicionar:
  // - Parar containers
  // - Fechar conexões de banco
  // - Limpar dados de teste

  console.log('✅ Ambiente de integração limpo!\n');
}
