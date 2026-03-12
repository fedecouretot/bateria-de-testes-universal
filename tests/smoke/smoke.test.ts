/**
 * 🔥 SMOKE TESTS
 * 
 * Verificación rápida de que el sitio está "vivo"
 * Ejecutar: npm run test:smoke -- --url=https://site.com
 */

import { chromium, Browser, Page } from 'playwright';

export interface SmokeTestResult {
  name: string;
  passed: boolean;
  message: string;
  duration: number;
  category: 'critical' | 'important' | 'nice-to-have';
}

export interface SmokeReport {
  url: string;
  timestamp: string;
  totalDuration: number;
  results: SmokeTestResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    score: number;
  };
}

export class SmokeTestRunner {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private results: SmokeTestResult[] = [];
  private url: string;

  constructor(url: string) {
    this.url = url.startsWith('http') ? url : `https://${url}`;
  }

  async initialize(): Promise<void> {
    this.browser = await chromium.launch({ headless: true });
    this.page = await this.browser.newPage();
  }

  async cleanup(): Promise<void> {
    await this.browser?.close();
  }

  private addResult(result: SmokeTestResult): void {
    this.results.push(result);
    const icon = result.passed ? '✅' : '❌';
    console.log(`   ${icon} ${result.name}: ${result.message}`);
  }

  // ============================================
  // SMOKE TESTS
  // ============================================

  async testPageLoads(): Promise<void> {
    const start = Date.now();
    try {
      const response = await this.page!.goto(this.url, { 
        waitUntil: 'domcontentloaded',
        timeout: 30000 
      });
      const status = response?.status() || 0;
      
      this.addResult({
        name: 'Carregamento',
        passed: status >= 200 && status < 400,
        message: `HTTP ${status}`,
        duration: Date.now() - start,
        category: 'critical',
      });
    } catch (error) {
      this.addResult({
        name: 'Carregamento',
        passed: false,
        message: `Erro: ${error}`,
        duration: Date.now() - start,
        category: 'critical',
      });
    }
  }

  async testHasTitle(): Promise<void> {
    const start = Date.now();
    const title = await this.page!.title();
    
    this.addResult({
      name: 'Possui Título',
      passed: title.length > 0,
      message: title || 'Sem título',
      duration: Date.now() - start,
      category: 'important',
    });
  }

  async testBodyVisible(): Promise<void> {
    const start = Date.now();
    const visible = await this.page!.locator('body').isVisible();
    
    this.addResult({
      name: 'Body Visível',
      passed: visible,
      message: visible ? 'OK' : 'Não visível',
      duration: Date.now() - start,
      category: 'critical',
    });
  }

  async testNoJSErrors(): Promise<void> {
    const start = Date.now();
    const errors: string[] = [];
    
    this.page!.on('pageerror', (err) => errors.push(err.message));
    await this.page!.reload({ waitUntil: 'domcontentloaded' });
    await this.page!.waitForTimeout(2000);
    
    this.addResult({
      name: 'Sem Erros JS',
      passed: errors.length === 0,
      message: errors.length === 0 ? 'Limpo' : `${errors.length} erro(s)`,
      duration: Date.now() - start,
      category: 'important',
    });
  }

  async testHTTPS(): Promise<void> {
    const start = Date.now();
    const isSecure = this.page!.url().startsWith('https://');
    
    this.addResult({
      name: 'HTTPS Ativo',
      passed: isSecure,
      message: isSecure ? 'Seguro 🔒' : 'Não seguro ⚠️',
      duration: Date.now() - start,
      category: 'critical',
    });
  }

  async testLoadTime(): Promise<void> {
    const start = Date.now();
    const metrics = await this.page!.evaluate(() => {
      const perf = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return perf?.loadEventEnd - perf?.startTime || 0;
    });
    
    const loadTime = metrics || Date.now() - start;
    
    this.addResult({
      name: 'Tempo de Carga',
      passed: loadTime < 5000,
      message: `${(loadTime / 1000).toFixed(2)}s`,
      duration: Date.now() - start,
      category: 'important',
    });
  }

