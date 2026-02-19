/**
 * Helpers para banco de dados em testes de integração
 */

interface DbConnection {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }>;
  release: () => void;
}

interface DbPool {
  connect: () => Promise<DbConnection>;
  end: () => Promise<void>;
}

let pool: DbPool | null = null;

/**
 * Configura o pool de conexões (deve ser chamado com a implementação específica)
 */
export const setDbPool = (dbPool: DbPool): void => {
  pool = dbPool;
};

export const dbUtils = {
  /**
   * Obtém conexão com o banco
   */
  async getConnection(): Promise<DbConnection> {
    if (!pool) {
      throw new Error('Pool de conexões não configurado. Use setDbPool() primeiro.');
    }
    return pool.connect();
  },

  /**
   * Executa query com transação
   */
  async withTransaction<T>(fn: (client: DbConnection) => Promise<T>): Promise<T> {
    const client = await this.getConnection();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  /**
   * Limpa tabelas para testes
   */
  async truncateTables(tables: string[]): Promise<void> {
    const client = await this.getConnection();
    try {
      await client.query('SET CONSTRAINTS ALL DEFERRED');
      for (const table of tables) {
        await client.query(`TRUNCATE TABLE ${table} CASCADE`);
      }
    } finally {
      client.release();
    }
  },

  /**
   * Seed de dados de teste
   */
  async seed<T extends Record<string, unknown>>(
    table: string,
    data: T[]
  ): Promise<void> {
    const client = await this.getConnection();
    try {
      for (const row of data) {
        const keys = Object.keys(row);
        const values = Object.values(row);
        const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

        await client.query(
          `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`,
          values
        );
      }
    } finally {
      client.release();
    }
  },

  /**
   * Executa uma query simples
   */
  async query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]> {
    const client = await this.getConnection();
    try {
      const result = await client.query(sql, params);
      return result.rows as T[];
    } finally {
      client.release();
    }
  },

  /**
   * Fecha pool de conexões
   */
  async close(): Promise<void> {
    if (pool) {
      await pool.end();
      pool = null;
    }
  },
};
