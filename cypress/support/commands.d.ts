/// <reference types="cypress" />

/**
 * Declarações de tipos para comandos customizados do Cypress
 */

declare namespace Cypress {
  interface Chainable {
    /**
     * Login via API (rápido, sem UI)
     * @param email - Email do usuário
     * @param password - Senha do usuário
     */
    login(email?: string, password?: string): Chainable<void>;

    /**
     * Login via UI (simulando interação real)
     * @param email - Email do usuário
     * @param password - Senha do usuário
     */
    loginUI(email: string, password: string): Chainable<void>;

    /**
     * Logout e limpar sessão
     */
    logout(): Chainable<void>;

    /**
     * Mock de endpoint da API
     * @param method - Método HTTP
     * @param url - URL do endpoint
     * @param response - Resposta mockada
     * @param statusCode - Código de status HTTP
     */
    mockApi(
      method: string,
      url: string,
      response: Record<string, unknown>,
      statusCode?: number
    ): Chainable<void>;

    /**
     * Aguardar carregamento completo da página
     */
    waitForPageLoad(): Chainable<void>;

    /**
     * Preencher formulário com dados
     * @param data - Objeto com seletores e valores
     */
    fillForm(data: Record<string, string>): Chainable<void>;

    /**
     * Verificar toast/notificação
     * @param message - Mensagem esperada
     * @param type - Tipo do toast (success, error, warning, info)
     */
    shouldShowToast(message: string, type?: 'success' | 'error' | 'warning' | 'info'): Chainable<void>;

    /**
     * Tirar screenshot com timestamp
     * @param name - Nome do screenshot
     */
    takeScreenshot(name: string): Chainable<void>;

    /**
     * Verificar se elemento está visível e habilitado
     * @param selector - Seletor do elemento
     */
    shouldBeClickable(selector: string): Chainable<void>;

    /**
     * Drag and drop entre elementos
     * @param sourceSelector - Seletor do elemento de origem
     * @param targetSelector - Seletor do elemento de destino
     */
    dragAndDrop(sourceSelector: string, targetSelector: string): Chainable<void>;
  }
}