  async testMobileViewport(): Promise<void> {
    const start = Date.now();
    
    await this.page!.setViewportSize({ width: 375, height: 667 });
    await this.page!.waitForTimeout(500);
    
    const hasHorizontalScroll = await this.page!.evaluate(() => {
      return document.body.scrollWidth > window.innerWidth + 20;
    });
    
    await this.page!.setViewportSize({ width: 1280, height: 720 });
    
    this.addResult({
      name: 'Responsivo Mobile',
      passed: !hasHorizontalScroll,
      message: hasHorizontalScroll ? 'Scroll horizontal detectado' : 'OK',
      duration: Date.now() - start,
      category: 'nice-to-have',
    });
  }



  // ============================================
  // TESTES DE PERSISTÊNCIA (Persistência de Dados)
  // ============================================

  async testLocalStorage(): Promise<void> {
    const start = Date.now();
    
    try {
      // Intentar escribir y leer localStorage
      const testKey = '__smoke_test_ls__';
      const testValue = 'test_' + Date.now();
      
      await this.page!.evaluate(({ key, value }) => {
        localStorage.setItem(key, value);
      }, { key: testKey, value: testValue });
      
      const retrieved = await this.page!.evaluate((key) => {
        return localStorage.getItem(key);
      }, testKey);
      
      // Limpiar
      await this.page!.evaluate((key) => {
        localStorage.removeItem(key);
      }, testKey);
      
      // Verificar cuántos items hay guardados
      const itemCount = await this.page!.evaluate(() => localStorage.length);
      
      this.addResult({
        name: 'LocalStorage',
        passed: retrieved === testValue,
        message: retrieved === testValue ? `Funcional (${itemCount} itens)` : 'Não funciona',
        duration: Date.now() - start,
        category: 'important',
      });
    } catch (error) {
      this.addResult({
        name: 'LocalStorage',
        passed: false,
        message: 'Bloqueado ou não disponível',
        duration: Date.now() - start,
        category: 'important',
      });
    }
  }

  async testSessionStorage(): Promise<void> {
    const start = Date.now();
    
    try {
      const testKey = '__smoke_test_ss__';
      const testValue = 'session_' + Date.now();
      
      await this.page!.evaluate(({ key, value }) => {
        sessionStorage.setItem(key, value);
      }, { key: testKey, value: testValue });
      
      const retrieved = await this.page!.evaluate((key) => {
        return sessionStorage.getItem(key);
      }, testKey);
      
      // Limpiar
      await this.page!.evaluate((key) => {
        sessionStorage.removeItem(key);
      }, testKey);
      
      const itemCount = await this.page!.evaluate(() => sessionStorage.length);
      
      this.addResult({
        name: 'SessionStorage',
        passed: retrieved === testValue,
        message: retrieved === testValue ? `Funcional (${itemCount} itens)` : 'Não funciona',
        duration: Date.now() - start,
        category: 'nice-to-have',
      });
    } catch (error) {
      this.addResult({
        name: 'SessionStorage',
        passed: false,
        message: 'Bloqueado ou não disponível',
        duration: Date.now() - start,
        category: 'nice-to-have',
      });
    }
  }

  async testCookies(): Promise<void> {
    const start = Date.now();
    
    try {
      const cookies = await this.page!.context().cookies();
      const hasCookies = cookies.length > 0;
      
      // Verificar tipos de cookies
      const sessionCookies = cookies.filter(c => !c.expires || c.expires === -1);
      const persistentCookies = cookies.filter(c => c.expires && c.expires > 0);
      const secureCookies = cookies.filter(c => c.secure);
      const httpOnlyCookies = cookies.filter(c => c.httpOnly);
      
      let message = `${cookies.length} cookies`;
      if (hasCookies) {
        message += ` (${sessionCookies.length} sessão, ${persistentCookies.length} persistentes)`;
      }
      
      this.addResult({
        name: 'Cookies',
        passed: true, // Cookies son opcionales, solo reportamos el estado
        message: message,
        duration: Date.now() - start,
        category: 'nice-to-have',
      });
    } catch (error) {
      this.addResult({
        name: 'Cookies',
        passed: false,
        message: 'Erro ao ler cookies',
        duration: Date.now() - start,
        category: 'nice-to-have',
      });
    }
  }

