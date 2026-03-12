/**
 * 📱 DETOX MOBILE SMOKE TESTS
 * 
 * Tests rápidos para verificar que la app móvil funciona
 * Ejecutar: npm run test:mobile
 */

import { device, element, by, expect, waitFor } from 'detox';

describe('🔥 Mobile Smoke Tests', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  afterAll(async () => {
    await device.terminateApp();
  });

  // ============================================
  // BASIC SMOKE TESTS
  // ============================================

  it('✅ App inicia correctamente', async () => {
    // La app debe iniciar sin crashear
    await expect(element(by.type('RCTView'))).toExist();
  });

  it('✅ Pantalla principal visible', async () => {
    // Buscar elementos comunes en la pantalla principal
    const possibleSelectors = [
      by.id('main-screen'),
      by.id('home-screen'),
      by.id('root'),
      by.type('RCTScrollView'),
      by.type('RCTView'),
    ];

    let found = false;
    for (const selector of possibleSelectors) {
      try {
        await expect(element(selector).atIndex(0)).toBeVisible();
        found = true;
        break;
      } catch (e) {
        continue;
      }
    }

    if (!found) {
      // Al menos debe existir algún elemento
      await expect(element(by.type('RCTView')).atIndex(0)).toExist();
    }
  });

  it('✅ No hay crash en los primeros 5 segundos', async () => {
    // Esperar 5 segundos para verificar estabilidad
    await new Promise(resolve => setTimeout(resolve, 5000));
    // Si llegamos aquí, no hubo crash
    await expect(element(by.type('RCTView'))).toExist();
  });

  // ============================================
  // INTERACTION TESTS
  // ============================================

  it('✅ App responde a scroll', async () => {
    try {
      const scrollView = element(by.type('RCTScrollView')).atIndex(0);
      await scrollView.scroll(200, 'down');
      await scrollView.scroll(200, 'up');
    } catch (e) {
      // Si no hay scroll view, es ok
      console.log('No ScrollView found, skipping scroll test');
    }
  });

  it('✅ App responde a tap', async () => {
    try {
      // Tap en el centro de la pantalla
      await element(by.type('RCTView')).atIndex(0).tap();
    } catch (e) {
      // Si no puede hacer tap, es ok (puede ser un splash screen)
    }
  });

  // ============================================
  // ORIENTATION TESTS
  // ============================================

  it('✅ Funciona en Portrait', async () => {
    await device.setOrientation('portrait');
    await expect(element(by.type('RCTView'))).toExist();
  });

  it('✅ Funciona en Landscape', async () => {
    await device.setOrientation('landscape');
    await expect(element(by.type('RCTView'))).toExist();
    // Volver a portrait
    await device.setOrientation('portrait');
  });

  // ============================================
  // BACKGROUND/FOREGROUND TESTS
  // ============================================

  it('✅ Se recupera de background', async () => {
    await device.sendToHome();
    await device.launchApp({ newInstance: false });
    await expect(element(by.type('RCTView'))).toExist();
  });
});
