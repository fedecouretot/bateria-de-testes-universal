#!/usr/bin/env node
/**
 * 🧪 BATERIA DE TESTES UNIVERSAL - CLI Principal
 * 
 * Executa todos os testes com um único comando e gera relatório PDF
 * 
 * Uso:
 *   npm run test:all -- --url=https://site.com
 *   npm run test:all -- --url=https://site.com --user=x --pass=y
 *   npm run test:all -- --url=https://site.com --smoke
 *   npm run test:all -- --url=https://site.com --auth --user=x --pass=y
 *   npm run test:all -- --url=https://site.com --orders --user=x --pass=y
 *   npm run test:all -- --url=https://site.com --all --user=x --pass=y
 */

import { runSmokeTests, SmokeReport } from '../tests/smoke/smoke.test';
import { runAuthTests, AuthReport, AuthTestOptions } from '../tests/auth/auth.test';
import { runOrderTests, OrderReport, OrderTestOptions } from '../tests/orders/orders.test';
import { saveReport, FullTestReport } from '../reports/report-generator';
import * as path from 'path';

interface CLIOptions {
  url: string;
  username?: string;
  password?: string;
  runSmoke: boolean;
  runAuth: boolean;
  runOrders: boolean;
  outputDir?: string;
  headless?: boolean;
  skipTheme?: boolean;
  directLogout?: boolean;
}

function parseArgs(): CLIOptions {
  const args = process.argv.slice(2);
  
  const getArg = (name: string): string | undefined => {
    const arg = args.find(a => a.startsWith(`--${name}=`));
    return arg?.split('=').slice(1).join('=');
  };

  // Opções de seleção de testes
  const onlySmoke = args.includes('--smoke');
  const onlyAuth = args.includes('--auth');
  const onlyOrders = args.includes('--orders');
  const runAll = args.includes('--all') || args.includes('--todos');

  // Se nenhum flag específico, executa smoke + auth (comportamento padrão)
  const hasSpecificFlag = onlySmoke || onlyAuth || onlyOrders || runAll;

  return {
    url: getArg('url') || args.find(a => a.startsWith('http')) || '',
    username: getArg('user') || getArg('username'),
    password: getArg('pass') || getArg('password'),
    runSmoke: runAll || onlySmoke || (!hasSpecificFlag),
    runAuth: runAll || onlyAuth || (!hasSpecificFlag),
    runOrders: runAll || onlyOrders,
    outputDir: getArg('output') || path.join(process.cwd(), 'reports', 'output'),
    headless: !args.includes('--headed'),
    skipTheme: args.includes('--no-theme'),
    directLogout: args.includes('--direct-logout'),
  };
}

function printHelp(): void {
  console.log(`
🧪 ${'\x1b[36m'}BATERIA DE TESTES UNIVERSAL${'\x1b[0m'}

${'\x1b[33m'}Uso:${'\x1b[0m'}
  npm run test:all -- --url=<URL> [opções]

${'\x1b[32m'}Opções Principais:${'\x1b[0m'}
  --url=<URL>              URL do site a ser testado (obrigatório)
  --user=<email>           Usuário para testes de autenticação/pedidos
  --pass=<password>        Senha para testes de autenticação/pedidos

${'\x1b[32m'}Seleção de Testes:${'\x1b[0m'}
  --smoke                  Executar APENAS Smoke Tests
  --auth                   Executar APENAS Authentication Tests
  --orders                 Executar APENAS Testes de Pedidos (CRM)
  --all, --todos           Executar TODOS os testes (smoke + auth + orders)
  --no-theme               Pular teste de modo claro/escuro
  --direct-logout          Logout direto por ícone (sem abrir menu)

${'\x1b[32m'}Outras Opções:${'\x1b[0m'}
  --output=<dir>           Diretório para relatórios
  --headed                 Mostrar navegador durante os testes

${'\x1b[36m'}Exemplos:${'\x1b[0m'}
  ${'\x1b[90m'}# Apenas Smoke Tests${'\x1b[0m'}
  npm run test:all -- --url=https://google.com --smoke

  ${'\x1b[90m'}# Apenas Authentication Tests${'\x1b[0m'}
  npm run test:all -- --url=https://app.exemplo.com --auth --user=teste@teste.com --pass=Teste123!

  ${'\x1b[90m'}# Apenas Testes de Pedidos (CRM)${'\x1b[0m'}
  npm run test:all -- --url=https://crm.exemplo.com --orders --user=teste@teste.com --pass=Teste123! --headed

  ${'\x1b[90m'}# TODOS os testes${'\x1b[0m'}
  npm run test:all -- --url=https://app.exemplo.com --all --user=teste@teste.com --pass=Teste123!

${'\x1b[35m'}Relatórios:${'\x1b[0m'}
  Os relatórios são gerados em ./reports/output/
  - relatorio-<timestamp>.html  → Relatório visual com gráficos
  - relatorio-<timestamp>.pdf   → PDF pronto para apresentar
  - relatorio-<timestamp>.json  → Dados estruturados
`);
}

