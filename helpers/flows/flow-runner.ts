/**
 * Flow Runner - Executa fluxos de teste de ponta a ponta
 */

type FlowStep<TContext> = {
  name: string;
  action: (context: TContext) => Promise<TContext>;
  validate?: (context: TContext) => Promise<void>;
  cleanup?: (context: TContext) => Promise<void>;
  retries?: number;
  timeout?: number;
};

type FlowOptions = {
  stopOnError?: boolean;
  parallel?: boolean;
  verbose?: boolean;
};

export class FlowRunner<TContext extends Record<string, unknown>> {
  private steps: FlowStep<TContext>[] = [];
  private context: TContext;
  private options: FlowOptions;

  constructor(initialContext: TContext, options: FlowOptions = {}) {
    this.context = initialContext;
    this.options = {
      stopOnError: true,
      parallel: false,
      verbose: true,
      ...options,
    };
  }

  addStep(step: FlowStep<TContext>): this {
    this.steps.push(step);
    return this;
  }

  async run(): Promise<{
    success: boolean;
    context: TContext;
    errors: Error[];
    duration: number;
  }> {
    const errors: Error[] = [];
    const startTime = Date.now();

    this.log('🚀 Iniciando fluxo de teste...\n');

    for (const step of this.steps) {
      this.log(`  ▶ ${step.name}`);

      try {
        const stepStartTime = Date.now();

        // Executa com retry se configurado
        this.context = await this.executeWithRetry(
          () => step.action(this.context),
          step.retries || 0,
          step.timeout || 30000
        );

        // Valida se necessário
        if (step.validate) {
          await step.validate(this.context);
        }

        const duration = Date.now() - stepStartTime;
        this.log(`    ✅ Concluído (${duration}ms)`);
      } catch (error) {
        this.log(`    ❌ Falhou: ${(error as Error).message}`);
        errors.push(error as Error);

        // Cleanup do step se definido
        if (step.cleanup) {
          try {
            await step.cleanup(this.context);
          } catch (cleanupError) {
            this.log(`    ⚠️ Cleanup falhou: ${(cleanupError as Error).message}`);
          }
        }

        if (this.options.stopOnError) {
          break;
        }
      }
    }

    const totalDuration = Date.now() - startTime;
    const success = errors.length === 0;

    this.log(
      `\n${success ? '✅ Fluxo concluído com sucesso!' : '❌ Fluxo falhou!'} (${totalDuration}ms)\n`
    );

    return { success, context: this.context, errors, duration: totalDuration };
  }

  private async executeWithRetry<T>(
    fn: () => Promise<T>,
    retries: number,
    timeout: number
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await Promise.race([
          fn(),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), timeout)
          ),
        ]);
      } catch (error) {
        lastError = error as Error;
        if (attempt < retries) {
          this.log(`    ⟳ Retry ${attempt + 1}/${retries}...`);
          await this.sleep(1000 * (attempt + 1)); // Backoff exponencial
        }
      }
    }

    throw lastError;
  }

  private log(message: string): void {
    if (this.options.verbose) {
      console.log(message);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * Factory function para criar fluxos
 */
export function createFlow<T extends Record<string, unknown>>(
  initialContext: T,
  options?: FlowOptions
): FlowRunner<T> {
  return new FlowRunner(initialContext, options);
}
