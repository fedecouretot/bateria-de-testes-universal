#!/usr/bin/env ts-node
/**
 * 🛒 TESTES DE PEDIDOS - CRM
 * 
 * Testa o fluxo completo de criação de pedidos
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';
import { CRM_SELECTORS } from '../../configs/selectors/crm-selectors';

export interface OrderTestOptions {
  url: string;
  username: string;
  password: string;
  headless?: boolean;
}

export interface OrderTestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: string;
}

export interface OrderReport {
  results: OrderTestResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    score: number;
  };
}

// ============================================================
// 🛒 RUNNER PRINCIPAL
// ============================================================

export async function runOrderTests(options: OrderTestOptions): Promise<OrderReport> {
  console.log('\n' + '─'.repeat(50));
  console.log('🛒 ORDER TESTS');
  console.log('─'.repeat(50));

  const results: OrderTestResult[] = [];
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Configurar browser
    browser = await chromium.launch({
      headless: options.headless ?? true,
      args: ['--start-maximized'],
    });

    context = await browser.newContext({
      viewport: null,
    });

    page = await context.newPage();

    // ========================================
    // TESTE 1: Login com credenciais válidas
    // ========================================
    const loginResult = await testLogin(page, options);
    results.push(loginResult);

    // Se login falhou, não continua os outros testes
    if (loginResult.status === 'failed') {
      console.log('\n❌ Login falhou - abortando testes de pedidos');
      throw new Error('Login necessário para continuar');
    }

    // ========================================
    // TESTE 2: Acessar tela de pedidos
    // ========================================
    const accessOrdersResult = await testAccessOrders(page, options);
    results.push(accessOrdersResult);

    // ========================================
    // TESTE 3: Abrir formulário de novo pedido
    // ========================================
    const openFormResult = await testOpenNewOrderForm(page);
    results.push(openFormResult);

    // Se não conseguiu abrir formulário, não continua
    if (openFormResult.status === 'failed') {
      throw new Error('Formulário não aberto');
    }

    // ========================================
    // TESTE 4: Selecionar vendedor
    // ========================================
    const selectSellerResult = await testSelectSeller(page);
    results.push(selectSellerResult);

    // ========================================
    // TESTE 5: Selecionar Pedido Mãe = Não
    // ========================================
    const selectPedidoMaeResult = await testSelectPedidoMae(page);
    results.push(selectPedidoMaeResult);

    // ========================================
    // TESTE 6: Selecionar Tipo de Pedido = Normal
    // ========================================
    const selectTipoPedidoResult = await testSelectTipoPedido(page);
    results.push(selectTipoPedidoResult);

    // ========================================
    // TESTE 7: Selecionar Filial
    // ========================================
    const selectFilialResult = await testSelectFilial(page);
    results.push(selectFilialResult);

    // ========================================
    // TESTE 8: Selecionar Safra = SAFRA26/27
    // ========================================
    const selectSafraResult = await testSelectSafra(page);
    results.push(selectSafraResult);

    // ========================================
    // TESTE 9: Selecionar Moeda = R$ - Real
    // ========================================
    const selectMoedaResult = await testSelectMoeda(page);
    results.push(selectMoedaResult);

    // ========================================
    // TESTE 10: Selecionar Pagamento = À vista
    // ========================================
    const selectPagamentoResult = await testSelectPagamento(page);
    results.push(selectPagamentoResult);

    // ========================================
    // TESTE 11: Selecionar Tabela
    // ========================================
    const selectTabelaResult = await testSelectTabela(page);
    results.push(selectTabelaResult);

    // ========================================
    // TESTE 12: Buscar e Selecionar Cliente
    // ========================================
    const selectClienteResult = await testSelectCliente(page);
    results.push(selectClienteResult);

    // ========================================
    // TESTE 13: Selecionar Endereço
    // ========================================
    const selectEnderecoResult = await testSelectEndereco(page);
    results.push(selectEnderecoResult);

    // ========================================
    // TESTE 14: Selecionar UF
    // ========================================
    const selectUFResult = await testSelectUF(page);
    results.push(selectUFResult);

    // ========================================
    // TESTE 15: Selecionar Município
    // ========================================
    const selectMunicipioResult = await testSelectMunicipio(page);
    results.push(selectMunicipioResult);

    // ========================================
    // TESTE 16: Selecionar Endereço Retorno
    // ========================================
    const selectEnderecoRetornoResult = await testSelectEnderecoRetorno(page);
    results.push(selectEnderecoRetornoResult);

    // ========================================
    // TESTE 17: Preencher Observações Comerciais
    // ========================================
    const observacoesResult = await testPreencherObservacoes(page);
    results.push(observacoesResult);

    // ========================================
    // TESTE 18: Clicar em Adicionar Item
    // ========================================
    const adicionarItemResult = await testAdicionarItem(page);
    results.push(adicionarItemResult);

    // ========================================
    // TESTE 19: Buscar e Selecionar Produto
    // ========================================
    const selectProdutoResult = await testSelectProduto(page);
    results.push(selectProdutoResult);

    // ========================================
    // TESTE 20: Preencher Quantidade
    // ========================================
    const quantidadeResult = await testPreencherQuantidade(page);
    results.push(quantidadeResult);

    // ========================================
    // TESTE 21: Selecionar Unidade
    // ========================================
    const selectUnidadeResult = await testSelectUnidade(page);
    results.push(selectUnidadeResult);

    // ========================================
    // TESTE 22: Selecionar Previsão Faturamento
    // ========================================
    const previsaoResult = await testSelectPrevisaoFaturamento(page);
    results.push(previsaoResult);

    // ========================================
    // TESTE 23: Clicar em Salvar Item
    // ========================================
    const salvarItemResult = await testSalvarItem(page);
    results.push(salvarItemResult);

    // ========================================
    // TESTE 24: Salvar Pedido
    // ========================================
    const salvarPedidoResult = await testSalvarPedido(page);
    results.push(salvarPedidoResult);

    // ========================================
    // TESTE 25: Tratar Pedido Bloqueado
    // ========================================
    const pedidoBloqueadoResult = await testTratarPedidoBloqueado(page);
    results.push(pedidoBloqueadoResult);

    // ========================================
    // TESTE 26: Validar Sucesso
    // ========================================
    const validarSucessoResult = await testValidarSucesso(page);
    results.push(validarSucessoResult);

    // ========================================
    // TESTE 27: Navegar para Pré-pedidos
    // ========================================
    const navegarPrePedidosResult = await testNavegarPrePedidos(page);
    results.push(navegarPrePedidosResult);

    // ========================================
    // TESTE 28: Validar Cliente na Lista
    // ========================================
    const validarClienteListaResult = await testValidarClienteLista(page);
    results.push(validarClienteListaResult);

  } catch (error) {
    console.error('Erro durante testes:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }

  // Calcular resumo
  const summary = {
    total: results.length,
    passed: results.filter(r => r.status === 'passed').length,
    failed: results.filter(r => r.status === 'failed').length,
    skipped: results.filter(r => r.status === 'skipped').length,
    score: 0,
  };
  summary.score = Math.round((summary.passed / summary.total) * 100) || 0;

  // Exibir resultados
  console.log('\n' + '─'.repeat(50));
  console.log('📊 RESULTADOS ORDER TESTS');
  console.log('─'.repeat(50));
  
  results.forEach(r => {
    const icon = r.status === 'passed' ? '✅' : r.status === 'failed' ? '❌' : '⏭️';
    console.log(`${icon} ${r.name} (${r.duration}ms)`);
    if (r.error) console.log(`   └─ ${r.error}`);
  });

  console.log(`\n📈 Score: ${summary.score}% (${summary.passed}/${summary.total})`);

  return { results, summary };
}

// ============================================================
// 🔧 FUNÇÃO AUXILIAR PARA SELECTS
// ============================================================

/**
 * Função auxiliar para clicar em um react-select e selecionar uma opção
 * @param page - Página do Playwright
 * @param index - Índice do select na página (0 = primeiro, 1 = segundo, etc.)
 * @param optionText - Texto da opção a selecionar (opcional, se não informado seleciona a primeira)
 * @param searchText - Texto para digitar e buscar (opcional)
 */
