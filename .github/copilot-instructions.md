# Copilot Instructions - Bateria de Testes Universal

## 📋 Padrões do Relatório PDF

### Estrutura do Relatório
O relatório PDF segue esta estrutura fixa:
1. **Página 1 - Capa**: Assinatura, título, URL, data, score, resumo executivo
2. **Página 2 - Detalhes Smoke Tests**: Tabela com resultados
3. **Página 3 - Detalhes Testes de Autenticação**: Tabela com resultados
4. **Página 4 - Visualização**: Gráficos de pizza e barras
5. **Página 5 - Sobre os Testes**: Explicação detalhada dos testes

### Regras da Tabela "Detalhes - Testes de Autenticação"

**IMPORTANTE**: Na coluna "Teste" da tabela de autenticação, **NUNCA utilize emojis**.

✅ Correto:
- "Detecção de Formulário"
- "Inválido + Inválida"
- "Inválido + Válida"
- "Válido + Inválida"
- "Válido + Válida"
- "Persistência de Sessão"
- "Modo Claro/Escuro"
- "Logout"

❌ Incorreto:
- "🔍 Detecção de Formulário"
- "❌👤 + ❌🔑 Inválido + Inválida"
- "🔄 Persistência de Sessão"

### Regras da Coluna "Status"
- Use apenas: `✓` para passou, `✗` para falhou
- Aplique classes CSS: `status-passed` ou `status-failed`

