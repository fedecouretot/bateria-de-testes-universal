/**
 * 🔐 AUTH TESTS - Validação de Login/Logout
 * 
 * Sequência de testes:
 * 1. Usuário inválido + Senha inválida → Deve FALHAR
 * 2. Usuário inválido + Senha válida   → Deve FALHAR  
 * 3. Usuário válido + Senha inválida   → Deve FALHAR
 * 4. Usuário válido + Senha válida     → Deve PASSAR
 * 5. Persistência de sessão            → Deve PASSAR
 * 6. Logout                            → Deve PASSAR
 * 
 * Executar: npm run test:auth -- --url=https://site.com --user=x --pass=y
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

export interface AuthTestResult {
  name: string;
  passed: boolean;
  message: string;
  duration: number;
  details?: Record<string, unknown>;
}

export interface AuthReport {
  url: string;
  timestamp: string;
  totalDuration: number;
  authenticated: boolean;
  results: AuthTestResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    score: number;
  };
}

export interface AuthTestOptions {
  url: string;
  username: string;
  password: string;
  headless?: boolean;
  skipTheme?: boolean;
  directLogout?: boolean;
}

// Seletores comuns para campos de login
const SELECTORS = {
  email: [
    'input[type="email"]',
    'input[name="email"]',
    'input[id="email"]',
    'input[id*="email"]',
    'input[name="username"]',
    'input[id="username"]',
    'input[id*="username"]',
    'input[name="user"]',
    'input[placeholder*="email" i]',
    'input[placeholder*="usuário" i]',
    'input[placeholder*="usuario" i]',
    'input[placeholder*="user" i]',
    '#email',
    '#username',
    '[data-testid="email"]',
    '[data-testid="username"]',
    '[formcontrolname="email"]',
    '[formcontrolname="username"]',
    'input[type="text"]:first-of-type',
  ],
  password: [
    'input[type="password"]',
    'input[name="password"]',
    'input[id="password"]',
    'input[id*="password"]',
    'input[name="senha"]',
    'input[placeholder*="senha" i]',
    'input[placeholder*="password" i]',
    '#password',
    '#senha',
    '[data-testid="password"]',
    '[formcontrolname="password"]',
  ],
  submit: [
    'button[type="submit"]',
    'input[type="submit"]',
    'button:has-text("Login")',
    'button:has-text("Entrar")',
    'button:has-text("Iniciar")',
    'button:has-text("Sign in")',
    'button:has-text("Acessar")',
    'button:has-text("Acceder")',
    '[data-testid="login-button"]',
    '[data-testid="submit"]',
    'form button',
    '.login-btn',
    '.btn-login',
    'button.mat-raised-button',
    'button.mat-button',
    'button.btn-primary',
  ],
  logout: [
    // Sistema CRM - botão com Tailwind
    'button.text-white:has(svg)',
    'button[class*="text-white"]:has(svg)',
    'button.inline-flex:has(svg)',
    'button[class*="inline-flex"][class*="text-white"]',
    // Ícone de logout (seta saindo de porta/caixa)
    'button[aria-label*="logout" i]',
    'button[aria-label*="sair" i]',
    'button[title*="logout" i]',
    'button[title*="sair" i]',
    'a[aria-label*="logout" i]',
    'a[aria-label*="sair" i]',
    '[data-testid*="logout"]',
    '[data-testid*="signout"]',
    'svg[data-testid*="logout"]',
    // Ícone dentro de botão
    'button svg[class*="logout"]',
    'button svg[class*="exit"]',
    'button svg[class*="sign-out"]',
    // Classes comuns para ícone de logout
    '.logout-icon',
    '.logout-button',
    '[class*="logout"]',
    '[class*="signout"]',
    '[class*="sign-out"]',
    // Texto "Sair" - Sistema Web
    'button:has-text("Sair")',
    'a:has-text("Sair")',
    'span:has-text("Sair")',
    'li:has-text("Sair")',
    '[role="menuitem"]:has-text("Sair")',
    // Outros textos comuns
    'button:has-text("Logout")',
    'button:has-text("Cerrar sesión")',
    'button:has-text("Sign out")',
    'a:has-text("Logout")',
    'a:has-text("Sign out")',
    '[data-testid="logout"]',
    '[data-testid="logout-button"]',
    '#logout',
    '.logout-btn',
    '.btn-logout',
  ],
  errorMessage: [
    // Mensagem específica do sistema
    'text="Usuário ou senha inválidos"',
    ':has-text("Usuário ou senha inválidos")',
    // Seletores genéricos
    '.error',
    '.error-message',
    '.alert-error',
    '.alert-danger',
    '[role="alert"]',
    '.toast-error',
    '.notification-error',
    '.invalid-feedback',
    '.form-error',
    '[data-testid="error"]',
    '.text-danger',
    '.text-red-500',
    '.text-red-600',
    '.MuiAlert-root',
    '.Toastify__toast--error',
    // Texto vermelho genérico
    '[style*="color: red"]',
    '[style*="color:#f"]',
    '[style*="color: #f"]',
  ],
  successIndicators: [
    // React - elementos que aparecem após login
    '[data-testid="dashboard"]',
    '[data-testid="home"]',
    '.dashboard',
    '.home',
    '.welcome',
    'nav',
    '.navbar',
    '.sidebar',
    '.user-menu',
    '.user-avatar',
    '.profile',
    '.MuiDrawer-root',
    '.MuiAppBar-root',
    // Avatar/Menu de usuário (indica que está logado)
    '[aria-label*="conta"]',
    '[aria-label*="usuário"]',
    '[aria-label*="perfil"]',
    '[aria-label*="menu"]',
    '.avatar',
    'img[alt*="avatar" i]',
    'img[alt*="user" i]',
    'img[alt*="profile" i]',
  ],
  userMenu: [
    // Sistema Web - Card do usuário com nome/email
    ':has-text("Admin")',
    ':has-text("admin@")',
    'div:has-text("Admin"):has-text("@")',
    '[class*="user"]',
    '[class*="profile"]',
    '[class*="account"]',
    // Menus de usuário/avatar genéricos
    '.user-menu',
    '.user-avatar', 
    '.profile-menu',
    '[data-testid="user-menu"]',
    '.avatar',
    '[aria-label*="conta"]',
    '[aria-label*="usuário"]',
    '[aria-label*="perfil"]',
    '[aria-label*="menu"]',
    'button[aria-haspopup="menu"]',
    'button[aria-haspopup="true"]',
    '.MuiIconButton-root',
    '.MuiAvatar-root',
    'img[alt*="avatar" i]',
    // Ícone de usuário
    'svg[data-testid*="user"]',
    'svg[data-testid*="account"]',
    '[class*="avatar"]',
    '[class*="user-icon"]',
    '[class*="account-icon"]',
  ],
  themeToggle: [
    // Sistema Web - Modo claro/escuro
    ':has-text("Modo claro")',
    ':has-text("Modo escuro")',
    ':has-text("Dark mode")',
    ':has-text("Light mode")',
    'button:has-text("Modo")',
    '[aria-label*="tema"]',
    '[aria-label*="theme"]',
    '[data-testid*="theme"]',
    '[class*="theme-toggle"]',
    '[class*="dark-mode"]',
    '[class*="light-mode"]',
  ],
};

// Credenciais inválidas para testes
const INVALID = {
  email: 'usuario_invalido_teste_12345@fake-email-nao-existe.xyz',
  password: 'SenhaCompletamenteInvalida!@#123QWE',
};

class AuthTestRunner {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private results: AuthTestResult[] = [];
  private options: AuthTestOptions;
  private authenticated = false;
  private fields: { email: string; password: string; submit: string } | null = null;

  constructor(options: AuthTestOptions) {
    this.options = options;
  }

  async initialize(): Promise<void> {
    this.browser = await chromium.launch({ 
      headless: this.options.headless !== false,
      slowMo: 50,
      args: ['--start-maximized'], // Maximizar janela
    });
    this.context = await this.browser.newContext({
      viewport: null, // Usar tamanho da janela inteira
    });
    this.page = await this.context.newPage();
  }

  async cleanup(): Promise<void> {
    await this.browser?.close();
  }

  private addResult(result: AuthTestResult): void {
    this.results.push(result);
    const icon = result.passed ? '✅' : '❌';
    console.log(`   ${icon} ${result.name}: ${result.message}`);
  }

  // Encontrar elemento visível
  private async findElement(selectors: string[]): Promise<string | null> {
    for (const selector of selectors) {
      try {
        const element = await this.page!.$(selector);
        if (element) {
          const isVisible = await element.isVisible();
          if (isVisible) return selector;
        }
      } catch {
        continue;
      }
    }
    return null;
  }

  // Detectar campos de login
  async detectLoginFields(): Promise<boolean> {
    await this.page!.waitForTimeout(2000);
    
    const emailSelector = await this.findElement(SELECTORS.email);
    const passwordSelector = await this.findElement(SELECTORS.password);
    const submitSelector = await this.findElement(SELECTORS.submit);
    
    if (emailSelector && passwordSelector && submitSelector) {
      this.fields = {
        email: emailSelector,
        password: passwordSelector,
        submit: submitSelector,
      };
      return true;
    }
    return false;
  }

  // Tentar fazer login
  async attemptLogin(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    if (!this.fields) return { success: false, error: 'Campos não detectados' };
    
    try {
      // Ir para a página - usar domcontentloaded para evitar timeout em SPAs
      await this.page!.goto(this.options.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await this.page!.waitForTimeout(3000);
      
      // Guardar URL atual (depois de possível redirecionamento para login)
      const loginPageUrl = this.page!.url();
      
      // Limpar e preencher campos
      await this.page!.fill(this.fields.email, '');
      await this.page!.fill(this.fields.password, '');
      await this.page!.waitForTimeout(300);
      
      await this.page!.fill(this.fields.email, email);
      await this.page!.waitForTimeout(300);
      await this.page!.fill(this.fields.password, password);
      await this.page!.waitForTimeout(300);
      
      // Clicar no submit
      await this.page!.click(this.fields.submit);
      
      // Esperar resposta - dar mais tempo para redirecionamento
      await this.page!.waitForTimeout(6000);
      
      // Verificar se houve redirecionamento (URL mudou da página de login)
      const currentUrl = this.page!.url();
      const urlChanged = currentUrl !== loginPageUrl;
      
      // Verificar mensagem de erro específica
      const pageContent = await this.page!.content();
      if (pageContent.includes('Usuário ou senha inválidos') || 
          pageContent.includes('credenciais inválidas') ||
          pageContent.includes('Invalid credentials') ||
          pageContent.includes('senha incorreta') ||
          pageContent.includes('E-mail ou senha inválidos')) {
        return { success: false, error: 'Credenciais inválidas' };
      }
      
      // Verificar erro genérico
      const errorSelector = await this.findElement(SELECTORS.errorMessage);
      if (errorSelector) {
        const errorText = await this.page!.textContent(errorSelector);
        if (errorText && errorText.trim().length > 0) {
          return { success: false, error: errorText.trim() };
        }
      }
      
      // Se a URL mudou (saiu da página de login), considera sucesso
      if (urlChanged) {
        return { success: true };
      }
      
      // Verificar sucesso - procurar elementos que indicam que logou
      const successSelector = await this.findElement(SELECTORS.successIndicators);
      const userMenuSelector = await this.findElement(SELECTORS.userMenu);
      
      // Se ainda tem os campos de login visíveis, provavelmente falhou
      const stillHasLoginForm = await this.findElement(SELECTORS.email);
      
      if (!stillHasLoginForm && (successSelector || userMenuSelector)) {
        return { success: true };
      }
      
      // Se não tem mais form de login, considera sucesso
      if (!stillHasLoginForm) {
        return { success: true };
      }
      
      return { success: false, error: 'Ainda na página de login' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // ============================================
  // TESTES
  // ============================================

  // Test 1: Usuário INVÁLIDO + Senha INVÁLIDA
  async testInvalidUserInvalidPassword(): Promise<void> {
    const start = Date.now();
    const name = 'Inválido + Inválida';
    
    const result = await this.attemptLogin(INVALID.email, INVALID.password);
    
    // ESPERAMOS que FALHE
    this.addResult({
      name,
      passed: !result.success,
      message: !result.success 
        ? 'Login rejeitado corretamente' 
        : '⚠️ PROBLEMA: Sistema aceitou credenciais inválidas!',
      duration: Date.now() - start,
      details: { expected: 'Falhar', actual: result.success ? 'Passou' : 'Falhou', error: result.error },
    });
  }

  // Test 2: Usuário INVÁLIDO + Senha VÁLIDA
  async testInvalidUserValidPassword(): Promise<void> {
    const start = Date.now();
    const name = 'Inválido + Válida';
    
    const result = await this.attemptLogin(INVALID.email, this.options.password);
    
    // ESPERAMOS que FALHE
    this.addResult({
      name,
      passed: !result.success,
      message: !result.success 
        ? 'Login rejeitado corretamente' 
        : '⚠️ PROBLEMA: Sistema aceitou usuário inválido!',
      duration: Date.now() - start,
      details: { expected: 'Falhar', actual: result.success ? 'Passou' : 'Falhou', error: result.error },
    });
  }

  // Test 3: Usuário VÁLIDO + Senha INVÁLIDA
  async testValidUserInvalidPassword(): Promise<void> {
    const start = Date.now();
    const name = 'Válido + Inválida';
    
    const result = await this.attemptLogin(this.options.username, INVALID.password);
    
    // ESPERAMOS que FALHE
    this.addResult({
      name,
      passed: !result.success,
      message: !result.success 
        ? 'Login rejeitado corretamente' 
        : '⚠️ PROBLEMA: Sistema aceitou senha inválida!',
      duration: Date.now() - start,
      details: { expected: 'Falhar', actual: result.success ? 'Passou' : 'Falhou', error: result.error },
    });
  }

  // Test 4: Usuário VÁLIDO + Senha VÁLIDA
  async testValidUserValidPassword(): Promise<void> {
    const start = Date.now();
    const name = 'Válido + Válida';
    
    const result = await this.attemptLogin(this.options.username, this.options.password);
    
    this.authenticated = result.success;
    
    // ESPERAMOS que PASSE
    this.addResult({
      name,
      passed: result.success,
      message: result.success 
        ? 'Login realizado com sucesso!' 
        : `Login falhou: ${result.error}`,
      duration: Date.now() - start,
      details: { expected: 'Passar', actual: result.success ? 'Passou' : 'Falhou', error: result.error },
    });
  }

  // Test 5: Persistência de Sessão
  async testSessionPersistence(): Promise<void> {
    const start = Date.now();
    const name = 'Persistência de Sessão';
    
    if (!this.authenticated) {
      this.addResult({
        name,
        passed: false,
        message: '⏭️ Saltado - Não autenticado',
        duration: 0,
      });
      return;
    }
    
    try {
      // Guardar URL antes do refresh
      const urlBeforeRefresh = this.page!.url();
      
      await this.page!.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
      await this.page!.waitForTimeout(4000); // Esperar SPA recarregar
      
      // Verificar URL após refresh
      const urlAfterRefresh = this.page!.url();
      
      // Se a URL mudou para uma que contém "login", perdeu a sessão
      const redirectedToLogin = urlAfterRefresh.includes('login') && !urlBeforeRefresh.includes('login');
      
      // Se continua na mesma URL (ou similar), sessão mantida
      const stillAuthenticated = !redirectedToLogin;
      
      this.addResult({
        name,
        passed: stillAuthenticated,
        message: stillAuthenticated 
          ? 'Sessão mantida após refresh' 
          : 'Sessão perdida após refresh (voltou ao login)',
        duration: Date.now() - start,
      });
    } catch (error) {
      this.addResult({
        name,
        passed: false,
        message: `Erro: ${error}`,
        duration: Date.now() - start,
      });
    }
  }

  // Abrir menu do usuário (clicar no card do usuário)
  private async openUserMenu(): Promise<boolean> {
    // Aguardar mais tempo em headless
    await this.page!.waitForTimeout(2000);
    
    // Extrair informações do usuário para buscar
    const userEmail = this.options.username; // ex: admin@admin.com
    const userName = userEmail.split('@')[0]; // ex: admin
    const userInitials = userName.substring(0, 2).toUpperCase(); // ex: AD
    
    // Sistema: Tentar várias formas de encontrar o card do usuário
    const attempts = [
      // Tentar pelo email completo
      async () => {
        const emailText = this.page!.getByText(userEmail);
        if (await emailText.isVisible({ timeout: 1500 })) {
          await emailText.click();
          return true;
        }
        return false;
      },
      // Tentar pelas iniciais do usuário (ex: AD)
      async () => {
        const initialsText = this.page!.getByText(userInitials, { exact: true });
        if (await initialsText.isVisible({ timeout: 1500 })) {
          await initialsText.click();
          return true;
        }
        return false;
      },
      // Tentar pelo nome do usuário (parte antes do @)
      async () => {
        const nameText = this.page!.getByText(userName, { exact: false });
        if (await nameText.isVisible({ timeout: 1500 })) {
          await nameText.click();
          return true;
        }
        return false;
      },
      // Tentar por elemento que contém o email
      async () => {
        const btn = this.page!.locator(`button:has-text("${userEmail}"), div:has-text("${userEmail}")`).first();
        if (await btn.isVisible({ timeout: 1500 })) {
          await btn.click();
          return true;
        }
        return false;
      },
      // Tentar qualquer elemento que tenha a ver com usuário/perfil
      async () => {
        const selectors = [
          '[class*="user"]',
          '[class*="profile"]',
          '[class*="account"]',
          '[class*="avatar"]',
          '[class*="sidebar"] [class*="user"]',
          '[class*="sidebar"] button',
        ];
        for (const sel of selectors) {
          try {
            const el = this.page!.locator(sel).first();
            if (await el.isVisible({ timeout: 500 })) {
              await el.click();
              await this.page!.waitForTimeout(500);
              // Verificar se o menu abriu (procurar por "Sair")
              const sair = this.page!.getByText('Sair');
              if (await sair.isVisible({ timeout: 1000 })) {
                return true;
              }
            }
          } catch {
            continue;
          }
        }
        return false;
      },
    ];

    for (const attempt of attempts) {
      try {
        if (await attempt()) {
          await this.page!.waitForTimeout(800);
          return true;
        }
      } catch {
        continue;
      }
    }

    return false;
  }

  // Test 7: Tema Claro/Escuro
  async testThemeToggle(): Promise<void> {
    const start = Date.now();
    const name = 'Modo Claro/Escuro';
    
    // Se skipTheme está ativado, pular o teste
    if (this.options.skipTheme) {
      this.addResult({
        name,
        passed: true,
        message: '⏭️ Teste desabilitado (--no-theme)',
        duration: 0,
      });
      return;
    }
    
    if (!this.authenticated) {
      this.addResult({
        name,
        passed: false,
        message: '⏭️ Saltado - Não autenticado',
        duration: 0,
      });
      return;
    }
    
    try {
      // Abrir menu do usuário
      const menuOpened = await this.openUserMenu();
      if (!menuOpened) {
        this.addResult({
          name,
          passed: false,
          message: 'Menu do usuário não encontrado',
          duration: Date.now() - start,
        });
        return;
      }
      
      // Verificar tema inicial
      const html = this.page!.locator('html');
      const body = this.page!.locator('body');
      const initialClass = await html.getAttribute('class') || await body.getAttribute('class') || '';
      const initialStyle = await body.evaluate(el => getComputedStyle(el).backgroundColor);
      
      // Clicar em "Modo claro" ou "Modo escuro"
      let themeClicked = false;
      let themeText = '';
      
      try {
        const modoClaro = this.page!.getByText('Modo claro');
        if (await modoClaro.isVisible({ timeout: 2000 })) {
          await modoClaro.click();
          themeClicked = true;
          themeText = 'Modo claro';
        }
      } catch {
        // Tenta modo escuro
      }
      
      if (!themeClicked) {
        try {
          const modoEscuro = this.page!.getByText('Modo escuro');
          if (await modoEscuro.isVisible({ timeout: 2000 })) {
            await modoEscuro.click();
            themeClicked = true;
            themeText = 'Modo escuro';
          }
        } catch {
          // Não encontrou
        }
      }
      
      if (!themeClicked) {
        this.addResult({
          name,
          passed: false,
          message: 'Botão de tema não encontrado',
          duration: Date.now() - start,
        });
        return;
      }
      
      await this.page!.waitForTimeout(1500);
      
      // Verificar se o tema mudou
      const newClass = await html.getAttribute('class') || await body.getAttribute('class') || '';
      const newStyle = await body.evaluate(el => getComputedStyle(el).backgroundColor);
      
      const themeChanged = newClass !== initialClass || newStyle !== initialStyle;
      
      // Voltar ao tema original
      await this.openUserMenu();
      await this.page!.waitForTimeout(500);
      
      try {
        const toggleBack = this.page!.getByText(themeText === 'Modo claro' ? 'Modo escuro' : 'Modo claro');
        if (await toggleBack.isVisible({ timeout: 2000 })) {
          await toggleBack.click();
          await this.page!.waitForTimeout(500);
        }
      } catch {
        // Não conseguiu voltar, mas ok
      }
      
      this.addResult({
        name,
        passed: themeChanged,
        message: themeChanged 
          ? `Tema alternado com sucesso (${themeText})` 
          : 'Tema não mudou após clique',
        duration: Date.now() - start,
      });
    } catch (error) {
      this.addResult({
        name,
        passed: false,
        message: `Erro: ${error}`,
        duration: Date.now() - start,
      });
    }
  }

  // Test 8: Logout
  async testLogout(): Promise<void> {
    const start = Date.now();
    const name = 'Logout';
    
    if (!this.authenticated) {
      this.addResult({
        name,
        passed: false,
        message: '⏭️ Saltado - Não autenticado',
        duration: 0,
      });
      return;
    }
    
    try {
      let logoutClicked = false;
      
      // Se directLogout está ativado, busca diretamente pelo ícone/botão de logout
      if (this.options.directLogout) {
        // Tenta clicar direto no ícone de logout
        const logoutSelectors = [
          ...SELECTORS.logout,
          'button[aria-label*="logout" i]',
          'button[aria-label*="sair" i]',
          'a[aria-label*="logout" i]',
          'a[aria-label*="sair" i]',
          '[data-testid*="logout"]',
          '[data-testid*="signout"]',
          'svg[data-testid*="logout"]',
          '.logout-icon',
          '.logout-button',
          '[class*="logout"]',
          '[title*="Sair" i]',
          '[title*="Logout" i]',
        ];
        
        for (const selector of logoutSelectors) {
          try {
            const element = this.page!.locator(selector).first();
            if (await element.isVisible({ timeout: 1000 })) {
              await element.click();
              logoutClicked = true;
              break;
            }
          } catch {
            continue;
          }
        }
        
        // Tenta também por texto
        if (!logoutClicked) {
          const logoutTexts = ['Sair', 'Logout', 'Sign out', 'Deslogar'];
          for (const text of logoutTexts) {
            try {
              const btn = this.page!.getByRole('button', { name: text });
              if (await btn.isVisible({ timeout: 1000 })) {
                await btn.click();
                logoutClicked = true;
                break;
              }
            } catch {
              continue;
            }
          }
        }
      } else {
        // Comportamento padrão: Abrir menu do usuário primeiro
        const menuOpened = await this.openUserMenu();
        if (!menuOpened) {
          this.addResult({
            name,
            passed: false,
            message: 'Menu do usuário não encontrado',
            duration: Date.now() - start,
          });
          return;
        }
        
        // Clicar em "Sair"
        try {
          const sairButton = this.page!.getByText('Sair', { exact: true });
          if (await sairButton.isVisible({ timeout: 3000 })) {
            await sairButton.click();
            logoutClicked = true;
          }
        } catch {
          // Não encontrou pelo texto
        }
        
        // Se não encontrou, tenta pelos seletores
        if (!logoutClicked) {
          const logoutSelector = await this.findElement(SELECTORS.logout);
          if (logoutSelector) {
            await this.page!.click(logoutSelector);
            logoutClicked = true;
          }
        }
      }
      
      if (!logoutClicked) {
        this.addResult({
          name,
          passed: false,
          message: 'Botão de logout não encontrado',
          duration: Date.now() - start,
        });
        return;
      }
      
      await this.page!.waitForTimeout(3000);
      
      // Verificar se deslogou - deve voltar ao form de login
      const loginFieldVisible = await this.findElement(SELECTORS.email);
      const passwordFieldVisible = await this.findElement(SELECTORS.password);
      
      const loggedOut = Boolean(loginFieldVisible || passwordFieldVisible);
      
      this.addResult({
        name,
        passed: loggedOut,
        message: loggedOut 
          ? 'Logout realizado com sucesso' 
          : 'Logout falhou - não voltou ao login',
        duration: Date.now() - start,
      });
    } catch (error) {
      this.addResult({
        name,
        passed: false,
        message: `Erro: ${error}`,
        duration: Date.now() - start,
      });
    }
  }

  // ============================================
  // EXECUTAR TODOS OS TESTES
  // ============================================

  async run(): Promise<AuthReport> {
    const startTime = Date.now();
    
    console.log('\n🔐 AUTH TESTS');
    console.log('══════════════════════════════════════════════════');
    console.log(`📍 URL: ${this.options.url}`);
    console.log(`👤 User: ${this.options.username}`);
    console.log('');

    await this.initialize();

    try {
      // Navegar para a página - usar domcontentloaded para evitar timeout
      await this.page!.goto(this.options.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await this.page!.waitForTimeout(3000); // Esperar SPA carregar
      
      // Detectar campos
      console.log('🔍 Detectando formulário de login...');
      const detected = await this.detectLoginFields();
      
      if (!detected) {
        this.addResult({
          name: 'Detecção de Formulário',
          passed: false,
          message: 'Campos de login não encontrados',
          duration: Date.now() - startTime,
        });
      } else {
        console.log(`   ✅ Email: ${this.fields!.email}`);
        console.log(`   ✅ Password: ${this.fields!.password}`);
        console.log(`   ✅ Submit: ${this.fields!.submit}`);
        
        this.addResult({
          name: 'Detecção de Formulário',
          passed: true,
          message: `Detectado (${this.fields!.email}, ${this.fields!.password})`,
          duration: Date.now() - startTime,
        });

        console.log('\n📋 Executando sequência de testes...\n');
        
        // Sequência de testes
        await this.testInvalidUserInvalidPassword();
        await this.testInvalidUserValidPassword();
        await this.testValidUserInvalidPassword();
        await this.testValidUserValidPassword();
        await this.testSessionPersistence();
        await this.testThemeToggle();
        await this.testLogout();
      }
    } finally {
      await this.cleanup();
    }

    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;
    const score = Math.round((passed / total) * 100);

    console.log('\n══════════════════════════════════════════════════');
    console.log(`📊 Score: ${score}% (${passed}/${total})`);
    console.log(`🔐 Autenticado: ${this.authenticated ? 'Sim' : 'Não'}`);
    console.log(`⏱️  Duração: ${((Date.now() - startTime) / 1000).toFixed(2)}s`);

    return {
      url: this.options.url,
      timestamp: new Date().toISOString(),
      totalDuration: Date.now() - startTime,
      authenticated: this.authenticated,
      results: this.results,
      summary: {
        total,
        passed,
        failed: total - passed,
        score,
      },
    };
  }
}

// ============================================
// EXPORTS
// ============================================

export async function runAuthTests(options: AuthTestOptions): Promise<AuthReport> {
  const runner = new AuthTestRunner(options);
  return await runner.run();
}

// Execução direta
if (require.main === module) {
  const args = process.argv.slice(2);
  
  const getArg = (name: string): string | undefined => {
    const arg = args.find(a => a.startsWith(`--${name}=`));
    return arg?.split('=').slice(1).join('=');
  };
  
  const url = getArg('url') || args.find(a => a.startsWith('http'));
  const username = getArg('user') || getArg('username');
  const password = getArg('pass') || getArg('password');
  
  if (!url || !username || !password) {
    console.log(`
🔐 AUTH TESTS - Validação de Login/Logout

Uso:
  npx ts-node tests/auth/auth.test.ts --url=<URL> --user=<email> --pass=<senha>

Exemplo:
  npx ts-node tests/auth/auth.test.ts --url=https://app.com --user=admin@admin.com --pass=admin

Sequência de Testes:
  1. ❌👤 + ❌🔑 Usuário Inválido + Senha Inválida → Deve FALHAR
  2. ❌👤 + ✅🔑 Usuário Inválido + Senha Válida  → Deve FALHAR
  3. ✅👤 + ❌🔑 Usuário Válido + Senha Inválida  → Deve FALHAR
  4. ✅👤 + ✅🔑 Usuário Válido + Senha Válida    → Deve PASSAR
  5. 🔄 Persistência de Sessão                   → Deve PASSAR
  6. 🚪 Logout                                   → Deve PASSAR
`);
    process.exit(1);
  }
  
  runAuthTests({
    url,
    username,
    password,
    headless: !args.includes('--headed'),
  }).then(report => {
    process.exit(report.summary.score >= 60 ? 0 : 1);
  }).catch(err => {
    console.error('Erro:', err);
    process.exit(1);
  });
}
