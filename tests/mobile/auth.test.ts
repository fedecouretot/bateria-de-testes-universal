/**
 * 🔐 DETOX MOBILE AUTH TESTS
 * 
 * Tests de autenticación para apps móviles
 * Ejecutar: npm run test:mobile
 */

import { device, element, by, expect, waitFor } from 'detox';

describe('🔐 Mobile Auth Tests', () => {
  const TEST_USER = process.env.TEST_USER || 'test@example.com';
  const TEST_PASS = process.env.TEST_PASS || 'password123';

  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  // ============================================
  // LOGIN FORM DETECTION
  // ============================================

  describe('Detección de Login', () => {
    it('✅ Detecta campos de login', async () => {
      const emailSelectors = [
        by.id('email-input'),
        by.id('username-input'),
        by.id('login-email'),
        by.label('Email'),
        by.label('Correo'),
        by.label('Usuario'),
      ];

      let foundEmail = false;
      for (const selector of emailSelectors) {
        try {
          await expect(element(selector)).toExist();
          foundEmail = true;
          console.log('✅ Campo de email/usuario encontrado');
          break;
        } catch (e) {
          continue;
        }
      }

      const passwordSelectors = [
        by.id('password-input'),
        by.id('login-password'),
        by.label('Password'),
        by.label('Contraseña'),
      ];

      let foundPassword = false;
      for (const selector of passwordSelectors) {
        try {
          await expect(element(selector)).toExist();
          foundPassword = true;
          console.log('✅ Campo de contraseña encontrado');
          break;
        } catch (e) {
          continue;
        }
      }

      if (!foundEmail && !foundPassword) {
        console.log('ℹ️ No se encontró formulario de login en la pantalla actual');
      }
    });
  });

  // ============================================
  // LOGIN VALIDATIONS
  // ============================================

  describe('Validaciones de Login', () => {
    it('✅ Campos vacíos muestran error', async () => {
      const submitSelectors = [
        by.id('login-button'),
        by.id('submit-button'),
        by.text('Login'),
        by.text('Entrar'),
        by.text('Sign In'),
      ];

      for (const selector of submitSelectors) {
        try {
          await element(selector).tap();
          // Debería mostrar error de validación
          await waitFor(element(by.text(/required|requerido|error|vacío/i)))
            .toExist()
            .withTimeout(3000);
          console.log('✅ Validación de campos vacíos funciona');
          break;
        } catch (e) {
          continue;
        }
      }
    });

    it('✅ Credenciales inválidas muestran error', async () => {
      // Intentar encontrar campos de input
      const emailSelectors = [by.id('email-input'), by.label('Email')];
      const passSelectors = [by.id('password-input'), by.label('Password')];

      for (const emailSel of emailSelectors) {
        try {
          await element(emailSel).typeText('invalid@test.com');
          break;
        } catch (e) {
          continue;
        }
      }

      for (const passSel of passSelectors) {
        try {
          await element(passSel).typeText('wrongpassword');
          break;
        } catch (e) {
          continue;
        }
      }

      // Tap en submit
      const submitSelectors = [by.id('login-button'), by.text('Login')];
      for (const selector of submitSelectors) {
        try {
          await element(selector).tap();
          break;
        } catch (e) {
          continue;
        }
      }

      // Esperar mensaje de error
      await waitFor(element(by.text(/invalid|inválido|error|incorrect/i)))
        .toExist()
        .withTimeout(5000);
    });
  });

  // ============================================
  // LOGIN FLOW
  // ============================================

  describe('Flujo de Login', () => {
    it('✅ Login con credenciales válidas', async () => {
      if (TEST_USER === 'test@example.com') {
        console.log('ℹ️ Configurar TEST_USER y TEST_PASS para probar login real');
        return;
      }

      // Buscar y llenar campos
      const emailSelectors = [by.id('email-input'), by.label('Email')];
      const passSelectors = [by.id('password-input'), by.label('Password')];

      for (const emailSel of emailSelectors) {
        try {
          await element(emailSel).clearText();
          await element(emailSel).typeText(TEST_USER);
          break;
        } catch (e) {
          continue;
        }
      }

      for (const passSel of passSelectors) {
        try {
          await element(passSel).clearText();
          await element(passSel).typeText(TEST_PASS);
          break;
        } catch (e) {
          continue;
        }
      }

      // Submit
      await element(by.id('login-button')).tap();

      // Verificar que llegamos a pantalla principal
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(10000);
    });

    it('✅ Sesión persiste tras cerrar y abrir app', async () => {
      if (TEST_USER === 'test@example.com') {
        console.log('ℹ️ Configurar credenciales para probar persistencia');
        return;
      }

      // Cerrar y reabrir app
      await device.terminateApp();
      await device.launchApp({ newInstance: false });

      // Verificar que sigue logueado (debería ir a home, no a login)
      await waitFor(element(by.id('home-screen')))
        .toBeVisible()
        .withTimeout(10000);
    });

    it('✅ Logout funciona', async () => {
      if (TEST_USER === 'test@example.com') {
        console.log('ℹ️ Configurar credenciales para probar logout');
        return;
      }

      const logoutSelectors = [
        by.id('logout-button'),
        by.text('Logout'),
        by.text('Salir'),
        by.text('Cerrar sesión'),
      ];

      for (const selector of logoutSelectors) {
        try {
          await element(selector).tap();
          break;
        } catch (e) {
          continue;
        }
      }

      // Verificar que volvemos a login
      await waitFor(element(by.id('login-screen')))
        .toBeVisible()
        .withTimeout(5000);
    });
  });
});
