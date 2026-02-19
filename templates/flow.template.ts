/**
 * Template: Teste de Fluxo de Negócio
 *
 * Use para testar fluxos complexos de ponta a ponta
 */

import { createFlow } from '@tests/helpers/flows/flow-runner';
import { flowAssertions } from '@tests/helpers/flows/assertions';
import { apiClient } from '@tests/helpers/integration/api-client';

interface OrderFlowContext extends Record<string, unknown> {
  userId?: string;
  productId?: string;
  orderId?: string;
  paymentId?: string;
  order?: {
    id: string;
    status: string;
    createdAt: string;
    total: number;
  };
}

describe('Flow: Fluxo Completo de Pedido', () => {
  beforeAll(async () => {
    await apiClient.login('user@test.com', 'password123');
  });

  it('deve completar fluxo de compra com sucesso', async () => {
    // Arrange
    const flow = createFlow<OrderFlowContext>({}, { verbose: true });

    flow
      .addStep({
        name: '1. Buscar produtos disponíveis',
        action: async (ctx) => {
          const response = await apiClient.get<{ id: string }[]>('/api/products');
          expect(response.status).toBe(200);
          expect(response.data.length).toBeGreaterThan(0);
          return { ...ctx, productId: response.data[0].id };
        },
      })
      .addStep({
        name: '2. Adicionar produto ao carrinho',
        action: async (ctx) => {
          const response = await apiClient.post('/api/cart/items', {
            productId: ctx.productId,
            quantity: 2,
          });
          expect(response.status).toBe(201);
          return ctx;
        },
      })
      .addStep({
        name: '3. Criar pedido',
        action: async (ctx) => {
          const response = await apiClient.post<OrderFlowContext['order']>('/api/orders', {
            shippingAddress: {
              street: 'Rua Teste, 123',
              city: 'São Paulo',
              state: 'SP',
              zipCode: '01234-567',
            },
          });
          expect(response.status).toBe(201);
          return {
            ...ctx,
            orderId: response.data!.id,
            order: response.data,
          };
        },
        validate: async (ctx) => {
          flowAssertions.entityCreated(ctx.order!, { status: 'pending' });
        },
      })
      .addStep({
        name: '4. Processar pagamento',
        action: async (ctx) => {
          const response = await apiClient.post<{ paymentId: string }>(
            `/api/orders/${ctx.orderId}/pay`,
            {
              method: 'credit_card',
              cardToken: 'tok_test_visa',
            }
          );
          expect(response.status).toBe(200);
          return { ...ctx, paymentId: response.data.paymentId };
        },
        retries: 2,
        timeout: 15000,
      })
      .addStep({
        name: '5. Verificar status final do pedido',
        action: async (ctx) => {
          const response = await apiClient.get<OrderFlowContext['order']>(
            `/api/orders/${ctx.orderId}`
          );
          expect(response.status).toBe(200);
          return { ...ctx, order: response.data };
        },
        validate: async (ctx) => {
          flowAssertions.statusChanged(ctx.order!, 'paid', 'pending');
        },
      })
      .addStep({
        name: '6. Verificar email de confirmação enviado',
        action: async (ctx) => {
          // Simula verificação de email (pode ser um mock ou serviço real)
          const response = await apiClient.get<{ sent: boolean }>(
            `/api/orders/${ctx.orderId}/confirmation-email`
          );
          expect(response.data.sent).toBe(true);
          return ctx;
        },
      });

    // Act
    const result = await flow.run();

    // Assert
    expect(result.success).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.context.orderId).toBeDefined();
    expect(result.context.paymentId).toBeDefined();
    expect(result.context.order?.status).toBe('paid');
  });

  it('deve falhar gracefully quando pagamento é recusado', async () => {
    const flow = createFlow<OrderFlowContext>({}, { verbose: true, stopOnError: true });

    flow
      .addStep({
        name: '1. Criar pedido de teste',
        action: async (ctx) => {
          // Simula criação de pedido
          return { ...ctx, orderId: 'test-order-123', order: { id: 'test-order-123', status: 'pending', createdAt: new Date().toISOString(), total: 100 } };
        },
      })
      .addStep({
        name: '2. Tentar pagamento com cartão recusado',
        action: async (ctx) => {
          const response = await apiClient.post(
            `/api/orders/${ctx.orderId}/pay`,
            {
              method: 'credit_card',
              cardToken: 'tok_test_declined', // Token que simula recusa
            }
          );
          
          // Espera que o pagamento seja recusado
          expect(response.status).toBe(402);
          throw new Error('Pagamento recusado');
        },
        cleanup: async (ctx) => {
          // Cancela o pedido se o pagamento falhar
          await apiClient.post(`/api/orders/${ctx.orderId}/cancel`);
        },
      });

    // Act
    const result = await flow.run();

    // Assert
    expect(result.success).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0].message).toContain('recusado');
  });
});
