/**
 * Template: Teste E2E com Playwright
 *
 * Use para testar fluxos completos do usuário no browser
 */

import { test, expect } from '@playwright/test';

// Dados de teste
const testUsers = {
  admin: {
    email: 'admin@test.com',
    password: 'Admin@123',
  },
  user: {
    email: 'user@test.com',
    password: 'User@123',
  },
};

test.describe('E2E: Fluxo de Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('deve fazer login com credenciais válidas', async ({ page }) => {
    // Act
    await page.fill('[data-testid="email"]', testUsers.user.email);
    await page.fill('[data-testid="password"]', testUsers.user.password);
    await page.click('[data-testid="submit"]');

    // Assert
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="welcome-message"]')).toBeVisible();
  });

  test('deve mostrar erro com credenciais inválidas', async ({ page }) => {
    // Act
    await page.fill('[data-testid="email"]', 'invalid@test.com');
    await page.fill('[data-testid="password"]', 'wrongpassword');
    await page.click('[data-testid="submit"]');

    // Assert
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText(
      'Credenciais inválidas'
    );
  });

  test('deve redirecionar para página anterior após login', async ({ page }) => {
    // Arrange - tenta acessar página protegida
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login\?redirect=/);

    // Act
    await page.fill('[data-testid="email"]', testUsers.user.email);
    await page.fill('[data-testid="password"]', testUsers.user.password);
    await page.click('[data-testid="submit"]');

    // Assert
    await expect(page).toHaveURL('/profile');
  });

  test('deve fazer logout corretamente', async ({ page }) => {
    // Arrange - faz login primeiro
    await page.fill('[data-testid="email"]', testUsers.user.email);
    await page.fill('[data-testid="password"]', testUsers.user.password);
    await page.click('[data-testid="submit"]');
    await expect(page).toHaveURL('/dashboard');

    // Act
    await page.click('[data-testid="logout-button"]');

    // Assert
    await expect(page).toHaveURL('/login');
  });
});

test.describe('E2E: Navegação', () => {
  test('deve navegar entre páginas corretamente', async ({ page }) => {
    await page.goto('/');

    // Navega para About
    await page.click('a[href="/about"]');
    await expect(page).toHaveURL('/about');

    // Navega para Contact
    await page.click('a[href="/contact"]');
    await expect(page).toHaveURL('/contact');

    // Volta para Home
    await page.click('a[href="/"]');
    await expect(page).toHaveURL('/');
  });

  test('deve ser responsivo em mobile', async ({ page }) => {
    // Define viewport mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Verifica se menu mobile está visível
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible();

    // Abre menu mobile
    await page.click('[data-testid="mobile-menu-button"]');
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();
  });
});
