# 🧪 Batería de Tests Universal v2.0

**Tests para Web y Mobile** - Playwright, Cypress y Maestro integrados.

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

### 📱 Mobile Testing (Maestro)

| Plataforma | Tests | Comando |
|------------|-------|---------|
| **iOS** | Smoke + Auth + Orders | `npm run maestro:all` |
| **Android** | Smoke + Auth + Orders | `npm run maestro:all` |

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

## 📱 Mobile Tests (Maestro)

### Requisitos
- **iOS**: Xcode + Simulador
- **Android**: Android Studio + Emulador
- **Maestro CLI**: `npm run maestro:install`

### Instalar Maestro
```bash
# Instalar CLI (uma vez)
npm run maestro:install

# ou manualmente
curl -Ls "https://get.maestro.mobile.dev" | bash
```

### Configurar App
```bash
# Configurar variáveis de ambiente
export APP_ID="com.seuapp.id"
export TEST_EMAIL="seu_email"
export TEST_PASSWORD="sua_senha"
```

### Ejecutar Tests
```bash
# Smoke tests
npm run maestro:smoke

# Login flow
npm run maestro:login

# Logout flow
npm run maestro:logout

# Orders flow
npm run maestro:orders

# Todos los tests
npm run maestro:all
```

### Ferramentas Úteis
```bash
# Maestro Studio (visual, para criar testes)
npm run maestro:studio

# Gravar novo fluxo
npm run maestro:record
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
│   │   └── CRM/
│   │       ├── Login/       # 🔐 Login tests
│   │       ├── Orders/      # 📦 Orders tests
│   │       └── Registers/   # 📝 Cadastros tests
│   └── support/
│       ├── commands.ts      # Comandos customizados
│       └── e2e.ts
├── maestro/
│   ├── config.yaml          # ⚙️ Config Maestro
│   └── flows/
│       ├── smoke.yaml       # 🔥 Smoke tests
│       ├── login.yaml       # 🔐 Login flow
│       ├── logout.yaml      # 🚪 Logout flow
│       └── orders.yaml      # 📦 Orders flow
├── tests/
│   ├── smoke/
│   │   └── smoke.test.ts    # 🔥 Playwright Smoke
│   ├── auth/
│   │   └── auth.test.ts     # 🔐 Playwright Auth
│   └── orders/
│       └── orders.test.ts   # 📦 Playwright Orders
├── reports/
│   └── output/              # 📊 Relatórios gerados
├── configs/
│   └── selectors/
│       └── crm-selectors.ts # 🎯 Seletores data-testid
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
    npm run test:crm
    
- name: Mobile Tests (Maestro)
  run: |
    curl -Ls "https://get.maestro.mobile.dev" | bash
    maestro test maestro/flows/
```

---

## 🔧 Requisitos

- Node.js 18+
- **Para Cypress**: Chrome/Firefox
- **Para Maestro iOS**: macOS + Xcode + Simulador
- **Para Maestro Android**: Android Studio + Emulador

---

## 📄 Licencia

MIT

---

**Made with ❤️ for QA teams**
