import React, { ReactElement } from 'react';
import { render, RenderOptions, RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Wrapper customizado para providers (adicione seus providers aqui)
 */
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    // Adicione seus providers aqui (ThemeProvider, Redux, React Query, etc.)
    <>{children}</>
  );
};

/**
 * Render customizado que inclui todos os providers
 */
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
): RenderResult => render(ui, { wrapper: AllTheProviders, ...options });

/**
 * Render com userEvent integrado
 */
export const renderWithUser = (ui: ReactElement, options?: RenderOptions) => {
  return {
    user: userEvent.setup(),
    ...customRender(ui, options),
  };
};

/**
 * Helper para criar mock de componente
 */
export const createMockComponent = (name: string) => {
  const MockComponent = ({ children, ...props }: { children?: React.ReactNode }) => (
    <div data-testid={`mock-${name}`} {...props}>
      {children}
    </div>
  );
  MockComponent.displayName = `Mock${name}`;
  return MockComponent;
};

/**
 * Helper para criar mock de hook
 */
export const createMockHook = <T,>(returnValue: T) => {
  return jest.fn(() => returnValue);
};

/**
 * Helper para aguardar re-renders
 */
export const waitForNextTick = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Helper para testar acessibilidade básica
 */
export const testAccessibility = async (container: HTMLElement) => {
  // Verifica se não há imagens sem alt
  const images = container.querySelectorAll('img');
  images.forEach((img) => {
    expect(img).toHaveAttribute('alt');
  });

  // Verifica se botões têm texto acessível
  const buttons = container.querySelectorAll('button');
  buttons.forEach((button) => {
    const hasText = button.textContent?.trim() || button.getAttribute('aria-label');
    expect(hasText).toBeTruthy();
  });

  // Verifica se inputs têm labels
  const inputs = container.querySelectorAll('input:not([type="hidden"])');
  inputs.forEach((input) => {
    const hasLabel =
      input.getAttribute('aria-label') ||
      input.getAttribute('aria-labelledby') ||
      container.querySelector(`label[for="${input.id}"]`);
    expect(hasLabel).toBeTruthy();
  });
};

// Re-export tudo do testing-library
export * from '@testing-library/react';
export { userEvent };
export { customRender as render };
