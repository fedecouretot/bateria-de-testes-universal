# 🧪 Batería de Tests Universal v2.0

**Tests para Web y Mobile** - Playwright, Cypress y Detox integrados.

Genera **reportes PDF profesionales** con gráficos listos para presentar.

---

## 🚀 Inicio Rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Instalar navegadores
npm run playwright:install

# 3. Ejecutar tests web
npm test -- --url=https://tu-sitio.com
```

---

## 📋 Tests Incluidos

### 🌐 Web Testing

| Herramienta | Tests | Comando |
|-------------|-------|---------|
| **Playwright** | Smoke + Auth + Persistencia | `npm test -- --url=URL` |
| **Cypress** | Smoke + Auth | `npm run cypress:run` |

### 📱 Mobile Testing (Detox)

| Plataforma | Tests | Comando |
|------------|-------|---------|
| **iOS** | Smoke + Auth + Persistencia | `npm run test:mobile` |
| **Android** | Smoke + Auth + Persistencia | `npm run test:mobile:android` |

---

## 🌐 Web Tests (Playwright)

### Test Completo
```bash
# Solo URL (smoke tests)
npm test -- --url=https://google.com

# Con autenticación (smoke + auth)
npm test -- --url=https://app.ejemplo.com --user=test@test.com --pass=Test123!
```

### Tests Individuais
```bash
# Apenas Smoke Tests
npm run test:smoke -- --url=https://google.com

# Apenas Auth Tests
npm run test:auth -- --url=https://app.com --user=x --pass=y

# Apenas Orders Tests (CRM)
npm run test:orders -- --url=https://crm.com --user=x --pass=y --headed

# TODOS os testes
npm run test:todos -- --url=https://app.com --user=x --pass=y
```

### Flags de Seleção
| Flag | Descrição |
|------|-----------|
| `--smoke` | Executa APENAS Smoke Tests |
| `--auth` | Executa APENAS Testes de Autenticação |
| `--orders` | Executa APENAS Testes de Pedidos (CRM) |
| `--all` / `--todos` | Executa TODOS os testes |
| `--headed` | Mostra o navegador durante execução |
| `--no-theme` | Pula teste de modo claro/escuro |
| `--direct-logout` | Usa logout direto (botão visível) |

---

## 🌐 Web Tests (Cypress)

```bash
# Abrir Cypress UI
npm run cypress:open

# Ejecutar todos los tests
npm run cypress:run

# Solo smoke tests
npm run cypress:smoke

# Solo auth tests  
npm run cypress:auth
```

### Configurar URL
```bash
# Con variable de entorno
CYPRESS_BASE_URL=https://tu-sitio.com npm run cypress:run
```

---

## 📱 Mobile Tests (Detox)

### Requisitos
- **iOS**: Xcode + Simulador
- **Android**: Android Studio + Emulador

### Build de la App
```bash
# iOS
npm run test:mobile:build:ios

# Android  
npm run test:mobile:build:android
```

### Ejecutar Tests
```bash
# iOS Simulator
npm run test:mobile

# Android Emulator
npm run test:mobile:android
```

### Configurar App
Editar `.detoxrc.js` con las rutas de tu app:
```javascript
apps: {
  'ios.debug': {
    binaryPath: 'ruta/a/tu/app.app',
    build: 'comando para compilar',
  },
}
```

---

## 📊 Reportes

Los reportes se generan en `reports/output/`:

| Archivo | Descripción |
|---------|-------------|
| `report-*.html` | Reporte visual con gráficos |
| `report-*.pdf` | PDF para presentar |
| `report-*.json` | Datos estructurados |

```bash
npm run report:open
```

---

## 🔥 Smoke Tests

| Test | Web | Mobile |
|------|-----|--------|
| Página/App Carga | ✅ | ✅ |
| Tiene Título/Pantalla | ✅ | ✅ |
| Contenido Visible | ✅ | ✅ |
| Sin Errores JS/Crash | ✅ | ✅ |
| HTTPS/Seguro | ✅ | - |
| Tiempo de Carga | ✅ | ✅ |
| Responsive/Orientación | ✅ | ✅ |
| LocalStorage/AsyncStorage | ✅ | ✅ |
| Cookies/Persistencia | ✅ | ✅ |

---

## 🔐 Auth Tests

| Test | Web | Mobile |
|------|-----|--------|
| Detecta Formulario Login | ✅ | ✅ |
| Validación Campos Vacíos | ✅ | ✅ |
| Credenciales Inválidas | ✅ | ✅ |
| Login Válido | ✅ | ✅ |
| Persistencia de Sesión | ✅ | ✅ |
| Logout | ✅ | ✅ |

---

## 🛠️ Estructura del Proyecto

```
bateria-testes-universal/
├── cli/
│   └── run-tests.ts         # CLI Playwright
├── cypress/
│   ├── e2e/
│   │   ├── smoke.cy.ts      # 🔥 Cypress Smoke
│   │   └── auth.cy.ts       # 🔐 Cypress Auth
│   └── support/
│       ├── commands.ts
│       └── e2e.ts
├── tests/
│   ├── smoke/
│   │   └── smoke.test.ts    # 🔥 Playwright Smoke
│   ├── auth/
│   │   └── auth.test.ts     # 🔐 Playwright Auth
│   └── mobile/
│       ├── smoke.test.ts    # 📱 Detox Smoke
│       ├── auth.test.ts     # 📱 Detox Auth
│       └── persistence.test.ts
├── reports/
│   └── report-generator.ts
├── .detoxrc.js              # 📱 Config Detox
├── cypress.config.ts        # 🌐 Config Cypress
└── package.json
```

---

## 📝 CI/CD

### GitHub Actions
```yaml
- name: Web Tests
  run: |
    npm ci
    npm run playwright:install
    npm test -- --url=${{ secrets.TEST_URL }}

- name: Cypress Tests
  run: |
    npm run cypress:run
```

---

## 🔧 Requisitos

- Node.js 18+
- **Para Cypress**: Chrome/Firefox
- **Para Detox iOS**: macOS + Xcode
- **Para Detox Android**: Android Studio + Java

---

## 📄 Licencia

MIT

---

**Made with ❤️ for QA teams**
