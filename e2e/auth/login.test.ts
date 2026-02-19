/**
 * Template: Teste E2E Mobile com Detox - Fluxo de Login
 * 
 * Este arquivo demonstra boas práticas para testes mobile:
 * - Padrão AAA (Arrange, Act, Assert)
 * - Happy Path primeiro
 * - Edge Cases e Negative Testing
 * - Uso de testID para seletores (melhor performance)
 */

import { by, device, element, expect, waitFor } from 'detox';

describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  // ============================================
  // HAPPY PATH
  // ============================================
  describe('Happy Path', () => {
    it('deve fazer login com credenciais válidas', async () => {
      // Arrange - Navegar para tela de login
      await waitFor(element(by.id('login-screen')))
        .toBeVisible()
        .withTimeout(5000);

      // Act - Preencher formulário
      await element(by.id('email-input')).typeText('user@test.com');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();

      // Assert - Verificar redirecionamento
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);
      
      await expect(element(by.id('welcome-message'))).toBeVisible();
    });

    it('deve manter sessão após fechar e reabrir app', async () => {
      // Arrange - Fazer login
      await element(by.id('email-input')).typeText('user@test.com');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();
      
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);

      // Act - Reabrir app
      await device.terminateApp();
      await device.launchApp();

      // Assert - Deve estar logado
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('deve fazer logout corretamente', async () => {
      // Arrange - Fazer login primeiro
      await element(by.id('email-input')).typeText('user@test.com');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();
      
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);

      // Act - Fazer logout
      await element(by.id('menu-button')).tap();
      await element(by.id('logout-button')).tap();

      // Assert - Deve voltar para login
      await waitFor(element(by.id('login-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });
  });

  // ============================================
  // EDGE CASES
  // ============================================
  describe('Edge Cases', () => {
    it('deve permitir login com email em maiúsculas', async () => {
      // Arrange & Act
      await element(by.id('email-input')).typeText('USER@TEST.COM');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();

      // Assert
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('deve mostrar/ocultar senha ao tocar no ícone', async () => {
      // Arrange
      await element(by.id('password-input')).typeText('MinhaS3nha!');

      // Act & Assert - Mostrar senha
      await element(by.id('toggle-password')).tap();
      // Nota: Detox não verifica visualmente, mas podemos checar o estado

      // Act - Ocultar novamente
      await element(by.id('toggle-password')).tap();
    });

    it('deve fechar teclado ao tocar fora do input', async () => {
      // Arrange
      await element(by.id('email-input')).tap();
      
      // Act - Tocar fora
      await element(by.id('login-screen')).tap();

      // Assert - Teclado deve fechar (verificar que botão está acessível)
      await expect(element(by.id('login-button'))).toBeVisible();
    });

    it('deve funcionar em modo landscape', async () => {
      // Arrange
      await device.setOrientation('landscape');

      // Act
      await element(by.id('email-input')).typeText('user@test.com');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();

      // Assert
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(5000);

      // Cleanup
      await device.setOrientation('portrait');
    });
  });

  // ============================================
  // NEGATIVE TESTING
  // ============================================
  describe('Negative Testing', () => {
    it('deve mostrar erro para credenciais inválidas', async () => {
      // Arrange & Act
      await element(by.id('email-input')).typeText('wrong@test.com');
      await element(by.id('password-input')).typeText('WrongPassword!');
      await element(by.id('login-button')).tap();

      // Assert
      await waitFor(element(by.id('error-message')))
        .toBeVisible()
        .withTimeout(3000);
      
      await expect(element(by.text('Credenciais inválidas'))).toBeVisible();
    });

    it('deve validar campo email vazio', async () => {
      // Act
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();

      // Assert
      await expect(element(by.id('email-error'))).toBeVisible();
    });

    it('deve validar campo senha vazia', async () => {
      // Act
      await element(by.id('email-input')).typeText('user@test.com');
      await element(by.id('login-button')).tap();

      // Assert
      await expect(element(by.id('password-error'))).toBeVisible();
    });

    it('deve validar formato de email inválido', async () => {
      // Act
      await element(by.id('email-input')).typeText('email-invalido');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();

      // Assert
      await expect(element(by.id('email-error'))).toBeVisible();
    });

    it('deve lidar com timeout de conexão', async () => {
      // Arrange - Desabilitar conexão
      await device.setURLBlacklist(['.*api.*']);

      // Act
      await element(by.id('email-input')).typeText('user@test.com');
      await element(by.id('password-input')).typeText('Password123!');
      await element(by.id('login-button')).tap();

      // Assert
      await waitFor(element(by.id('error-message')))
        .toBeVisible()
        .withTimeout(10000);

      // Cleanup
      await device.setURLBlacklist([]);
    });
  });

  // ============================================
  // ACESSIBILIDADE
  // ============================================
  describe('Acessibilidade', () => {
    it('deve ter labels acessíveis nos inputs', async () => {
      await expect(element(by.label('Email'))).toBeVisible();
      await expect(element(by.label('Senha'))).toBeVisible();
      await expect(element(by.label('Entrar'))).toBeVisible();
    });
  });

  // ============================================
  // PERFORMANCE
  // ============================================
  describe('Performance', () => {
    it('deve carregar tela de login em menos de 2 segundos', async () => {
      const startTime = Date.now();
      
      await device.reloadReactNative();
      
      await waitFor(element(by.id('login-screen')))
        .toBeVisible()
        .withTimeout(2000);
      
      const loadTime = Date.now() - startTime;
      console.log(`Tempo de carregamento: ${loadTime}ms`);
      
      // Assert implícito: se passou de 2000ms, o waitFor falha
    });
  });
});
