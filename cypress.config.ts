import { defineConfig } from 'cypress';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Carregar variáveis de ambiente do .env
dotenv.config();

// Função para gerar relatório HTML/PDF conforme copilot-instructions.md
async function generateReport(results: CypressCommandLine.CypressRunResult | CypressCommandLine.CypressFailedRunResult) {
  if ('status' in results && results.status === 'failed') {
    console.log('❌ Cypress falhou ao executar');
    return;
  }

  const runResult = results as CypressCommandLine.CypressRunResult;
  const now = new Date();
  const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outputDir = path.join(process.cwd(), 'reports', 'output');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  interface TestResult {
    name: string;
    status: 'passed' | 'failed' | 'skipped';
    duration: number;
    error?: string;
  }

  const tests: TestResult[] = [];

  runResult.runs.forEach((run) => {
    run.tests.forEach((test) => {
      tests.push({
        name: test.title[test.title.length - 1], // Pega só o nome do teste, não a suite
        status: test.state === 'passed' ? 'passed' : test.state === 'failed' ? 'failed' : 'skipped',
        duration: test.duration || 0,
        error: test.displayError || undefined,
      });
    });
  });

  const passed = tests.filter((t) => t.status === 'passed').length;
  const failed = tests.filter((t) => t.status === 'failed').length;
  const skipped = tests.filter((t) => t.status === 'skipped').length;
  const total = tests.length;
  const score = total > 0 ? Math.round((passed / total) * 100) : 0;
  
  // Cores do Score conforme copilot-instructions.md
  // Verde (#10b981): Score >= 80%
  // Amarelo (#f59e0b): Score 60-79%
  // Vermelho (#ef4444): Score < 60%
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';

  // Data no formato brasileiro conforme copilot-instructions.md
  const dataFormatada = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const baseUrl = runResult.config?.baseUrl || process.env.CYPRESS_BASE_URL || 'N/A';

  // Calcular ângulos para gráfico de pizza SVG
  const passedAngle = total > 0 ? (passed / total) * 360 : 0;
  const failedAngle = total > 0 ? (failed / total) * 360 : 0;
  const skippedAngle = total > 0 ? (skipped / total) * 360 : 0;
  
  // Função para criar arco SVG
  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number): string => {
    if (endAngle - startAngle >= 360) {
      return `M ${x - radius} ${y} A ${radius} ${radius} 0 1 1 ${x + radius} ${y} A ${radius} ${radius} 0 1 1 ${x - radius} ${y}`;
    }
    const start = {
      x: x + radius * Math.cos(Math.PI * (startAngle - 90) / 180),
      y: y + radius * Math.sin(Math.PI * (startAngle - 90) / 180)
    };
    const end = {
      x: x + radius * Math.cos(Math.PI * (endAngle - 90) / 180),
      y: y + radius * Math.sin(Math.PI * (endAngle - 90) / 180)
    };
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${x} ${y} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;
  };

  // HTML seguindo estrutura do copilot-instructions.md
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Relatório de Testes</title>
  <style>
    @page { size: A4; margin: 1cm; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 2rem; color: #1a202c; }
    .container { max-width: 900px; margin: 0 auto; background: white; padding: 2.5rem; border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); }
    
    /* Card do Título (Capa) - conforme copilot-instructions.md */
    .cover-header {
      text-align: center;
      padding: 2.5rem;
      background: #e8eef7; /* Cor sólida, sem gradiente */
      border-radius: 16px;
      margin-bottom: 2rem;
      position: relative;
      overflow: hidden;
    }
    .cover-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #10b981, #3b82f6, #8b5cf6);
    }
    
    /* Assinatura (Capa) - Personalize com seu nome e cargo */
    .signature { font-size: 0.9rem; color: #000000; margin-bottom: 1.5rem; font-weight: 500; letter-spacing: 0.5px; }
    
    .title { font-size: 2.25rem; color: #1a365d; margin-bottom: 0.5rem; font-weight: 700; }
    .subtitle { color: #4a5568; margin-bottom: 0.75rem; font-size: 1.1rem; }
    .url { color: #3182ce; font-size: 0.875rem; margin-bottom: 1.5rem; word-break: break-all; background: rgba(59, 130, 246, 0.1); padding: 0.5rem 1rem; border-radius: 8px; display: inline-block; }
    
    /* Score com barra de progresso circular */
    .score-container { position: relative; display: inline-block; margin: 1rem 0; }
    .score { font-size: 3.5rem; font-weight: bold; color: ${scoreColor}; }
    .score-label { color: #4a5568; font-size: 1rem; margin-top: 0.5rem; }
    
    /* Barra de progresso */
    .progress-bar-container { 
      width: 100%; 
      max-width: 300px; 
      margin: 1.5rem auto; 
      background: #e2e8f0; 
      border-radius: 10px; 
      height: 12px; 
      overflow: hidden;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
    }
    .progress-bar { 
      height: 100%; 
      background: ${scoreColor}; 
      border-radius: 10px; 
      width: ${score}%; 
      transition: width 0.5s ease;
      background-image: linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent);
      background-size: 20px 20px;
    }
    
    /* Resumo executivo - Cards melhorados */
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin: 2rem 0; }
    .summary-card { 
      padding: 1.25rem; 
      border-radius: 12px; 
      text-align: center; 
      transition: transform 0.2s, box-shadow 0.2s;
      border: 1px solid transparent;
    }
    .summary-card:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,0,0,0.1); }
    .summary-card.passed { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); color: #065f46; border-color: #6ee7b7; }
    .summary-card.failed { background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); color: #991b1b; border-color: #fca5a5; }
    .summary-card.skipped { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); color: #92400e; border-color: #fcd34d; }
    .summary-card.total { background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%); color: #3730a3; border-color: #a5b4fc; }
    .summary-card .number { font-size: 2.25rem; font-weight: bold; }
    .summary-card .label { font-size: 0.875rem; font-weight: 500; margin-top: 0.25rem; }
    
    /* Seções */
    .section-title { 
      font-size: 1.35rem; 
      color: #1a365d; 
      margin: 2.5rem 0 1.25rem; 
      padding-bottom: 0.75rem; 
      border-bottom: 3px solid #e2e8f0; 
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .section-title::before {
      content: '';
      width: 4px;
      height: 24px;
      background: linear-gradient(180deg, #3b82f6, #8b5cf6);
      border-radius: 2px;
    }
    
    /* Tabela de detalhes */
    table { width: 100%; border-collapse: collapse; margin: 1rem 0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
    th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); font-weight: 600; color: #475569; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px; }
    tr:hover { background: #f8fafc; }
    tr:last-child td { border-bottom: none; }
    
    /* Status - conforme copilot-instructions.md: ✓ para passou, ✗ para falhou */
    .status-passed { color: #10b981; font-weight: bold; font-size: 1.25rem; }
    .status-failed { color: #ef4444; font-weight: bold; font-size: 1.25rem; }
    .status-skipped { color: #f59e0b; font-weight: bold; font-size: 1.25rem; }
    
    .date { color: #64748b; font-size: 0.875rem; margin-top: 2.5rem; text-align: center; padding: 1rem; background: #f8fafc; border-radius: 8px; }
    
    /* Gráficos - Container flexível */
    .charts-wrapper { 
      display: flex; 
      justify-content: center; 
      align-items: flex-start; 
      gap: 3rem; 
      margin: 2rem 0; 
      flex-wrap: wrap; 
    }
    
    /* Gráfico de Pizza SVG */
    .pie-chart-container { text-align: center; }
    .pie-chart-container h4 { color: #475569; margin-bottom: 1rem; font-size: 0.9rem; }
    
    /* Gráfico de Barras */
    .bar-chart-container { text-align: center; }
    .bar-chart-container h4 { color: #475569; margin-bottom: 0.75rem; font-size: 0.9rem; }
    .chart-bar { display: flex; align-items: flex-end; gap: 0.75rem; height: 120px; justify-content: center; }
    .bar { 
      width: 60px; 
      border-radius: 6px 6px 0 0; 
      display: flex; 
      flex-direction: column; 
      align-items: center; 
      justify-content: flex-end; 
      padding-bottom: 0.5rem; 
      color: white; 
      font-weight: bold;
      font-size: 1.1rem;
      position: relative;
      min-height: 30px;
    }
    .bar.passed { background: #10b981; }
    .bar.failed { background: #ef4444; }
    .bar.skipped { background: #f59e0b; }
    .bar-labels { display: flex; gap: 1rem; justify-content: center; margin-top: 0.75rem; }
    .bar-label { font-size: 0.8rem; color: #64748b; font-weight: 500; width: 70px; text-align: center; }
    
    /* Info Grid */
    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-top: 1.5rem;
    }
    .info-item {
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      padding: 1rem;
      border-radius: 10px;
      text-align: center;
      border: 1px solid #e2e8f0;
    }
    .info-item .info-label { font-size: 0.75rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-item .info-value { font-size: 1.1rem; color: #1a365d; font-weight: 600; margin-top: 0.25rem; }
    
    /* Legenda do gráfico */
    .chart-legend {
      display: flex;
      justify-content: center;
      gap: 1.5rem;
      margin-top: 1rem;
      flex-wrap: wrap;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: #475569;
    }
    .legend-color {
      width: 14px;
      height: 14px;
      border-radius: 3px;
    }
    .legend-color.passed { background: #10b981; }
    .legend-color.failed { background: #ef4444; }
    .legend-color.skipped { background: #f59e0b; }
    
    /* Controle de quebra de página para PDF */
    .section-title { page-break-after: avoid; }
    .charts-wrapper { page-break-inside: avoid; }
    .pie-chart-container { page-break-inside: avoid; }
    .bar-chart-container { page-break-inside: avoid; }
    .info-grid { page-break-inside: avoid; }
    table { page-break-inside: avoid; }
    
    @media print {
      body { padding: 0; background: white !important; }
      .container { box-shadow: none; max-width: 100%; padding: 1.5rem; }
      .summary-card:hover { transform: none; box-shadow: none; }
      .cover-header { margin-bottom: 1.5rem; padding: 1.5rem; }
      .section-title { margin-top: 1.5rem; page-break-after: avoid; }
      .charts-wrapper { page-break-inside: avoid; margin: 1rem 0; }
      .summary { margin: 1rem 0; }
    }
    
    /* Para PDF - fundo branco */
    @media print, (color-gamut: srgb) {
      body { background: #f8fafc; }
    }
    
    @media (max-width: 600px) {
      .summary { grid-template-columns: repeat(2, 1fr); }
      .info-grid { grid-template-columns: 1fr; }
      .charts-wrapper { flex-direction: column; align-items: center; }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Página 1 - Capa: Assinatura, título, URL, data, score, resumo executivo -->
    <div class="cover-header">
      <div class="signature">Federico Couretot - QA Engineer</div>
      <h1 class="title">Relatório de Testes</h1>
      <p class="subtitle">Sistema CRM</p>
      <p class="url">${baseUrl}</p>
      <div class="score-container">
        <div class="score">${score}%</div>
        <div class="score-label">Score Geral</div>
      </div>
      <div class="progress-bar-container">
        <div class="progress-bar"></div>
      </div>
    </div>

    <!-- Resumo executivo -->
    <div class="summary">
      <div class="summary-card passed">
        <div class="number">${passed}</div>
        <div class="label">Passou</div>
      </div>
      <div class="summary-card failed">
        <div class="number">${failed}</div>
        <div class="label">Falhou</div>
      </div>
      <div class="summary-card skipped">
        <div class="number">${skipped}</div>
        <div class="label">Pulado</div>
      </div>
      <div class="summary-card total">
        <div class="number">${total}</div>
        <div class="label">Total</div>
      </div>
    </div>

    <!-- Página 2/3 - Detalhes dos Testes (sem emojis na coluna Teste) -->
    <h2 class="section-title">Detalhes - Testes de Pedidos</h2>
    <table>
      <thead>
        <tr>
          <th>Teste</th>
          <th>Status</th>
          <th>Duração</th>
        </tr>
      </thead>
      <tbody>
        ${tests.map((test) => `
        <tr>
          <td>${test.name}</td>
          <td class="status-${test.status}">${test.status === 'passed' ? '✓' : test.status === 'failed' ? '✗' : '⊘'}</td>
          <td>${(test.duration / 1000).toFixed(2)}s</td>
        </tr>`).join('')}
      </tbody>
    </table>

    <!-- Página 4 - Visualização: Gráficos -->
    <h2 class="section-title">Visualização</h2>
    <div class="charts-wrapper">
      <!-- Gráfico de Pizza -->
      <div class="pie-chart-container">
        <h4>Distribuição dos Resultados</h4>
        <svg width="180" height="180" viewBox="0 0 180 180">
          ${total > 0 ? `
          ${passed > 0 ? `<path d="${describeArc(90, 90, 80, 0, passedAngle)}" fill="#10b981"/>` : ''}
          ${failed > 0 ? `<path d="${describeArc(90, 90, 80, passedAngle, passedAngle + failedAngle)}" fill="#ef4444"/>` : ''}
          ${skipped > 0 ? `<path d="${describeArc(90, 90, 80, passedAngle + failedAngle, 360)}" fill="#f59e0b"/>` : ''}
          ` : `<circle cx="90" cy="90" r="80" fill="#e2e8f0"/>`}
          <circle cx="90" cy="90" r="40" fill="white"/>
          <text x="90" y="95" text-anchor="middle" font-size="18" font-weight="bold" fill="#1a365d">${total}</text>
        </svg>
        <div class="chart-legend">
          <div class="legend-item"><div class="legend-color passed"></div>Passou (${passed})</div>
          <div class="legend-item"><div class="legend-color failed"></div>Falhou (${failed})</div>
          <div class="legend-item"><div class="legend-color skipped"></div>Pulado (${skipped})</div>
        </div>
      </div>
      
      <!-- Gráfico de Barras -->
      <div class="bar-chart-container">
        <h4>Comparativo de Resultados</h4>
        <div class="chart-bar">
          <div class="bar passed" style="height: ${total > 0 ? Math.max((passed / total) * 100, 30) : 30}px;">${passed}</div>
          <div class="bar failed" style="height: ${total > 0 ? Math.max((failed / total) * 100, 30) : 30}px;">${failed}</div>
          <div class="bar skipped" style="height: ${total > 0 ? Math.max((skipped / total) * 100, 30) : 30}px;">${skipped}</div>
        </div>
        <div class="bar-labels">
          <span class="bar-label">Passou</span>
          <span class="bar-label">Falhou</span>
          <span class="bar-label">Pulado</span>
        </div>
      </div>
    </div>

    <!-- Página 5 - Sobre os Testes -->
    <h2 class="section-title">Sobre os Testes</h2>
    <p style="color: #4a5568; line-height: 1.7; margin-bottom: 1rem;">
      Esta bateria de testes automatizados valida o fluxo completo de criação de pedidos no sistema CRM.
      Os testes incluem: login no sistema, navegação até a tela de pedidos, preenchimento do formulário
      com seleção de vendedor, tipo de pedido, filial, safra, moeda, forma de pagamento (À Vista), 
      tabela de preços, cliente, endereço, produtos e envio do pedido via API.
    </p>
    
    <div class="info-grid">
      <div class="info-item">
        <div class="info-label">Duração Total</div>
        <div class="info-value">${((runResult.totalDuration || 0) / 1000).toFixed(0)}s</div>
      </div>
      <div class="info-item">
        <div class="info-label">Navegador</div>
        <div class="info-value">${runResult.browserName || 'Chrome'} ${runResult.browserVersion?.split('.')[0] || ''}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Cypress</div>
        <div class="info-value">${runResult.cypressVersion || '15.x'}</div>
      </div>
    </div>

    <!-- Data no formato brasileiro -->
    <p class="date">Relatório gerado em ${dataFormatada}</p>
  </div>
</body>
</html>`;

  const htmlPath = path.join(outputDir, `relatorio-${timestamp}.html`);
  fs.writeFileSync(htmlPath, html);
  console.log(`\n📄 Relatório HTML gerado: ${htmlPath}`);

  // Salvar JSON também
  const jsonPath = path.join(outputDir, `relatorio-${timestamp}.json`);
  fs.writeFileSync(
    jsonPath,
    JSON.stringify(
      {
        timestamp: now.toISOString(),
        url: baseUrl,
        score,
        passed,
        failed,
        skipped,
        total,
        duration: runResult.totalDuration,
        tests,
      },
      null,
      2
    )
  );
  console.log(`📊 Relatório JSON gerado: ${jsonPath}`);
  console.log(`\n🎯 Score: ${score}% (${passed}/${total} testes passaram)\n`);
  
  // Gerar PDF usando Puppeteer (aguarda conclusão)
  const pdfPath = path.join(outputDir, `relatorio-${timestamp}.pdf`);
  await generatePDF(htmlPath, pdfPath);
}

// Função assíncrona para gerar PDF
async function generatePDF(htmlPath: string, pdfPath: string) {
  try {
    const puppeteer = require('puppeteer');
    console.log('📝 Gerando PDF...');
    
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    // Carregar o HTML
    await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });
    
    // Gerar PDF com formatação A4
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      margin: {
        top: '1cm',
        right: '1cm',
        bottom: '1cm',
        left: '1cm'
      }
    });
    
    await browser.close();
    console.log(`📄 Relatório PDF gerado: ${pdfPath}`);
    
    // Abrir PDF automaticamente
    const { exec } = require('child_process');
    const openCommand = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${openCommand} "${pdfPath}"`, (err: Error | null) => {
      if (err) {
        console.log('⚠️  Não foi possível abrir o PDF automaticamente');
      } else {
        console.log('🌐 PDF aberto!');
      }
    });
  } catch (error) {
    console.error('❌ Erro ao gerar PDF:', error);
    // Fallback: abrir HTML se PDF falhar
    const { exec } = require('child_process');
    const openCommand = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${openCommand} "${htmlPath}"`);
  }
}

export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:3000',
    supportFile: 'cypress/support/e2e.ts',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    screenshotOnRunFailure: true,
    screenshotsFolder: 'reports/screenshots',
    videosFolder: 'reports/videos',
    defaultCommandTimeout: 15000,
    pageLoadTimeout: 60000,
    requestTimeout: 15000,
    responseTimeout: 30000,
    retries: {
      runMode: 2,
      openMode: 0,
    },
    env: {
      // Variáveis carregadas do .env (prefixo CYPRESS_ é removido automaticamente)
      TEST_USER: process.env.CYPRESS_TEST_USER,
      TEST_PASS: process.env.CYPRESS_TEST_PASS,
      BASE_URL: process.env.CYPRESS_BASE_URL,
      login_email: process.env.CYPRESS_login_email,
      login_password: process.env.CYPRESS_login_password,
    },
    setupNodeEvents(on, config) {
      // Eventos de Node.js
      on('task', {
        log(message) {
          console.log(message);
          return null;
        },
      });
      
      // Gerar relatório HTML após os testes (conforme copilot-instructions.md)
      on('after:run', (results) => {
        generateReport(results);
      });
      
      return config;
    },
  },
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
  },
});