async function main(): Promise<void> {
  const options = parseArgs();

  if (!options.url || process.argv.includes('--help') || process.argv.includes('-h')) {
    printHelp();
    process.exit(options.url ? 0 : 1);
  }

  const startTime = Date.now();

  console.log('\n' + '═'.repeat(60));
  console.log('🧪 BATERIA DE TESTES UNIVERSAL');
  console.log('═'.repeat(60));
  console.log(`📍 URL: ${options.url}`);
  console.log(`⏰ Início: ${new Date().toLocaleString('pt-BR')}`);
  
  // Mostrar quais testes serão executados
  const testsToRun = [];
  if (options.runSmoke) testsToRun.push('Smoke');
  if (options.runAuth) testsToRun.push('Auth');
  if (options.runOrders) testsToRun.push('Orders');
  console.log(`🎯 Testes: ${testsToRun.join(' + ')}`);
  console.log('═'.repeat(60));

  let smokeReport: SmokeReport | undefined;
  let authReport: AuthReport | undefined;
  let ordersReport: OrderReport | undefined;

  // 1. SMOKE TESTS
  if (options.runSmoke) {
    try {
      smokeReport = await runSmokeTests(options.url);
    } catch (error) {
      console.error('❌ Erro nos Smoke Tests:', error);
    }
  } else {
    console.log('\n⏭️  Smoke Tests: PULADOS');
  }

  // 2. AUTH TESTS
  if (options.runAuth) {
    if (options.username && options.password) {
      try {
        const authOptions: AuthTestOptions = {
          url: options.url,
          username: options.username,
          password: options.password,
          headless: options.headless,
          skipTheme: options.skipTheme,
          directLogout: options.directLogout,
        };
        authReport = await runAuthTests(authOptions);
      } catch (error) {
        console.error('❌ Erro nos Auth Tests:', error);
      }
    } else {
      console.log('\n⏭️  Authentication Tests: PULADOS (requer --user e --pass)');
    }
  } else {
    console.log('\n⏭️  Authentication Tests: PULADOS');
  }

  // 3. ORDERS TESTS
  if (options.runOrders) {
    if (options.username && options.password) {
      try {
        const orderOptions: OrderTestOptions = {
          url: options.url,
          username: options.username,
          password: options.password,
          headless: options.headless,
        };
        ordersReport = await runOrderTests(orderOptions);
      } catch (error) {
        console.error('❌ Erro nos Orders Tests:', error);
      }
    } else {
      console.log('\n⏭️  Orders Tests: PULADOS (requer --user e --pass)');
    }
  } else {
    console.log('\n⏭️  Orders Tests: PULADOS');
  }

  // 4. GERAR RELATÓRIO
  console.log('\n' + '═'.repeat(60));
  console.log('📊 GERANDO RELATÓRIO');
  console.log('═'.repeat(60));

  const totalDuration = Date.now() - startTime;

  // Calcular scores
  const scores = [
    smokeReport?.summary.score,
    authReport?.summary.score,
    ordersReport?.summary.score,
  ].filter((s): s is number => s !== undefined);

  const overallScore = scores.length > 0 
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  const fullReport: FullTestReport = {
    projectName: new URL(options.url).hostname,
    url: options.url,
    timestamp: new Date().toISOString(),
    totalDuration,
    smoke: smokeReport,
    auth: authReport,
    orders: ordersReport,
    overallScore,
    overallStatus: overallScore >= 80 ? 'passed' : overallScore >= 60 ? 'warning' : 'failed',
  };

  const outputFiles = await saveReport(fullReport, options.outputDir!);

  // RESUMO FINAL
  console.log('\n' + '═'.repeat(60));
  console.log('📋 RESUMO FINAL');
  console.log('═'.repeat(60));

  const getIcon = (score?: number) => {
    if (score === undefined) return '⏭️';
    if (score >= 80) return '✅';
    if (score >= 60) return '⚠️';
    return '❌';
  };

  if (smokeReport) {
    console.log(`\n   ${getIcon(smokeReport?.summary.score)} Smoke Tests:          ${smokeReport?.summary.score ?? '-'}%`);
  }
  if (authReport) {
    console.log(`   ${getIcon(authReport?.summary.score)} Authentication Tests: ${authReport?.summary.score ?? '-'}%`);
  }
  if (ordersReport) {
    console.log(`   ${getIcon(ordersReport?.summary.score)} Orders Tests:         ${ordersReport?.summary.score ?? '-'}%`);
  }
  console.log(`\n   ${getIcon(overallScore)} TOTAL:  ${overallScore}%`);
  
  console.log(`\n   ⏱️  Duração: ${(totalDuration / 1000).toFixed(2)}s`);
  console.log(`   📁 Relatórios: ${options.outputDir}`);

  console.log('\n' + '═'.repeat(60));

  // Exit code baseado no resultado
  const exitCode = overallScore >= 60 ? 0 : 1;
  process.exit(exitCode);
}

main().catch(err => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