  async testSessionPersistence(): Promise<void> {
    const start = Date.now();
    
    try {
      // Guardar estado antes del refresh
      const beforeRefresh = await this.page!.evaluate(() => {
        return {
          localStorage: localStorage.length,
          sessionStorage: sessionStorage.length,
          url: window.location.href,
        };
      });
      
      // Hacer refresh
      await this.page!.reload({ waitUntil: 'domcontentloaded' });
      
      // Verificar estado después
      const afterRefresh = await this.page!.evaluate(() => {
        return {
          localStorage: localStorage.length,
          sessionStorage: sessionStorage.length,
          url: window.location.href,
        };
      });
      
      // localStorage deve persistir, sessionStorage se mantém na mesma sessão
      const localStoragePersists = afterRefresh.localStorage >= beforeRefresh.localStorage;
      const sessionStoragePersists = afterRefresh.sessionStorage >= 0; // SessionStorage se mantém no refresh
      const urlSame = afterRefresh.url === beforeRefresh.url;
      
      const passed = localStoragePersists && urlSame;
      
      this.addResult({
        name: 'Persistência Refresh',
        passed,
        message: passed ? 'Dados persistem após refresh' : 'Dados perdidos após refresh',
        duration: Date.now() - start,
        category: 'important',
      });
    } catch (error) {
      this.addResult({
        name: 'Persistência Refresh',
        passed: false,
        message: `Erro: ${error}`,
        duration: Date.now() - start,
        category: 'important',
      });
    }
  }

  // ============================================
  // RUN ALL TESTS
  // ============================================

  async run(): Promise<SmokeReport> {
    const startTime = Date.now();
    
    console.log('\n🔥 SMOKE TESTS');
    console.log('═'.repeat(50));
    console.log(`📍 URL: ${this.url}\n`);

    await this.initialize();

    try {
      await this.testPageLoads();
      await this.testHasTitle();
      await this.testBodyVisible();
      await this.testNoJSErrors();
      await this.testHTTPS();
      await this.testLoadTime();
      await this.testMobileViewport();
      // Persistence Tests
      await this.testLocalStorage();
      await this.testSessionStorage();
      await this.testCookies();
      await this.testSessionPersistence();
    } finally {
      await this.cleanup();
    }

    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;
    const score = Math.round((passed / total) * 100);

    const report: SmokeReport = {
      url: this.url,
      timestamp: new Date().toISOString(),
      totalDuration: Date.now() - startTime,
      results: this.results,
      summary: {
        total,
        passed,
        failed: total - passed,
        score,
      },
    };

    console.log('\n' + '═'.repeat(50));
    console.log(`📊 Score: ${score}% (${passed}/${total})`);
    console.log(`⏱️  Duração: ${(report.totalDuration / 1000).toFixed(2)}s`);

    return report;
  }
}

// ============================================
// CLI EXECUTION
// ============================================

export async function runSmokeTests(url: string): Promise<SmokeReport> {
  const runner = new SmokeTestRunner(url);
  return await runner.run();
}

if (require.main === module) {
  const url = process.argv[2];
  
  if (!url) {
    console.log('Uso: npx ts-node tests/smoke/smoke.test.ts <URL>');
    process.exit(1);
  }

  runSmokeTests(url)
    .then(report => {
      process.exit(report.summary.failed > 0 ? 1 : 0);
    })
    .catch(err => {
      console.error('Error:', err);
      process.exit(1);
    });
}
