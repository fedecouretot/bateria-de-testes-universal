/**
 * Template: Teste E2E Mobile com Detox - Gestos e Interações
 * 
 * Testes de gestos touch, swipe, pinch, etc.
 * 
 * Boas práticas seguidas:
 * - Padrão AAA (Arrange, Act, Assert) em todos os testes
 * - Happy Path primeiro
 * - Edge Cases e Negative Testing
 * - Seletores estáveis com testID
 */

import { by, device, element, expect, waitFor } from 'detox';

describe('Gestures & Interactions', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  // ============================================
  // GESTOS BÁSICOS - HAPPY PATH
  // ============================================
  describe('Basic Gestures', () => {
    it('deve detectar tap simples', async () => {
      // Arrange
      const tapArea = element(by.id('tap-area'));

      // Act
      await tapArea.tap();

      // Assert
      await expect(element(by.text('Tap detectado!'))).toBeVisible();
    });

    it('deve detectar tap duplo', async () => {
      // Arrange
      const doubleTapArea = element(by.id('double-tap-area'));

      // Act
      await doubleTapArea.multiTap(2);

      // Assert
      await expect(element(by.text('Double tap!'))).toBeVisible();
    });

    it('deve detectar long press', async () => {
      // Arrange
      const longPressArea = element(by.id('long-press-area'));

      // Act
      await longPressArea.longPress();

      // Assert
      await expect(element(by.id('context-menu'))).toBeVisible();
    });

    it('deve detectar long press com duração específica', async () => {
      // Arrange
      const longPressArea = element(by.id('long-press-area'));
      const holdDuration = 2000;

      // Act
      await longPressArea.longPress(holdDuration);

      // Assert
      await expect(element(by.text('Long press 2s!'))).toBeVisible();
    });
  });

  // ============================================
  // SWIPE - HAPPY PATH
  // ============================================
  describe('Swipe Gestures', () => {
    it('deve fazer swipe para esquerda (deletar)', async () => {
      // Arrange
      const swipeableItem = element(by.id('swipeable-item-0'));

      // Act
      await swipeableItem.swipe('left');

      // Assert
      await expect(element(by.id('delete-action'))).toBeVisible();
    });

    it('deve fazer swipe para direita (arquivar)', async () => {
      // Arrange
      const swipeableItem = element(by.id('swipeable-item-0'));

      // Act
      await swipeableItem.swipe('right');

      // Assert
      await expect(element(by.id('archive-action'))).toBeVisible();
    });

    it('deve fazer swipe completo para deletar', async () => {
      // Arrange
      const swipeableItem = element(by.id('swipeable-item-0'));

      // Act
      await swipeableItem.swipe('left', 'fast', 0.9);

      // Assert - Item deve ser removido
      await waitFor(element(by.id('swipeable-item-0')))
        .not.toBeVisible()
        .withTimeout(2000);
    });

    it('deve navegar entre páginas com swipe', async () => {
      // Arrange
      const pager = element(by.id('pager'));
      await expect(element(by.id('page-1'))).toBeVisible();

      // Act - Swipe para próxima página
      await pager.swipe('left');

      // Assert
      await expect(element(by.id('page-2'))).toBeVisible();

      // Act - Swipe para página anterior
      await pager.swipe('right');

      // Assert
      await expect(element(by.id('page-1'))).toBeVisible();
    });
  });

  // ============================================
  // PINCH (ZOOM) - HAPPY PATH
  // ============================================
  describe('Pinch Gestures', () => {
    it('deve fazer zoom in com pinch out', async () => {
      // Arrange
      const zoomableImage = element(by.id('zoomable-image'));
      const zoomFactor = 1.5;

      // Act
      await zoomableImage.pinch(zoomFactor);

      // Assert
      await expect(element(by.id('zoom-indicator'))).toHaveText('150%');
    });

    it('deve fazer zoom out com pinch in', async () => {
      // Arrange
      const zoomableImage = element(by.id('zoomable-image'));

      // Act - Primeiro fazer zoom in
      await zoomableImage.pinch(2);

      // Act - Depois zoom out
      await zoomableImage.pinch(0.5);

      // Assert
      await expect(element(by.id('zoom-indicator'))).toHaveText('100%');
    });
  });

  // ============================================
  // DRAG & DROP - HAPPY PATH
  // ============================================
  describe('Drag & Drop', () => {
    it('deve arrastar item para nova posição', async () => {
      // Arrange
      const draggableItem = element(by.id('draggable-item'));
      const dropZone = element(by.id('drop-zone'));

      // Act
      await draggableItem.longPressAndDrag(
        1000, // Duração do long press
        0.5,  // normalizedStartPointX
        0.5,  // normalizedStartPointY
        dropZone,
        0.5,  // normalizedEndPointX
        0.5,  // normalizedEndPointY
        'fast',
        0     // holdDuration
      );

      // Assert
      await expect(element(by.id('drop-success'))).toBeVisible();
    });

    it('deve reordenar lista com drag', async () => {
      // Arrange
      const sourceHandle = element(by.id('reorder-handle-0'));
      const targetHandle = element(by.id('reorder-handle-2'));
      
      // Verificar ordem inicial
      await expect(element(by.id('list-item-0'))).toHaveText('Item A');

      // Act
      await sourceHandle.longPressAndDrag(
        500,
        0.5, 0.5,
        targetHandle,
        0.5, 0.5,
        'slow',
        0
      );

      // Assert - Verificar que a ordem mudou
      await expect(element(by.id('list-item-0'))).not.toHaveText('Item A');
      await expect(element(by.id('reorder-success'))).toBeVisible();
    });
  });

  // ============================================
  // FORMULÁRIOS - HAPPY PATH
  // ============================================
  describe('Form Interactions', () => {
    it('deve digitar texto no input', async () => {
      // Arrange
      const textInput = element(by.id('text-input'));
      const testText = 'Hello World';

      // Act
      await textInput.typeText(testText);

      // Assert
      await expect(textInput).toHaveText(testText);
    });

    it('deve limpar e substituir texto', async () => {
      // Arrange
      const textInput = element(by.id('text-input'));
      const oldText = 'Texto antigo';
      const newText = 'Texto novo';

      // Act
      await textInput.typeText(oldText);
      await textInput.clearText();
      await textInput.typeText(newText);

      // Assert
      await expect(textInput).toHaveText(newText);
    });

    it('deve substituir texto diretamente', async () => {
      // Arrange
      const textInput = element(by.id('text-input'));
      const originalText = 'Texto antigo';
      const replacementText = 'Texto substituído';

      // Act
      await textInput.typeText(originalText);
      await textInput.replaceText(replacementText);

      // Assert
      await expect(textInput).toHaveText(replacementText);
    });

    it('deve selecionar opção no picker', async () => {
      // Arrange
      const picker = element(by.id('picker'));
      const optionToSelect = 'Opção 2';

      // Act
      await picker.tap();
      await element(by.text(optionToSelect)).tap();

      // Assert
      await expect(element(by.id('picker-value'))).toHaveText(optionToSelect);
    });

    it('deve toggle switch', async () => {
      // Arrange
      const switchElement = element(by.id('switch'));

      // Act - Ligar
      await switchElement.tap();

      // Assert
      await expect(switchElement).toHaveToggleValue(true);

      // Act - Desligar
      await switchElement.tap();

      // Assert
      await expect(switchElement).toHaveToggleValue(false);
    });

    it('deve ajustar slider', async () => {
      // Arrange
      const slider = element(by.id('slider'));
      const targetPosition = 0.75;

      // Act
      await slider.adjustSliderToPosition(targetPosition);

      // Assert
      await expect(element(by.id('slider-value'))).toHaveText('75%');
    });
  });

  // ============================================
  // TECLADO - HAPPY PATH
  // ============================================
  describe('Keyboard Interactions', () => {
    it('deve submeter formulário com tecla Done', async () => {
      // Arrange
      const searchInput = element(by.id('search-input'));
      const searchQuery = 'query';

      // Act
      await searchInput.typeText(searchQuery);
      await searchInput.tapReturnKey();

      // Assert
      await expect(element(by.id('search-results'))).toBeVisible();
    });

    it('deve ir para próximo campo com Tab/Next', async () => {
      // Arrange
      const field1 = element(by.id('field-1'));
      const field2 = element(by.id('field-2'));
      const value1 = 'valor 1';
      const value2 = 'valor 2';

      // Act
      await field1.typeText(value1);
      await field1.tapReturnKey();
      await field2.typeText(value2);

      // Assert
      await expect(field2).toHaveText(value2);
    });
  });

  // ============================================
  // EDGE CASES
  // ============================================
  describe('Edge Cases', () => {
    it('deve cancelar swipe se não completar o gesto', async () => {
      // Arrange
      const swipeableItem = element(by.id('swipeable-item-0'));

      // Act - Swipe parcial (apenas 20%)
      await swipeableItem.swipe('left', 'slow', 0.2);

      // Assert - Ação não deve aparecer
      await expect(element(by.id('delete-action'))).not.toBeVisible();
      await expect(swipeableItem).toBeVisible();
    });

    it('deve limitar zoom ao máximo permitido', async () => {
      // Arrange
      const zoomableImage = element(by.id('zoomable-image'));
      const extremeZoom = 10; // Tentar zoom muito alto

      // Act
      await zoomableImage.pinch(extremeZoom);

      // Assert - Deve respeitar limite máximo (ex: 300%)
      await expect(element(by.id('zoom-indicator'))).toHaveText('300%');
    });

    it('deve limitar zoom ao mínimo permitido', async () => {
      // Arrange
      const zoomableImage = element(by.id('zoomable-image'));
      const extremeZoomOut = 0.1; // Tentar zoom muito baixo

      // Act
      await zoomableImage.pinch(extremeZoomOut);

      // Assert - Deve respeitar limite mínimo (ex: 50%)
      await expect(element(by.id('zoom-indicator'))).toHaveText('50%');
    });

    it('deve manter estado após rotação de tela', async () => {
      // Arrange
      const textInput = element(by.id('text-input'));
      const testText = 'Texto que deve persistir';
      await textInput.typeText(testText);

      // Act - Rotacionar tela
      await device.setOrientation('landscape');

      // Assert
      await expect(textInput).toHaveText(testText);

      // Cleanup
      await device.setOrientation('portrait');
    });

    it('deve tratar texto muito longo no input', async () => {
      // Arrange
      const textInput = element(by.id('text-input'));
      const longText = 'A'.repeat(1000); // 1000 caracteres

      // Act
      await textInput.typeText(longText);

      // Assert - Input deve aceitar ou truncar graciosamente
      await expect(textInput).toBeVisible();
    });
  });

  // ============================================
  // NEGATIVE TESTING
  // ============================================
  describe('Negative Testing', () => {
    it('não deve permitir swipe em item bloqueado', async () => {
      // Arrange
      const lockedItem = element(by.id('locked-item'));

      // Act
      await lockedItem.swipe('left');

      // Assert - Ação de delete não deve aparecer
      await expect(element(by.id('delete-action'))).not.toBeVisible();
    });

    it('não deve permitir drag em item não arrastável', async () => {
      // Arrange
      const staticItem = element(by.id('static-item'));
      const dropZone = element(by.id('drop-zone'));

      // Act
      await staticItem.longPressAndDrag(
        1000,
        0.5, 0.5,
        dropZone,
        0.5, 0.5,
        'fast',
        0
      );

      // Assert - Drop não deve ser bem sucedido
      await expect(element(by.id('drop-success'))).not.toBeVisible();
    });

    it('não deve aceitar input em campo desabilitado', async () => {
      // Arrange
      const disabledInput = element(by.id('disabled-input'));

      // Act & Assert - Deve lançar erro ou não permitir interação
      await expect(disabledInput).toHaveText(''); // Deve estar vazio
    });

    it('não deve permitir valor inválido no slider', async () => {
      // Arrange
      const slider = element(by.id('slider'));

      // Act - Tentar ajustar para posição inválida
      await slider.adjustSliderToPosition(1.5); // > 1.0

      // Assert - Deve ajustar para o máximo permitido
      await expect(element(by.id('slider-value'))).toHaveText('100%');
    });

    it('deve ignorar gestos durante loading', async () => {
      // Arrange - Simular estado de loading
      await element(by.id('trigger-loading')).tap();
      const button = element(by.id('action-button'));

      // Act
      await button.tap();

      // Assert - Ação não deve ser executada durante loading
      await expect(element(by.id('action-result'))).not.toBeVisible();

      // Cleanup - Aguardar loading terminar
      await waitFor(element(by.id('loading-indicator')))
        .not.toBeVisible()
        .withTimeout(5000);
    });
  });

  // ============================================
  // ACESSIBILIDADE
  // ============================================
  describe('Accessibility', () => {
    it('deve ter labels acessíveis em todos os elementos interativos', async () => {
      // Assert
      await expect(element(by.label('Área de toque'))).toBeVisible();
      await expect(element(by.label('Campo de texto'))).toBeVisible();
      await expect(element(by.label('Alternar opção'))).toBeVisible();
    });

    it('deve anunciar feedback de ações para leitores de tela', async () => {
      // Arrange
      const tapArea = element(by.id('tap-area'));

      // Act
      await tapArea.tap();

      // Assert - Verificar que feedback acessível existe
      await expect(element(by.label('Toque detectado com sucesso'))).toBeVisible();
    });
  });
});