### Cores do Score
- Verde (#10b981): Score >= 80%
- Amarelo (#f59e0b): Score 60-79%
- Vermelho (#ef4444): Score < 60%

### Assinatura (Capa)
- Personalize com seu nome e cargo
- Cor do texto: Preto (#000000)

### Idioma
- Todo o relatório deve estar em **Português do Brasil (pt-BR)**
- Datas no formato: "sexta-feira, 27 de fevereiro de 2026 às 12:00:00"

## 🧪 Padrões dos Testes

### Smoke Tests (11 testes)
1. Carregamento (HTTP 200)
2. Possui Título
3. Body Visível
4. Sem Erros JS
5. HTTPS Ativo
6. Tempo de Carga
7. Responsivo Mobile
8. LocalStorage
9. SessionStorage
10. Cookies
11. Persistência Refresh

### Authentication Tests (8 testes)
1. Detecção de Formulário
2. Credenciais Inválidas + Senha Inválida
3. Credenciais Inválidas + Senha Válida
4. Credenciais Válidas + Senha Inválida
5. Credenciais Válidas + Senha Válida
6. Persistência de Sessão
7. Modo Claro/Escuro (pula automaticamente se não existir no sistema)
8. Logout (SEMPRE executa - nunca pular)

### Orders Tests (28 testes)
Fluxo completo de criação de pedido em sistema CRM:
1-3. Login, acesso à tela de pedidos, abrir formulário
4-12. Seleção de vendedor, pedido mãe, tipo, filial, safra, moeda, pagamento, tabela, cliente
13-16. Endereço, UF, município, endereço retorno
17-18. Observações, adicionar item
19-22. Produto, quantidade, unidade, previsão faturamento
23-24. Salvar item, salvar pedido
25-28. Tratar bloqueio, validar sucesso, navegar pré-pedidos, validar cliente na lista

## 🔧 Opções de Linha de Comando

### Opções Obrigatórias
- `--url=<URL>` - URL do sistema a testar
- `--user=<email>` - Email/usuário para login
- `--pass=<senha>` - Senha para login

### Seleção de Testes
- `--smoke` - Executa APENAS Smoke Tests
- `--auth` - Executa APENAS Testes de Autenticação
- `--orders` - Executa APENAS Testes de Pedidos (CRM)
- `--all` ou `--todos` - Executa TODOS os testes

### Opções de Configuração
- `--headed` - Mostra o navegador durante execução (útil para debug)
- `--no-theme` - Força pular teste de modo claro/escuro
- `--direct-logout` - Usa logout direto (botão visível) ao invés de abrir menu

### Comportamento Automático
- **Modo Claro/Escuro**: Se o sistema não possui toggle de tema, o teste é pulado automaticamente
- **Logout**: SEMPRE executa. Use `--direct-logout` se o botão estiver visível sem precisar abrir menu

### Exemplos de Uso
```bash
# Apenas Smoke Tests
npm run test:smoke -- --url=https://google.com

# Apenas Auth Tests
npm run test:auth -- --url=https://seu-app.com --user=seu_email@exemplo.com --pass=sua_senha --headed

# Apenas Orders Tests (CRM)
npm run test:orders -- --url=https://seu-crm.com/orders --user=seu_email@exemplo.com --pass=sua_senha --headed

# TODOS os testes
npm run test:todos -- --url=https://seu-app.com --user=seu_email@exemplo.com --pass=sua_senha
```

## ⚙️ Configuração do Cypress

### Variáveis de Ambiente (.env)
**IMPORTANTE**: Credenciais sensíveis NUNCA devem ser hardcoded no código. Use o arquivo `.env`:

```bash
# .env (NÃO commitar - já está no .gitignore)
CYPRESS_BASE_URL=https://seu-sistema.exemplo.com
CYPRESS_TEST_USER=seu_email@exemplo.com
CYPRESS_TEST_PASS=sua_senha
```

Para novos desenvolvedores: copie `.env.example` para `.env` e preencha suas credenciais.

No código, use sempre `Cypress.env()` sem valores default:
```typescript
// ✅ Correto - credenciais do .env
const testUser = Cypress.env('TEST_USER');
const testPass = Cypress.env('TEST_PASS');

// ❌ Incorreto - credenciais expostas no código
const testUser = Cypress.env('TEST_USER') || 'email@exemplo.com';
```

### baseUrl
**IMPORTANTE**: O `baseUrl` no arquivo `cypress.config.ts` deve apontar para a URL do sistema a ser testado.

```typescript
// cypress.config.ts
export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL,
  },
});
```

### Seletores React-Select
Para selecionar opções em componentes React-Select, usar o seletor `[id*="option"]`:

```typescript
// ✅ Correto - funciona
cy.get('[data-select-id="vendedor"]').click();
cy.wait(1000);
cy.get('[id*="option"]').first().click();

// ❌ Incorreto - não encontra elementos
cy.get('[class*="react-select__option"]').first().click();
```

### Arquivos Cypress
- `cypress.config.ts` - Configuração principal do Cypress
- `cypress/e2e/CRM/Orders/*.cy.js` - Testes de pedidos
- `cypress/support/e2e.ts` - Arquivo de suporte com comandos customizados

## 🎨 CSS - Card do Título (Capa)
```css
.cover-header {
  text-align: center;
  padding: 2rem;
  background: #e8eef7;  /* Cor sólida, sem gradiente */
  border-radius: 16px;
  margin-bottom: 2rem;
}
```

## 📁 Estrutura de Arquivos Principais
- `cli/run-tests.ts` - Interface de linha de comando
- `tests/smoke/smoke.test.ts` - Testes de smoke
- `tests/auth/auth.test.ts` - Testes de autenticação
- `tests/orders/orders.test.ts` - Testes de pedidos (CRM)
- `reports/report-generator.ts` - Geração do relatório HTML/PDF
- `configs/selectors/crm-selectors.ts` - Seletores data-testid do CRM

## 🎯 Seletores CRM (data-testid)

**IMPORTANTE**: Sempre usar `data-testid` para selecionar elementos no CRM.

### Login
| Elemento | data-testid |
|----------|-------------|
| Email | `login-email-input` |
| Senha | `login-password-input` |
| Remember | `remember-checkbox` |
| Entrar | `forgot-password-link` |
| Esqueci senha | `forgot-email-password` |

### Pedidos (Orders)
| Elemento | data-testid |
|----------|-------------|
| Lista | `orders-list` |
| Tabela | `orders-table` |
| Novo Pedido | `button-novo-pedido` |
| Busca | `orders-search` |
| Cliente Select | `order-client-select` |
| Produto Select | `order-product-select` |
| Quantidade | `order-quantity-input` |
| Salvar | `order-save-button` |
| Cancelar | `order-cancel-button` |

### Navegação
| Elemento | data-testid |
|----------|-------------|
| Sidebar | `sidebar` |
| Menu Pedidos | `menu-orders` |
| Menu Clientes | `menu-clients` |
| Menu Produtos | `menu-products` |
| User Menu | `user-menu` |
| Logout | `logout-button` |

### Notificações
| Elemento | data-testid |
|----------|-------------|
| Sucesso | `toast-success` |
| Erro | `toast-error` |
| Warning | `toast-warning` |
| Info | `toast-info` |

### Como usar nos testes
```typescript
import { CRM_SELECTORS } from '../../configs/selectors/crm-selectors';

// Exemplo
await page.click(CRM_SELECTORS.login.submitButton);
await page.fill(CRM_SELECTORS.login.emailInput, 'user@email.com');
```
