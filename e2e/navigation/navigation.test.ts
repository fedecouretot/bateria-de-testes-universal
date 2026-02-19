/**
 * Template: Teste E2E Mobile com Detox - Navegação
 * 
 * Testes de navegação entre telas e comportamentos do app
 */

import { by, device, element, expect, waitFor } from 'detox';

describe('Navigation', () => {
  beforeAll(async () => {
    await device.launchApp();
    // Login para acessar telas protegidas
    await element(by.id('email-input')).typeText('user@test.com');
    await element(by.id('password-input')).typeText('Password123!');
    await element(by.id('login-button')).tap();
    await waitFor(element(by.id('home-screen'))).toBeVisible().withTimeout(5000);
  });

  beforeEach(async () => {
    // Voltar para home antes de cada teste
    try {
      await element(by.id('home-tab')).tap();
    } catch {
      // Já está na home
    }
  });

  // ============================================
  // NAVEGAÇÃO POR TABS
  // ============================================
  describe('Tab Navigation', () => {
    it('deve navegar para aba Home', async () => {
      await element(by.id('home-tab')).tap();
      await expect(element(by.id('home-screen'))).toBeVisible();
    });

    it('deve navegar para aba Perfil', async () => {
      await element(by.id('profile-tab')).tap();
      await expect(element(by.id('profile-screen'))).toBeVisible();
    });

    it('deve navegar para aba Configurações', async () => {
      await element(by.id('settings-tab')).tap();
      await expect(element(by.id('settings-screen'))).toBeVisible();
    });

    it('deve manter estado da tab ao voltar', async () => {
      // Arrange - Ir para perfil e scrollar
      await element(by.id('profile-tab')).tap();
      await element(by.id('profile-scroll')).scroll(200, 'down');

      // Act - Mudar de tab e voltar
      await element(by.id('home-tab')).tap();
      await element(by.id('profile-tab')).tap();

      // Assert - Estado deve ser mantido
      await expect(element(by.id('profile-screen'))).toBeVisible();
    });
  });

  // ============================================
  // NAVEGAÇÃO POR STACK
  // ============================================
  describe('Stack Navigation', () => {
    it('deve abrir tela de detalhes', async () => {
      // Act
      await element(by.id('item-0')).tap();

      // Assert
      await waitFor(element(by.id('details-screen')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('deve voltar com botão back', async () => {
      // Arrange
      await element(by.id('item-0')).tap();
      await waitFor(element(by.id('details-screen'))).toBeVisible().withTimeout(3000);

      // Act
      await element(by.id('back-button')).tap();

      // Assert
      await expect(element(by.id('home-screen'))).toBeVisible();
    });

    it('deve voltar com gesto de swipe (iOS)', async () => {
      // Skip em Android
      if (device.getPlatform() === 'android') {
        return;
      }

      // Arrange
      await element(by.id('item-0')).tap();
      await waitFor(element(by.id('details-screen'))).toBeVisible().withTimeout(3000);

      // Act - Swipe da esquerda para direita
      await element(by.id('details-screen')).swipe('right', 'fast', 0.9);

      // Assert
      await expect(element(by.id('home-screen'))).toBeVisible();
    });

    it('deve voltar com botão físico back (Android)', async () => {
      // Skip em iOS
      if (device.getPlatform() === 'ios') {
        return;
      }

      // Arrange
      await element(by.id('item-0')).tap();
      await waitFor(element(by.id('details-screen'))).toBeVisible().withTimeout(3000);

      // Act
      await device.pressBack();

      // Assert
      await expect(element(by.id('home-screen'))).toBeVisible();
    });
  });

  // ============================================
  // DEEP LINKING
  // ============================================
  describe('Deep Linking', () => {
    it('deve abrir tela específica via deep link', async () => {
      // Act
      await device.openURL({ url: 'myapp://profile' });

      // Assert
      await waitFor(element(by.id('profile-screen')))
        .toBeVisible()
        .withTimeout(3000);
    });

    it('deve abrir item específico via deep link', async () => {
      // Act
      await device.openURL({ url: 'myapp://item/123' });

      // Assert
      await waitFor(element(by.id('details-screen')))
        .toBeVisible()
        .withTimeout(3000);
    });
  });

  // ============================================
  // MODAIS
  // ============================================
  describe('Modals', () => {
    it('deve abrir modal de confirmação', async () => {
      // Act
      await element(by.id('delete-button')).tap();

      // Assert
      await expect(element(by.id('confirm-modal'))).toBeVisible();
    });

    it('deve fechar modal ao cancelar', async () => {
      // Arrange
      await element(by.id('delete-button')).tap();
      await expect(element(by.id('confirm-modal'))).toBeVisible();

      // Act
      await element(by.id('cancel-button')).tap();

      // Assert
      await expect(element(by.id('confirm-modal'))).not.toBeVisible();
    });

    it('deve fechar modal ao tocar fora (iOS)', async () => {
      if (device.getPlatform() === 'android') {
        return;
      }

      // Arrange
      await element(by.id('delete-button')).tap();
      await expect(element(by.id('confirm-modal'))).toBeVisible();

      // Act - Tocar no backdrop
      await element(by.id('modal-backdrop')).tap();

      // Assert
      await expect(element(by.id('confirm-modal'))).not.toBeVisible();
    });
  });

  // ============================================
  // SCROLL E LISTS
  // ============================================
  describe('Scroll & Lists', () => {
    it('deve fazer scroll até o final da lista', async () => {
      // Act
      await element(by.id('items-list')).scrollTo('bottom');

      // Assert
      await expect(element(by.id('list-footer'))).toBeVisible();
    });

    it('deve fazer pull to refresh', async () => {
      // Act
      await element(by.id('items-list')).swipe('down', 'slow', 0.5, 0.5);

      // Assert - Loading indicator deve aparecer
      await waitFor(element(by.id('refresh-indicator')))
        .toBeVisible()
        .withTimeout(1000);
      
      // Esperar refresh completar
      await waitFor(element(by.id('refresh-indicator')))
        .not.toBeVisible()
        .withTimeout(5000);
    });

    it('deve scrollar até item específico', async () => {
      // Act
      await waitFor(element(by.id('item-50')))
        .toBeVisible()
        .whileElement(by.id('items-list'))
        .scroll(100, 'down');

      // Assert
      await expect(element(by.id('item-50'))).toBeVisible();
    });
  });
});
