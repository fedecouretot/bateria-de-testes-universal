# Bateria de Testes Universal 🧪

## 🎯 Propósito

Este projeto fornece um preset reutilizável de testes projetado para aplicações modernas em JavaScript.

Ele demonstra uma estratégia completa de testes cobrindo testes unitários, testes de componentes, testes de integração e testes end-to-end tanto para aplicações web quanto mobile.

![JavaScript](https://img.shields.io/badge/JavaScript-Ready-yellow)
![Tests](https://img.shields.io/badge/tests-177%2B-green)
![License](https://img.shields.io/badge/license-MIT-green)

Preset de testes reutilizável para projetos TypeScript/React/React Native com suporte a:

- ✅ **Testes Unitários** (Jest)
- ✅ **Testes de Componentes React** (Testing Library)
- ✅ **Testes de Integração** (API, DB)
- ✅ **Testes E2E Web** (Playwright + Cypress)
- ✅ **Testes E2E Mobile** (Detox)
- ✅ **Testes de Fluxo** (FlowRunner)

## 📦 Instalação

```bash
# Clone ou use como template
git clone https://github.com/seu-usuario/bateria-testes-universal.git

# Instale as dependências
npm install

# Instale browsers do Playwright (para E2E web)
npm run playwright:install
```

## 🚀 Comandos

### Testes Unitários & React
```bash
npm run test:unit          # Testes unitários
npm run test:react         # Testes de componentes React
npm run test:watch         # Modo watch
npm run test:coverage      # Relatório de cobertura
npm run test:all           # Todos os testes Jest
```

### Testes de Integração
```bash
npm run test:integration   # Testes de integração
```

### Testes E2E Web - Playwright
```bash
npm run test:e2e           # Testes E2E (Jest)
npm run test:e2e:browser   # Testes E2E no browser
npm run playwright:install # Instalar browsers
```

### Testes E2E Web - Cypress
```bash
npm run cypress:open       # Interface gráfica
npm run cypress:run        # Executar headless
npm run cypress:run:headed # Executar com browser visível
npm run cypress:run:chrome # Executar no Chrome
npm run cypress:run:firefox # Executar no Firefox
npm run example:start      # Iniciar app de exemplo
npm run e2e                # App + Cypress (completo)
```

### Testes E2E Mobile - Detox
```bash
npm run detox:build:ios    # Compilar app iOS
npm run detox:build:android # Compilar app Android
npm run detox:test:ios     # Testar no iOS
npm run detox:test:android # Testar no Android
npm run detox:test         # Executar todos os testes mobile
```

### Relatórios
```bash
npm run report             # Abrir relatório HTML
```

## 📁 Estrutura

```
├── configs/                    # Configurações Jest e Playwright
│   ├── jest.base.js           # Config base compartilhada
│   ├── jest.unit.js           # Config para testes unitários
│   ├── jest.react.js          # Config para testes React
│   ├── jest.integration.js    # Config para testes de integração
│   ├── jest.e2e.js            # Config para testes E2E
│   └── playwright.config.ts   # Config do Playwright
│
├── cypress/                    # Testes E2E Web (Cypress)
│   ├── e2e/                   # Specs de teste
│   │   ├── auth/              # Testes de autenticação
│   │   └── crud/              # Testes CRUD
│   ├── fixtures/              # Dados de teste
│   └── support/               # Comandos customizados
│
├── e2e/                        # Testes E2E Mobile (Detox)
│   ├── auth/                  # Testes de login mobile
│   ├── navigation/            # Testes de navegação
│   ├── gestures/              # Testes de gestos
│   └── jest.config.js         # Config Jest para Detox
│
├── example-app/                # App de exemplo para Cypress
│   ├── server.js              # Servidor Node.js
│   └── public/                # Páginas HTML
│
├── setup/                      # Setup e configurações de ambiente
│   ├── global/                # Setup global
│   ├── react/                 # Setup específico React
│   ├── integration/           # Setup para integração
│   ├── e2e/                   # Setup para E2E
│   └── mocks/                 # Mocks compartilhados (MSW)
│
├── helpers/                    # Helpers e utilitários
│   ├── unit/                  # Helpers para testes unitários
│   ├── integration/           # Helpers para integração (API, DB)
│   ├── flows/                 # FlowRunner para testes de fluxo
│   └── react/                 # Helpers para testes React
│
├── templates/                  # Templates de teste
│   ├── unit.template.ts       # Template teste unitário
│   ├── integration.template.ts # Template teste integração
│   ├── e2e.template.ts        # Template teste E2E
│   ├── flow.template.ts       # Template teste de fluxo
│   └── react.template.tsx     # Template teste React
│
├── tests/                      # Testes unitários e de integração
│   ├── unit/                  # Testes unitários (177+ testes)
│   ├── react/
│   ├── integration/
│   └── e2e/
│
├── .detoxrc.js                 # Configuração Detox (mobile)
├── cypress.config.ts           # Configuração Cypress (web)
│
└── docker/                     # Docker Compose para testes
    └── docker-compose.test.yml
```

## 🎯 Como Usar

### Teste Unitário

```typescript
import { generateTestData, expectToThrowAsync } from '@tests/helpers';

describe('MinhaFuncao', () => {
  it('deve fazer algo', () => {
    const id = generateTestData.id();
    expect(id).toBeDefined();
  });
});
```

### Teste React

```typescript
import { render, screen, renderWithUser } from '@tests/helpers/react/render-utils';
import { MeuComponente } from '@/components/MeuComponente';

describe('MeuComponente', () => {
  it('deve renderizar', () => {
    render(<MeuComponente />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('deve interagir', async () => {
    const { user } = renderWithUser(<MeuComponente />);
    await user.click(screen.getByRole('button'));
    expect(screen.getByText('Clicked!')).toBeInTheDocument();
  });
});
```

### Teste de Integração

```typescript
import { apiClient } from '@tests/helpers/integration/api-client';

describe('API: Users', () => {
  it('deve criar usuário', async () => {
    const response = await apiClient.post('/api/users', {
      name: 'Test User',
      email: 'test@example.com'
    });
    
    expect(response.status).toBe(201);
    expect(response.data).toHaveProperty('id');
  });
});
```

### Teste de Fluxo

```typescript
import { createFlow } from '@tests/helpers/flows/flow-runner';
import { flowAssertions } from '@tests/helpers/flows/assertions';

describe('Flow: Checkout', () => {
  it('deve completar compra', async () => {
    const flow = createFlow({});
    
    flow
      .addStep({
        name: 'Adicionar ao carrinho',
        action: async (ctx) => ({ ...ctx, cartId: '123' })
      })
      .addStep({
        name: 'Fazer checkout',
        action: async (ctx) => ({ ...ctx, orderId: '456' }),
        validate: async (ctx) => {
          expect(ctx.orderId).toBeDefined();
        }
      });
    
    const result = await flow.run();
    expect(result.success).toBe(true);
  });
});
```

### Teste E2E Web (Cypress)

```typescript
describe('Login', () => {
  it('deve fazer login com credenciais válidas', () => {
    // Arrange
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: { token: 'fake-jwt-token', user: { name: 'Test' } },
    }).as('loginRequest');

    // Act
    cy.visit('/login');
    cy.get('[data-testid="email-input"]').type('user@test.com');
    cy.get('[data-testid="password-input"]').type('Password123!');
    cy.get('[data-testid="login-button"]').click();

    // Assert
    cy.wait('@loginRequest');
    cy.url().should('include', '/dashboard');
  });
});
```

### Teste E2E Mobile (Detox)

```typescript
import { by, device, element, expect } from 'detox';

describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  it('deve fazer login com credenciais válidas', async () => {
    // Arrange & Act
    await element(by.id('email-input')).typeText('user@test.com');
    await element(by.id('password-input')).typeText('Password123!');
    await element(by.id('login-button')).tap();

    // Assert
    await expect(element(by.id('home-screen'))).toBeVisible();
  });
});
```

## 🐳 Docker

Para testes de integração com banco de dados real:

```bash
# Sobe os containers
docker-compose -f docker/docker-compose.test.yml up -d

# Roda testes de integração
npm run test:integration

# Para os containers
docker-compose -f docker/docker-compose.test.yml down
```

## � Configuração Mobile (Detox)

### Pré-requisitos
- **iOS:** Xcode + CocoaPods + applesimutils
- **Android:** Android Studio + SDK + Emulador

### Configurar seu app

Edite `.detoxrc.js` e altere:
```javascript
apps: {
  'ios.debug': {
    binaryPath: 'ios/build/.../SeuApp.app',  // Caminho do seu app
    build: 'xcodebuild -workspace ios/SeuApp.xcworkspace ...'
  },
}
```

### Devices disponíveis
- `ios.sim.debug` - iPhone 15 Simulator
- `ios.ipad.debug` - iPad Pro Simulator  
- `android.emu.debug` - Pixel 6 Emulator
- `android.att.debug` - Dispositivo Android conectado

## 🌐 App de Exemplo (Cypress)

Para testar o Cypress sem uma aplicação real:

```bash
# Terminal 1: Iniciar servidor de exemplo
npm run example:start

# Terminal 2: Abrir Cypress
npm run cypress:open

# Credenciais de teste:
# Email: user@test.com
# Senha: Password123!
```

## 📊 Relatórios

Os relatórios são gerados em:
- `reports/html/` - Relatório HTML do Jest
- `reports/junit/` - Relatório JUnit (CI/CD)
- `reports/playwright/` - Relatório do Playwright
- `cypress/videos/` - Vídeos dos testes Cypress
- `cypress/screenshots/` - Screenshots de falhas
- `e2e/artifacts/` - Artifacts do Detox (screenshots, vídeos, logs)

## 🔧 Customização

### Adicionar Providers React

Edite `helpers/react/render-utils.tsx`:

```typescript
const AllTheProviders = ({ children }) => {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </ThemeProvider>
  );
};
```

### Adicionar Mocks de API

Edite `setup/mocks/handlers.ts`:

```typescript
export const handlers = [
  http.get('/api/seu-endpoint', () => {
    return HttpResponse.json({ data: 'mocked' });
  }),
];
```

## 🧪 Templates Incluídos

### Testes Unitários (`tests/unit/`)
| Arquivo | Descrição | Testes |
|---------|-----------|--------|
| `example.test.ts` | Helpers e utilitários | 39 |
| `crud.test.ts` | Operações CRUD | 26 |
| `auth.test.ts` | Autenticação | 43 |
| `validation.test.ts` | Validações de formulário | 69 |

### Testes E2E Web (`cypress/e2e/`)
| Arquivo | Descrição |
|---------|-----------|
| `auth/login.cy.ts` | Login, logout, validações, acessibilidade |
| `crud/users.cy.ts` | CRUD completo com permissões |

### Testes E2E Mobile (`e2e/`)
| Arquivo | Descrição |
|---------|-----------|
| `auth/login.test.ts` | Login mobile, orientação, rede |
| `navigation/navigation.test.ts` | Tabs, stacks, deep links, modais |
| `gestures/gestures.test.ts` | Tap, swipe, pinch, drag & drop |

## ✅ Boas Práticas Seguidas

- **Padrão AAA** (Arrange, Act, Assert)
- **Happy Path primeiro** → Edge Cases → Negative Testing
- **Isolamento** de testes (mocks, intercepts)
- **data-testid** para seletores estáveis
- **TypeScript** com tipagem forte
- **Testes de acessibilidade** incluídos

## 📝 Licença

MIT