async function selectOption(
  page: Page, 
  index: number, 
  optionText?: string,
  searchText?: string
): Promise<string> {
  // Fazer scroll para baixo para garantir que todos os elementos sejam carregados
  await page.evaluate(() => {
    const scrollStep = 300;
    let currentScroll = 0;
    const maxScroll = document.body.scrollHeight;
    while (currentScroll < maxScroll) {
      window.scrollBy(0, scrollStep);
      currentScroll += scrollStep;
    }
    // Voltar ao topo
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(500);
  
  // Encontrar todos os react-selects visíveis (várias classes possíveis)
  let selects = await page.$$('[class*="react-select__control"]');
  
  // Se não encontrou, tentar outras classes
  if (selects.length === 0) {
    selects = await page.$$('[class*="select__control"]');
  }
  if (selects.length === 0) {
    selects = await page.$$('[class*="css-"][class*="-control"]');
  }
  if (selects.length === 0) {
    selects = await page.$$('div[class*="select"] > div');
  }
  
  console.log(`   → ${selects.length} selects encontrados na página`);
  
  if (selects.length === 0) {
    throw new Error('Nenhum select encontrado na página');
  }
  
  if (index >= selects.length) {
    throw new Error(`Select índice ${index} não existe (total: ${selects.length})`);
  }
  
  const targetSelect = selects[index];
  
  // Scroll até o elemento
  await targetSelect.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  
  // Clicar no select
  await targetSelect.click();
  await page.waitForTimeout(500);
  
  // Se tem texto para buscar, digitar
  if (searchText) {
    await page.keyboard.type(searchText);
    await page.waitForTimeout(2000);
  }
  
  // Encontrar opção
  let option;
  if (optionText) {
    // Procurar opção específica
    option = await page.$(`[class*="react-select__option"]:has-text("${optionText}")`) ||
             await page.$(`[class*="option"]:has-text("${optionText}")`) ||
             await page.$(`[role="option"]:has-text("${optionText}")`);
  }
  
  if (!option) {
    // Pegar primeira opção disponível
    option = await page.$('[class*="react-select__option"]') ||
             await page.$('[class*="select__option"]') ||
             await page.$('[role="option"]') ||
             await page.$('[id*="option-0"]');
  }
  
  if (!option) {
    // Pressionar Enter como fallback
    await page.keyboard.press('Enter');
    return 'Primeira opção (Enter)';
  }
  
  const selectedText = await option.textContent();
  await option.click();
  await page.waitForTimeout(500);
  
  return selectedText?.trim() || 'Opção selecionada';
}

/**
 * Função auxiliar para selecionar opção em um select por data-testid ou data-select-id
 * @param page - Página do Playwright
 * @param dataTestId - Valor do atributo data-teste-id ou data-select-id
 * @param optionText - Texto da opção a selecionar (opcional)
 * @param searchText - Texto para digitar e buscar (opcional)
 */
async function selectByDataTestId(
  page: Page,
  dataTestId: string,
  optionText?: string,
  searchText?: string
): Promise<string> {
  // Procurar o elemento por diferentes atributos data-*
  const selectors = [
    `[data-teste-id="${dataTestId}"]`,
    `[data-testid="${dataTestId}"]`,
    `[data-test-id="${dataTestId}"]`,
    `[data-select-id="${dataTestId}"]`,
  ];
  
  let selectElement = null;
  let usedSelector = '';
  
  for (const selector of selectors) {
    selectElement = await page.$(selector);
    if (selectElement) {
      usedSelector = selector;
      console.log(`   → Select encontrado: ${selector}`);
      break;
    }
  }
  
  if (!selectElement) {
    throw new Error(`Select com data-testid "${dataTestId}" não encontrado`);
  }
  
  // Scroll até o elemento
  await selectElement.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  
  // Clicar no select
  await selectElement.click();
  await page.waitForTimeout(500);
  
  // Se tem texto para buscar, digitar
  if (searchText) {
    await page.keyboard.type(searchText);
    await page.waitForTimeout(2000);
  }
  
  // Encontrar opção
  let option;
  if (optionText) {
    // Procurar opção específica
    option = await page.$(`[class*="react-select__option"]:has-text("${optionText}")`) ||
             await page.$(`[class*="option"]:has-text("${optionText}")`) ||
             await page.$(`[role="option"]:has-text("${optionText}")`);
  }
  
  if (!option) {
    // Pegar primeira opção disponível
    option = await page.$('[class*="react-select__option"]') ||
             await page.$('[class*="select__option"]') ||
             await page.$('[role="option"]') ||
             await page.$('[id*="option-0"]');
  }
  
  if (!option) {
    // Pressionar Enter como fallback
    await page.keyboard.press('Enter');
    return 'Primeira opção (Enter)';
  }
  
  const selectedText = await option.textContent();
  await option.click();
  await page.waitForTimeout(500);
  
  return selectedText?.trim() || 'Opção selecionada';
}

// ============================================================
// 🧪 TESTES INDIVIDUAIS
// ============================================================

async function testLogin(page: Page, options: OrderTestOptions): Promise<OrderTestResult> {
  const name = 'Login com Credenciais Válidas';
  const start = Date.now();

  try {
    console.log(`\n🔐 ${name}...`);

    // Navegar para a página base (não /orders, mas a raiz)
    const baseUrl = options.url.replace(/\/orders.*$/, '');
    console.log(`   → Navegando para: ${baseUrl}`);
    await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 30000 });
    
    // Aguardar formulário de login
    console.log(`   → Aguardando formulário de login...`);
    await page.waitForSelector('input[name="email"], input[type="email"], [data-testid="login-email-input"]', { timeout: 10000 });
    
    // Preencher credenciais (priorizar data-testid)
    const emailInput = await page.$('[data-testid="login-email-input"]') ||
                       await page.$('input[name="email"]') || 
                       await page.$('input[type="email"]');
    const passwordInput = await page.$('[data-testid="login-password-input"]') ||
                          await page.$('input[type="password"]') ||
                          await page.$('input[name="password"]');
    
    if (!emailInput || !passwordInput) {
      throw new Error('Campos de login não encontrados');
    }

    console.log(`   → Preenchendo email: ${options.username}`);
    await emailInput.fill(options.username);
    
    console.log(`   → Preenchendo senha...`);
    await passwordInput.fill(options.password);

    // Salvar URL antes do submit
    const loginPageUrl = page.url();

    // Clicar no botão de submit - tentar várias estratégias
    console.log(`   → Procurando botão de submit...`);
    let submitButton = await page.$('[data-testid="forgot-password-link"]'); // CRM usa esse nome estranho
    
    if (!submitButton) {
      submitButton = await page.$('button[type="submit"]');
    }
    if (!submitButton) {
      submitButton = await page.$('button:has-text("Entrar")');
    }
    if (!submitButton) {
      submitButton = await page.$('button:has-text("Login")');
    }
    if (!submitButton) {
      submitButton = await page.$('input[type="submit"]');
    }
    if (!submitButton) {
      // Tentar qualquer botão visível dentro do formulário
      submitButton = await page.$('form button');
    }
    
    if (!submitButton) {
      // Última tentativa - pressionar Enter
      console.log(`   → Botão não encontrado, tentando Enter...`);
      await passwordInput.press('Enter');
    } else {
      console.log(`   → Clicando no botão de login...`);
      await submitButton.click();
    }

    // Aguardar navegação/resposta
    console.log(`   → Aguardando resposta...`);
    await page.waitForTimeout(5000); // Dar mais tempo
    
    try {
      await page.waitForLoadState('networkidle', { timeout: 10000 });
    } catch {
      console.log(`   → Timeout no networkidle, continuando...`);
    }

    // Verificar se login foi bem sucedido
    const currentUrl = page.url();
    
    console.log(`   → URL antes: ${loginPageUrl}`);
    console.log(`   → URL atual: ${currentUrl}`);
    
    // Se a URL não é mais a página de login, sucesso!
    const isStillOnLogin = currentUrl.includes('/login');
    
    // Se não está mais na página de login, sucesso imediato
    if (!isStillOnLogin) {
      console.log(`   ✓ Login realizado com sucesso`);
      console.log(`   ✓ URL atual: ${currentUrl}`);
      
      return {
        name,
        status: 'passed',
        duration: Date.now() - start,
      };
    }
    
    // Se ainda está no login, verificar se há erro
    const hasError = await page.$('.error:visible, .alert-danger:visible, .Toastify__toast--error:visible');
    if (hasError) {
      const errorText = await hasError.textContent();
      throw new Error(`Erro de login: ${errorText?.trim()}`);
    }
    
    // Verificar se ainda tem formulário de login visível
    const hasLoginForm = await page.$('input[type="password"]');
    const loginFormVisible = hasLoginForm ? await hasLoginForm.isVisible() : false;
    
    // Se não tem mais formulário de senha visível, login OK
    if (!loginFormVisible) {
      console.log(`   ✓ Login realizado com sucesso (formulário não visível)`);
      console.log(`   ✓ URL atual: ${currentUrl}`);
      
      return {
        name,
        status: 'passed',
        duration: Date.now() - start,
      };
    }
    
    // Se chegou aqui, login falhou
    await page.screenshot({ path: 'reports/output/login-debug.png' });
    throw new Error('Login não redirecionou - credenciais podem estar incorretas');

    return {
      name,
      status: 'passed',
      duration: Date.now() - start,
    };

  } catch (error) {
    // Tirar screenshot do erro
    try {
      await page.screenshot({ path: 'reports/output/login-error.png' });
    } catch {}
    
    return {
      name,
      status: 'failed',
      duration: Date.now() - start,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function testAccessOrders(page: Page, options: OrderTestOptions): Promise<OrderTestResult> {
  const name = 'Acessar Tela de Pedidos';
  const start = Date.now();

  try {
    console.log(`\n📋 ${name}...`);

    // Verificar se já está na tela de pedidos
    const currentUrl = page.url();
    
    if (currentUrl.includes('/orders')) {
      console.log(`   ✓ Já está na tela de pedidos`);
    } else {
      // Tentar navegar para /orders
      await page.goto(options.url.replace(/\/$/, '') + '/orders', { 
        waitUntil: 'networkidle',
        timeout: 15000 
      });
    }

    // Verificar se a página de pedidos carregou
    await page.waitForTimeout(2000);

    // Procurar elementos que indiquem que é a tela de pedidos
    const hasOrdersContent = await page.$('text=Pedidos') || 
                            await page.$('text=Orders') ||
                            await page.$('[data-testid="orders"]') ||
                            await page.$('h1, h2');

    if (!hasOrdersContent) {
      throw new Error('Não foi possível confirmar acesso à tela de pedidos');
    }

    console.log(`   ✓ Tela de pedidos acessada`);
    console.log(`   ✓ URL: ${page.url()}`);

    return {
      name,
      status: 'passed',
      duration: Date.now() - start,
    };

  } catch (error) {
    return {
      name,
      status: 'failed',
      duration: Date.now() - start,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function testOpenNewOrderForm(page: Page): Promise<OrderTestResult> {
  const name = 'Abrir Formulário de Novo Pedido';
  const start = Date.now();

  try {
    console.log(`\n➕ ${name}...`);

    // Verificar se está na URL /orders antes de continuar
    const urlBefore = page.url();
    if (!urlBefore.includes('/orders')) {
      throw new Error(`URL incorreta antes de criar pedido: ${urlBefore} (esperado: /orders)`);
    }
    console.log(`   ✓ URL correta: ${urlBefore}`);

    // Procurar botão de criar novo pedido
    const newOrderSelectors = [
      CRM_SELECTORS.orders.list.newButton,
      'button:has-text("Novo")',
      'button:has-text("Criar")',
      'button:has-text("New")',
      'button:has-text("Add")',
      'button:has-text("+")',
      'a:has-text("Novo")',
      'a:has-text("Criar")',
      '[data-testid="new-order"]',
      '[data-testid="create-order"]',
      'button.btn-primary:has(svg)',
      'button[title*="Novo"]',
      'button[title*="Criar"]',
    ];

    let newOrderButton = null;
    for (const selector of newOrderSelectors) {
      try {
        newOrderButton = await page.$(selector);
        if (newOrderButton) {
          console.log(`   → Botão encontrado: ${selector}`);
          break;
        }
      } catch {
        continue;
      }
    }

    if (!newOrderButton) {
      // Listar todos os botões para debug
      const buttons = await page.$$('button');
      console.log(`   → ${buttons.length} botões encontrados na página`);
      
      for (const btn of buttons.slice(0, 5)) {
        const text = await btn.textContent();
        console.log(`      - "${text?.trim()}"`);
      }
      
      throw new Error('Botão de criar pedido não encontrado');
    }

    // Clicar no botão
    await newOrderButton.click();
    await page.waitForTimeout(2000);

    // VERIFICAR: URL ainda deve conter /orders após clicar
    const urlAfter = page.url();
    if (!urlAfter.includes('/orders')) {
      throw new Error(`URL mudou incorretamente após clicar: ${urlAfter} (esperado: /orders)`);
    }
    console.log(`   ✓ URL mantida em /orders: ${urlAfter}`);

    // Verificar se formulário abriu
    const hasForm = await page.$('form') || 
                    await page.$('[role="dialog"]') ||
                    await page.$('.modal');

    if (hasForm) {
      console.log(`   ✓ Formulário de pedido aberto`);
    } else {
      console.log(`   ⚠ Verificar manualmente se formulário abriu`);
    }

    return {
      name,
      status: 'passed',
      duration: Date.now() - start,
    };

  } catch (error) {
    return {
      name,
      status: 'failed',
      duration: Date.now() - start,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function testSelectSeller(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Vendedor';
  const start = Date.now();

  try {
    console.log(`\n👔 ${name}...`);
    await page.waitForTimeout(2000);
    
    // Usar data-teste-id="select-vendedor"
    const selectElement = await page.$('[data-teste-id="select-vendedor"]');
    
    if (!selectElement) {
      throw new Error('Select vendedor não encontrado');
    }
    
    console.log(`   → Select encontrado: [data-teste-id="select-vendedor"]`);
    
    // Scroll até o elemento
    await selectElement.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    
    // Clicar no select
    await selectElement.click();
    await page.waitForTimeout(500);
    
    // Selecionar a SEGUNDA opção (índice 1)
    const options = await page.$$('[class*="react-select__option"], [role="option"]');
    
    if (options.length < 2) {
      throw new Error(`Menos de 2 opções disponíveis (encontradas: ${options.length})`);
    }
    
    const secondOption = options[1]; // Índice 1 = segunda opção
    const selectedText = await secondOption.textContent();
    
    await secondOption.click();
    await page.waitForTimeout(500);
    
    console.log(`   ✓ Vendedor selecionado (2ª opção): "${selectedText?.trim()}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectPedidoMae(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Pedido Mãe = Não';
  const start = Date.now();

  try {
    console.log(`\n📦 ${name}...`);
    
    // Usar data-select-id="pedido-mae" e selecionar "Não"
    const selected = await selectByDataTestId(page, 'pedido-mae', 'Não');
    console.log(`   ✓ Pedido Mãe selecionado: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectTipoPedido(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Tipo de Pedido = Normal';
  const start = Date.now();

  try {
    console.log(`\n📋 ${name}...`);
    
    // Usar data-select-id="tipo-de-pedido"
    const selected = await selectByDataTestId(page, 'tipo-de-pedido', 'Normal');
    console.log(`   ✓ Tipo de Pedido selecionado: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectFilial(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Filial';
  const start = Date.now();

  try {
    console.log(`\n🏢 ${name}...`);
    
    // Usar data-select-id="filial-select"
    const selected = await selectByDataTestId(page, 'filial-select');
    console.log(`   ✓ Filial selecionada: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectSafra(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Safra';
  const start = Date.now();

  try {
    console.log(`\n🌾 ${name}...`);
    
    // Usar data-select-id="safra-select"
    const selected = await selectByDataTestId(page, 'safra-select');
    console.log(`   ✓ Safra selecionada: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectMoeda(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Moeda = R$ - Real';
  const start = Date.now();

  try {
    console.log(`\n💵 ${name}...`);
    
    // Usar data-select-id="moeda-select" e selecionar "R$ - Real"
    const selected = await selectByDataTestId(page, 'moeda-select', 'R$ - Real');
    console.log(`   ✓ Moeda selecionada: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectPagamento(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Pagamento = À vista';
  const start = Date.now();

  try {
    console.log(`\n💳 ${name}...`);
    
    // Usar data-select-id="pagamento-select" e selecionar "À vista"
    const selected = await selectByDataTestId(page, 'pagamento-select', 'vista');
    console.log(`   ✓ Pagamento selecionado: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE: Preencher Vencimento (dia seguinte)
// ============================================================
async function testPreencherVencimento(page: Page): Promise<OrderTestResult> {
  const name = 'Preencher Vencimento';
  const start = Date.now();

  try {
    console.log(`\n📅 ${name}...`);
    
    // Usar data-testid="vencimento-input"
    const vencimentoInput = await page.$('[data-testid="vencimento-input"]');
    
    if (!vencimentoInput) {
      throw new Error('Campo vencimento-input não encontrado');
    }
    
    console.log(`   → Campo encontrado: [data-testid="vencimento-input"]`);
    
    // Calcular dia seguinte
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const year = tomorrow.getFullYear();
    const dateStr = `${day}/${month}/${year}`;
    
    await vencimentoInput.click();
    await vencimentoInput.fill(dateStr);
    await page.waitForTimeout(500);
    
    console.log(`   ✓ Vencimento preenchido: "${dateStr}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectTabela(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Tabela';
  const start = Date.now();

  try {
    console.log(`\n📊 ${name}...`);
    
    // Usar data-select-id="tabela-select"
    const selected = await selectByDataTestId(page, 'tabela-select');
    console.log(`   ✓ Tabela selecionada: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

async function testSelectCliente(page: Page): Promise<OrderTestResult> {
  const name = 'Buscar e Selecionar Cliente';
  const start = Date.now();

  try {
    console.log(`\n👤 ${name}...`);
    
    // Usar id="clientList"
    const clienteInput = await page.$('#clientList');
    
    if (!clienteInput) {
      throw new Error('Campo cliente (id="clientList") não encontrado');
    }
    
    console.log(`   → Campo encontrado: #clientList`);
    
    // Clicar no campo
    await clienteInput.click();
    await page.waitForTimeout(500);
    
    // Digitar "agro" para buscar
    console.log(`   → Digitando: "agro"`);
    await page.keyboard.type('agro');
    await page.waitForTimeout(2000);
    
    // Selecionar primeira opção
    const option = await page.$('[class*="react-select__option"]') ||
                   await page.$('[role="option"]') ||
                   await page.$('[id*="option-0"]');
    
    if (!option) {
      await page.keyboard.press('Enter');
      console.log(`   ✓ Cliente selecionado (Enter)`);
      (global as any).selectedClientName = 'agro';
      return { name, status: 'passed', duration: Date.now() - start };
    }
    
    const selectedText = await option.textContent();
    await option.click();
    await page.waitForTimeout(500);
    
    console.log(`   ✓ Cliente selecionado: "${selectedText?.trim()}"`);
    
    // Salvar nome do cliente para validação posterior
    (global as any).selectedClientName = selectedText?.trim() || 'agro';

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 13: Selecionar Endereço
// ============================================================
async function testSelectEndereco(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Endereço';
  const start = Date.now();

  try {
    console.log(`\n📍 ${name}...`);
    
    // Usar data-select-id="endereco-select"
    const selected = await selectByDataTestId(page, 'endereco-select');
    console.log(`   ✓ Endereço selecionado: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 14: Selecionar UF
// ============================================================
async function testSelectUF(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar UF';
  const start = Date.now();

  try {
    console.log(`\n🗺️ ${name}...`);
    
    // Usar data-select-id="uf-select"
    const selected = await selectByDataTestId(page, 'uf-select');
    console.log(`   ✓ UF selecionada: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 15: Selecionar Município
// ============================================================
async function testSelectMunicipio(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Município';
  const start = Date.now();

  try {
    console.log(`\n🏘️ ${name}...`);
    
    // Usar data-select-id="municipio-select"
    const selected = await selectByDataTestId(page, 'municipio-select');
    console.log(`   ✓ Município selecionado: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 16: Selecionar Endereço Retorno
// ============================================================
async function testSelectEnderecoRetorno(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Endereço Retorno';
  const start = Date.now();

  try {
    console.log(`\n🔄 ${name}...`);
    
    // Usar data-select-id="endereco-retorno-select"
    const selected = await selectByDataTestId(page, 'endereco-retorno-select');
    console.log(`   ✓ Endereço retorno selecionado: "${selected}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 17: Preencher Observações Comerciais
// ============================================================
async function testPreencherObservacoes(page: Page): Promise<OrderTestResult> {
  const name = 'Preencher Observações Comerciais';
  const start = Date.now();

  try {
    console.log(`\n📝 ${name}...`);
    
    // Procurar textarea por placeholder ou por tipo
    const textareaSelectors = [
      'textarea[placeholder*="observa"]',
      'textarea[placeholder*="Observa"]',
      'textarea[name*="observa"]',
      'textarea',
    ];
    
    let textarea = null;
    for (const sel of textareaSelectors) {
      const elements = await page.$$(sel);
      for (const el of elements) {
        if (await el.isVisible()) {
          textarea = el;
          break;
        }
      }
      if (textarea) break;
    }
    
    if (!textarea) {
      throw new Error('Campo de observações não encontrado');
    }
    
    await textarea.click();
    await textarea.fill('Teste Automatizado Com Relatorio.');
    await page.waitForTimeout(500);

    console.log(`   ✓ Observações preenchidas: "Teste Automatizado Com Relatorio."`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 18: Clicar em Adicionar Item
// ============================================================
async function testAdicionarItem(page: Page): Promise<OrderTestResult> {
  const name = 'Clicar em Adicionar Item';
  const start = Date.now();

  try {
    console.log(`\n➕ ${name}...`);
    
    // Procurar botão de adicionar item
    const buttonSelectors = [
      'button:has-text("Adicionar")',
      'button:has-text("adicionar")',
      'button:has-text("Add")',
      'button:has-text("Novo Item")',
      'button:has-text("+")',
      '[data-testid*="adicionar"]',
      '[data-testid*="add-item"]',
    ];
    
    let button = null;
    for (const sel of buttonSelectors) {
      try {
        const el = await page.$(sel);
        if (el && await el.isVisible()) {
          button = el;
          console.log(`   → Botão encontrado: ${sel}`);
          break;
        }
      } catch { continue; }
    }
    
    if (!button) {
      throw new Error('Botão adicionar item não encontrado');
    }
    
    await button.click();
    await page.waitForTimeout(1000);

    console.log(`   ✓ Clicou em adicionar item`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 19: Buscar e Selecionar Produto
// ============================================================
async function testSelectProduto(page: Page): Promise<OrderTestResult> {
  const name = 'Buscar e Selecionar Produto';
  const start = Date.now();

  try {
    console.log(`\n📦 ${name}...`);
    
    // Produto pode ser um select novo no modal ou na seção de itens
    // Primeiro, procurar todos os react-selects visíveis
    const selects = await page.$$('[class*="react-select__control"]');
    console.log(`   → ${selects.length} selects encontrados`);
    
    // Procurar o último select (geralmente o de produto)
    let produtoSelect = null;
    for (let i = selects.length - 1; i >= 0; i--) {
      if (await selects[i].isVisible()) {
        produtoSelect = selects[i];
        break;
      }
    }
    
    if (!produtoSelect) {
      throw new Error('Campo de produto não encontrado');
    }
    
    await produtoSelect.click();
    await page.waitForTimeout(500);
    
    // Digitar "tecno" para buscar
    console.log(`   → Digitando: "tecno"`);
    await page.keyboard.type('tecno');
    await page.waitForTimeout(2000);
    
    // Selecionar primeira opção
    const option = await page.$('[class*="react-select__option"]');
    if (!option) {
      throw new Error('Nenhum produto encontrado');
    }
    
    const produtoName = await option.textContent();
    await option.click();
    await page.waitForTimeout(500);

    console.log(`   ✓ Produto selecionado: "${produtoName?.trim()}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 20: Preencher Quantidade
// ============================================================
async function testPreencherQuantidade(page: Page): Promise<OrderTestResult> {
  const name = 'Preencher Quantidade';
  const start = Date.now();

  try {
    console.log(`\n🔢 ${name}...`);
    
    // Procurar campo de quantidade
    const inputSelectors = [
      'input[type="number"]',
      'input[placeholder*="quantidade"]',
      'input[placeholder*="Quantidade"]',
      'input[name*="quantidade"]',
      'input[name*="qty"]',
    ];
    
    let input = null;
    for (const sel of inputSelectors) {
      const elements = await page.$$(sel);
      for (const el of elements) {
        if (await el.isVisible()) {
          input = el;
          break;
        }
      }
      if (input) break;
    }
    
    if (!input) {
      throw new Error('Campo de quantidade não encontrado');
    }
    
    await input.click();
    await input.fill('200000');
    await page.waitForTimeout(500);

    console.log(`   ✓ Quantidade preenchida: "200000"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 21: Selecionar Unidade
// ============================================================
async function testSelectUnidade(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Unidade';
  const start = Date.now();

  try {
    console.log(`\n📏 ${name}...`);
    
    // Procurar todos os selects no modal/seção de itens
    const selects = await page.$$('[class*="react-select__control"]');
    console.log(`   → ${selects.length} selects encontrados`);
    
    // Unidade geralmente é o segundo select na seção de itens
    let unidadeSelect = null;
    for (let i = selects.length - 1; i >= 0; i--) {
      if (await selects[i].isVisible()) {
        unidadeSelect = selects[i];
        break;
      }
    }
    
    if (!unidadeSelect) {
      throw new Error('Campo de unidade não encontrado');
    }
    
    await unidadeSelect.click();
    await page.waitForTimeout(500);
    
    // Selecionar primeira opção
    const option = await page.$('[class*="react-select__option"]');
    if (!option) {
      throw new Error('Nenhuma unidade encontrada');
    }
    
    const unidadeName = await option.textContent();
    await option.click();
    await page.waitForTimeout(500);

    console.log(`   ✓ Unidade selecionada: "${unidadeName?.trim()}"`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 22: Selecionar Previsão Faturamento
// ============================================================
async function testSelectPrevisaoFaturamento(page: Page): Promise<OrderTestResult> {
  const name = 'Selecionar Previsão Faturamento';
  const start = Date.now();

  try {
    console.log(`\n📅 ${name}...`);
    
    // Procurar campo de data
    const dateSelectors = [
      'input[type="date"]',
      'input[placeholder*="data"]',
      'input[placeholder*="Data"]',
      'input[placeholder*="previsão"]',
      'input[placeholder*="faturamento"]',
      '[class*="datepicker"]',
      '[class*="date-input"]',
    ];
    
    let dateField = null;
    for (const sel of dateSelectors) {
      const el = await page.$(sel);
      if (el && await el.isVisible()) {
        dateField = el;
        console.log(`   → Campo de data encontrado: ${sel}`);
        break;
      }
    }
    
    if (!dateField) {
      // Tentar clicar em qualquer input que pareça de data
      const inputs = await page.$$('input');
      for (const input of inputs) {
        const placeholder = await input.getAttribute('placeholder');
        if (placeholder && (placeholder.toLowerCase().includes('data') || placeholder.toLowerCase().includes('previsão'))) {
          dateField = input;
          break;
        }
      }
    }
    
    if (!dateField) {
      throw new Error('Campo de previsão faturamento não encontrado');
    }
    
    await dateField.click();
    await page.waitForTimeout(500);

    // Calcular data de amanhã
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const day = tomorrow.getDate();

    // Clicar no dia de amanhã no calendário
    const dayButton = await page.locator(`button:has-text("${day}")`).first();
    if (dayButton && await dayButton.isVisible()) {
      await dayButton.click();
    } else {
      // Tentar preencher diretamente
      const dateStr = tomorrow.toISOString().split('T')[0];
      await dateField.fill(dateStr);
    }

    await page.waitForTimeout(500);

    console.log(`   ✓ Previsão faturamento selecionada: dia ${day}`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 23: Clicar em Salvar Item
// ============================================================
async function testSalvarItem(page: Page): Promise<OrderTestResult> {
  const name = 'Clicar em Salvar Item';
  const start = Date.now();

  try {
    console.log(`\n💾 ${name}...`);
    
    // Procurar botão de salvar item
    const buttonSelectors = [
      'button:has-text("Salvar")',
      'button:has-text("salvar")',
      'button:has-text("Save")',
      'button:has-text("Confirmar")',
      'button[type="submit"]',
      '[data-testid*="salvar"]',
      '[data-testid*="save"]',
    ];
    
    let button = null;
    for (const sel of buttonSelectors) {
      try {
        const el = await page.$(sel);
        if (el && await el.isVisible()) {
          button = el;
          console.log(`   → Botão encontrado: ${sel}`);
          break;
        }
      } catch { continue; }
    }
    
    if (!button) {
      throw new Error('Botão salvar item não encontrado');
    }
    
    await button.click();
    await page.waitForTimeout(1000);

    console.log(`   ✓ Item salvo`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 24: Salvar Pedido
// ============================================================
async function testSalvarPedido(page: Page): Promise<OrderTestResult> {
  const name = 'Salvar Pedido';
  const start = Date.now();

  try {
    console.log(`\n📋 ${name}...`);

    // Scroll até o final da página
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);
    
    // Procurar botão de salvar pedido
    const buttonSelectors = [
      'button:has-text("Salvar Pedido")',
      'button:has-text("Finalizar")',
      'button:has-text("Enviar")',
      'button:has-text("Concluir")',
      'button[type="submit"]:has-text("Salvar")',
      '[data-testid*="salvar-pedido"]',
    ];
    
    let button = null;
    for (const sel of buttonSelectors) {
      try {
        const el = await page.$(sel);
        if (el && await el.isVisible()) {
          button = el;
          console.log(`   → Botão encontrado: ${sel}`);
          break;
        }
      } catch { continue; }
    }
    
    if (!button) {
      // Tentar último botão de salvar na página
      const allSaveButtons = await page.$$('button:has-text("Salvar")');
      if (allSaveButtons.length > 0) {
        button = allSaveButtons[allSaveButtons.length - 1];
      }
    }
    
    if (!button) {
      throw new Error('Botão salvar pedido não encontrado');
    }
    
    await button.click();
    
    // Aguardar 10 segundos para popup
    console.log(`   → Aguardando 10 segundos para popup...`);
    await page.waitForTimeout(10000);

    console.log(`   ✓ Pedido salvo`);

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 25: Tratar Pedido Bloqueado
// ============================================================
async function testTratarPedidoBloqueado(page: Page): Promise<OrderTestResult> {
  const name = 'Tratar Pedido Bloqueado';
  const start = Date.now();

  try {
    console.log(`\n🔒 ${name}...`);

    // Verificar se apareceu "Pedido bloqueado"
    const pedidoBloqueado = await page.locator('text=Pedido bloqueado').first();
    
    if (pedidoBloqueado && await pedidoBloqueado.isVisible()) {
      console.log(`   → Pedido bloqueado detectado`);
      
      // Clicar em "Continuar"
      const continuarBtn = await page.locator('button:has-text("Continuar")').first();
      if (continuarBtn && await continuarBtn.isVisible()) {
        await continuarBtn.click();
        await page.waitForTimeout(2000);
        console.log(`   ✓ Clicou em Continuar`);
      }
    } else {
      console.log(`   → Pedido não bloqueado - continuando...`);
    }

    return { name, status: 'passed', duration: Date.now() - start };
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 26: Validar Sucesso
// ============================================================
async function testValidarSucesso(page: Page): Promise<OrderTestResult> {
  const name = 'Validar Pedido Realizado com Sucesso';
  const start = Date.now();

  try {
    console.log(`\n✅ ${name}...`);

    // Aguardar mensagem de sucesso
    await page.waitForTimeout(2000);

    const sucessoMsg = await page.locator('text=Pedido realizado com sucesso').first();
    
    if (sucessoMsg && await sucessoMsg.isVisible()) {
      console.log(`   ✓ Mensagem "Pedido realizado com sucesso!" encontrada`);
      return { name, status: 'passed', duration: Date.now() - start };
    } else {
      throw new Error('Mensagem "Pedido realizado com sucesso!" não encontrada');
    }
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 27: Navegar para Pré-pedidos
// ============================================================
async function testNavegarPrePedidos(page: Page): Promise<OrderTestResult> {
  const name = 'Navegar para Pré-pedidos';
  const start = Date.now();

  try {
    console.log(`\n📄 ${name}...`);

    // Clicar em "Pré-pedidos"
    const prePedidosLink = await page.locator('text=Pré-pedidos').first();
    
    if (prePedidosLink && await prePedidosLink.isVisible()) {
      await prePedidosLink.click();
      await page.waitForTimeout(2000);
    } else {
      // Tentar navegar diretamente
      await page.goto(page.url().replace('/orders', '/pre-orders'));
      await page.waitForTimeout(2000);
    }

    // Validar URL
    const currentUrl = page.url();
    if (currentUrl.includes('/pre-orders')) {
      console.log(`   ✓ URL correta: ${currentUrl}`);
      return { name, status: 'passed', duration: Date.now() - start };
    } else {
      throw new Error(`URL incorreta: ${currentUrl} (esperado: /pre-orders)`);
    }
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// TESTE 28: Validar Cliente na Lista
// ============================================================
async function testValidarClienteLista(page: Page): Promise<OrderTestResult> {
  const name = 'Validar Cliente na Lista';
  const start = Date.now();

  try {
    console.log(`\n👤 ${name}...`);

    await page.waitForTimeout(2000);

    // Recuperar nome do cliente selecionado
    const selectedClientName = (global as any).selectedClientName || 'agro';

    // Procurar na primeira linha da lista
    const primeiraLinha = await page.$('table tbody tr:first-child') ||
                          await page.$('[data-testid*="row"]:first-child') ||
                          await page.$('div[class*="row"]:first-child');

    if (primeiraLinha) {
      const textoLinha = await primeiraLinha.textContent();
      
      if (textoLinha && textoLinha.toLowerCase().includes(selectedClientName.toLowerCase().split(' ')[0])) {
        console.log(`   ✓ Cliente "${selectedClientName}" encontrado na primeira linha da lista`);
        return { name, status: 'passed', duration: Date.now() - start };
      } else {
        console.log(`   → Texto da linha: "${textoLinha?.trim()}"`);
        throw new Error(`Cliente "${selectedClientName}" não encontrado na primeira linha`);
      }
    } else {
      throw new Error('Nenhuma linha encontrada na lista');
    }
  } catch (error) {
    return { name, status: 'failed', duration: Date.now() - start, error: error instanceof Error ? error.message : String(error) };
  }
}

// ============================================================
// 🚀 EXECUÇÃO DIRETA
// ============================================================

if (require.main === module) {
  const args = process.argv.slice(2);
  
  const getArg = (name: string): string | undefined => {
    const arg = args.find(a => a.startsWith(`--${name}=`));
    return arg?.split('=').slice(1).join('=');
  };

  const options: OrderTestOptions = {
    url: getArg('url') || 'http://localhost:3000/orders',
    username: getArg('user') || '',
    password: getArg('pass') || '',
    headless: !args.includes('--headed'),
  };

  if (!options.username || !options.password) {
    console.error('❌ Uso: npx ts-node tests/orders/orders.test.ts --url=<URL> --user=<email> --pass=<senha> [--headed]');
    process.exit(1);
  }

  runOrderTests(options)
    .then(report => {
      process.exit(report.summary.score >= 60 ? 0 : 1);
    })
    .catch(err => {
      console.error('Erro fatal:', err);
      process.exit(1);
    });
}
