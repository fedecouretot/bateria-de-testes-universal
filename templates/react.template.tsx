/**
 * Template: Teste de Componente React
 *
 * Use para testar componentes React isolados
 */

import React from 'react';
import { render, renderWithUser, screen, waitFor, testAccessibility } from '@tests/helpers/react/render-utils';

// Mock do componente para exemplo
const Button = ({ 
  children, 
  onClick, 
  disabled = false,
  loading = false 
}: { 
  children: React.ReactNode; 
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}) => (
  <button 
    onClick={onClick} 
    disabled={disabled || loading}
    aria-busy={loading}
    data-testid="button"
  >
    {loading ? 'Carregando...' : children}
  </button>
);

describe('Component: Button', () => {
  describe('Renderização', () => {
    it('deve renderizar com texto correto', () => {
      render(<Button>Click me</Button>);
      
      expect(screen.getByText('Click me')).toBeInTheDocument();
    });

    it('deve renderizar estado de loading', () => {
      render(<Button loading>Click me</Button>);
      
      expect(screen.getByText('Carregando...')).toBeInTheDocument();
      expect(screen.getByTestId('button')).toHaveAttribute('aria-busy', 'true');
    });

    it('deve estar desabilitado quando disabled=true', () => {
      render(<Button disabled>Click me</Button>);
      
      expect(screen.getByTestId('button')).toBeDisabled();
    });
  });

  describe('Interações', () => {
    it('deve chamar onClick quando clicado', async () => {
      const handleClick = jest.fn();
      const { user } = renderWithUser(<Button onClick={handleClick}>Click me</Button>);
      
      await user.click(screen.getByTestId('button'));
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('não deve chamar onClick quando desabilitado', async () => {
      const handleClick = jest.fn();
      const { user } = renderWithUser(
        <Button onClick={handleClick} disabled>Click me</Button>
      );
      
      await user.click(screen.getByTestId('button'));
      
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('não deve chamar onClick durante loading', async () => {
      const handleClick = jest.fn();
      const { user } = renderWithUser(
        <Button onClick={handleClick} loading>Click me</Button>
      );
      
      await user.click(screen.getByTestId('button'));
      
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Acessibilidade', () => {
    it('deve passar verificações básicas de acessibilidade', async () => {
      const { container } = render(<Button>Click me</Button>);
      
      await testAccessibility(container);
    });
  });
});

// Exemplo com componente assíncrono
const AsyncComponent = ({ 
  loadData 
}: { 
  loadData: () => Promise<string> 
}) => {
  const [data, setData] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    loadData()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [loadData]);

  if (loading) return <div data-testid="loading">Carregando...</div>;
  if (error) return <div data-testid="error">{error}</div>;
  return <div data-testid="data">{data}</div>;
};

describe('Component: AsyncComponent', () => {
  it('deve mostrar loading inicialmente', () => {
    const loadData = jest.fn(() => new Promise<string>(() => {}));
    
    render(<AsyncComponent loadData={loadData} />);
    
    expect(screen.getByTestId('loading')).toBeInTheDocument();
  });

  it('deve mostrar dados após carregar', async () => {
    const loadData = jest.fn().mockResolvedValue('Dados carregados');
    
    render(<AsyncComponent loadData={loadData} />);
    
    await waitFor(() => {
      expect(screen.getByTestId('data')).toHaveTextContent('Dados carregados');
    });
  });

  it('deve mostrar erro quando falhar', async () => {
    const loadData = jest.fn().mockRejectedValue(new Error('Erro de rede'));
    
    render(<AsyncComponent loadData={loadData} />);
    
    await waitFor(() => {
      expect(screen.getByTestId('error')).toHaveTextContent('Erro de rede');
    });
  });
});
