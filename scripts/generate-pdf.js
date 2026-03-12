#!/usr/bin/env node
/**
 * Script para gerar PDF a partir do último relatório HTML
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

async function generatePDF() {
  const outputDir = path.join(process.cwd(), 'reports', 'output');
  
  // Encontrar o HTML mais recente
  const files = fs.readdirSync(outputDir)
    .filter(f => f.endsWith('.html'))
    .map(f => ({
      name: f,
      path: path.join(outputDir, f),
      time: fs.statSync(path.join(outputDir, f)).mtime.getTime()
    }))
    .sort((a, b) => b.time - a.time);
  
  if (files.length === 0) {
    console.log('❌ Nenhum relatório HTML encontrado');
    process.exit(1);
  }
  
  const latestHtml = files[0];
  const pdfPath = latestHtml.path.replace('.html', '.pdf');
  
  console.log(`📄 HTML: ${latestHtml.name}`);
  console.log('📝 Gerando PDF...');
  
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.goto(`file://${latestHtml.path}`, { waitUntil: 'networkidle0' });
  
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
  
  console.log(`✅ PDF gerado: ${pdfPath}`);
  
  // Abrir PDF
  const { exec } = require('child_process');
  const openCommand = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  exec(`${openCommand} "${pdfPath}"`);
}

generatePDF().catch(console.error);
