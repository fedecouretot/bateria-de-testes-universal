/**
 * 🎯 SELETORES CRM
 * 
 * Arquivo centralizado com todos os data-testid do CRM
 * Facilita manutenção e evita strings duplicadas nos testes
 * 
 * Configure a URL no arquivo .env
 */

export const CRM_SELECTORS = {
  // ========================================
  // 🔐 LOGIN
  // ========================================
  login: {
    emailInput: '[data-testid="login-email-input"]',
    passwordInput: '[data-testid="login-password-input"]',
    rememberCheckbox: '[data-testid="remember-checkbox"]',
    submitButton: '[data-testid="forgot-password-link"]', // Nota: nome confuso no sistema
    forgotPasswordLink: '[data-testid="forgot-email-password"]',
  },

  // ========================================
  // 📋 PEDIDOS (ORDERS)
  // ========================================
  orders: {
    // Lista de pedidos
    list: {
      container: '[data-testid="orders-list"]',
      table: '[data-testid="orders-table"]',
      row: '[data-testid="order-row"]',
      newButton: '[data-testid="button-novo-pedido"]',
      searchInput: '[data-testid="orders-search"]',
      filterButton: '[data-testid="orders-filter"]',
    },
    
    // Formulário de pedido
    form: {
      container: '[data-testid="order-form"]',
      clientSelect: '[data-testid="order-client-select"]',
      clientSearch: '[data-testid="order-client-search"]',
      sellerSelect: '[data-testid="select-vendedor"]',
      sellerSearch: '[data-testid="order-seller-search"]',
      pedidoMaeSelect: '[data-testid="pedido-mae"]',
      tipoPedidoSelect: '[data-testid="tipo-de-pedido"]',
      filialSelect: '[data-testid="filial-select"]',
      safraSelect: '[data-testid="safra-select"]',
      moedaSelect: '[data-testid="moeda-select"]',
      pagamentoSelect: '[data-testid="pagamento-select"]',
      tabelaSelect: '[data-testid="tabela-select"]',
      // Novos campos (Testes 13-28)
      enderecoSelect: '[data-testid="endereco-select"]',
      ufSelect: '[data-testid="uf-select"]',
      municipioSelect: '[data-testid="municipio-select"]',
      enderecoRetornoSelect: '[data-testid="endereco-retorno-select"]',
      observacoesComerciais: '[data-testid="observacoes-comerciais"]',
      adicionarItemSelect: '[data-testid="adicionar-item-select"]',
      quantidadeSelect: '[data-testid="quantidade-select"]',
      previsaoFaturamentoInput: '[data-testid="previsao-faturamento-imput"]', // Nota: typo no sistema (imput)
      salvarSelect: '[data-testid="salvar-select"]',
      salvarPedidoSelect: '[data-testid="salvar-pedido-select"]',
      // Campos antigos mantidos
      productSelect: '[data-testid="order-product-select"]',
      quantityInput: '[data-testid="order-quantity-input"]',
      priceInput: '[data-testid="order-price-input"]',
      discountInput: '[data-testid="order-discount-input"]',
      totalLabel: '[data-testid="order-total"]',
      saveButton: '[data-testid="order-save-button"]',
      cancelButton: '[data-testid="order-cancel-button"]',
      addProductButton: '[data-testid="order-add-product"]',
      removeProductButton: '[data-testid="order-remove-product"]',
    },

    // Detalhes do pedido
    details: {
      container: '[data-testid="order-details"]',
      status: '[data-testid="order-status"]',
      editButton: '[data-testid="order-edit-button"]',
      deleteButton: '[data-testid="order-delete-button"]',
      printButton: '[data-testid="order-print-button"]',
    },
  },

  // ========================================
  // 👥 CLIENTES (CLIENTS)
  // ========================================
  clients: {
    list: {
      container: '[data-testid="clients-list"]',
      newButton: '[data-testid="new-client-button"]',
      searchInput: '[data-testid="clients-search"]',
    },
    form: {
      nameInput: '[data-testid="client-name-input"]',
      emailInput: '[data-testid="client-email-input"]',
      phoneInput: '[data-testid="client-phone-input"]',
      documentInput: '[data-testid="client-document-input"]',
      saveButton: '[data-testid="client-save-button"]',
    },
  },

  // ========================================
  // 📦 PRODUTOS (PRODUCTS)
  // ========================================
  products: {
    list: {
      container: '[data-testid="products-list"]',
      newButton: '[data-testid="new-product-button"]',
      searchInput: '[data-testid="products-search"]',
    },
    form: {
      nameInput: '[data-testid="product-name-input"]',
      codeInput: '[data-testid="product-code-input"]',
      priceInput: '[data-testid="product-price-input"]',
      stockInput: '[data-testid="product-stock-input"]',
      saveButton: '[data-testid="product-save-button"]',
    },
  },

  // ========================================
  // 🧭 NAVEGAÇÃO
  // ========================================
  navigation: {
    sidebar: '[data-testid="sidebar"]',
    menuOrders: '[data-testid="menu-orders"]',
    menuClients: '[data-testid="menu-clients"]',
    menuProducts: '[data-testid="menu-products"]',
    menuReports: '[data-testid="menu-reports"]',
    menuSettings: '[data-testid="menu-settings"]',
    userMenu: '[data-testid="user-menu"]',
    logoutButton: '[data-testid="logout-button"]',
  },

  // ========================================
  // 🔔 NOTIFICAÇÕES / ALERTAS
  // ========================================
  notifications: {
    success: '[data-testid="toast-success"]',
    error: '[data-testid="toast-error"]',
    warning: '[data-testid="toast-warning"]',
    info: '[data-testid="toast-info"]',
    closeButton: '[data-testid="toast-close"]',
  },

  // ========================================
  // 🎨 COMPONENTES COMUNS
  // ========================================
  common: {
    modal: '[data-testid="modal"]',
    modalClose: '[data-testid="modal-close"]',
    confirmButton: '[data-testid="confirm-button"]',
    cancelButton: '[data-testid="cancel-button"]',
    loadingSpinner: '[data-testid="loading-spinner"]',
    emptyState: '[data-testid="empty-state"]',
    pagination: '[data-testid="pagination"]',
    paginationNext: '[data-testid="pagination-next"]',
    paginationPrev: '[data-testid="pagination-prev"]',
  },
} as const;

// Tipo para autocomplete
export type CRMSelectors = typeof CRM_SELECTORS;

// Helper para obter seletor por path (ex: 'login.emailInput')
export function getSelector(path: string): string {
  const parts = path.split('.');
  let current: any = CRM_SELECTORS;
  
  for (const part of parts) {
    if (current[part] === undefined) {
      throw new Error(`Seletor não encontrado: ${path}`);
    }
    current = current[part];
  }
  
  return current;
}
