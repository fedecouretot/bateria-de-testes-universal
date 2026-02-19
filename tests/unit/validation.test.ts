/**
 * Template: Testes de Validação de Formulários
 * 
 * Aplicável a qualquer sistema com entrada de dados do usuário.
 * Cobre validação de campos comuns: email, senha, telefone, CPF, etc.
 * 
 * Padrão AAA (Arrange, Act, Assert) aplicado em todos os testes
 */

// ============================================
// FUNÇÕES DE VALIDAÇÃO
// ============================================

export const validators = {
  /**
   * Valida formato de email
   */
  isValidEmail: (email: string): boolean => {
    if (!email || typeof email !== 'string') return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  },

  /**
   * Valida força da senha
   */
  isValidPassword: (
    password: string,
    options: {
      minLength?: number;
      maxLength?: number;
      requireUppercase?: boolean;
      requireLowercase?: boolean;
      requireNumber?: boolean;
      requireSpecial?: boolean;
    } = {}
  ): { isValid: boolean; errors: string[] } => {
    const {
      minLength = 8,
      maxLength = 128,
      requireUppercase = true,
      requireLowercase = true,
      requireNumber = true,
      requireSpecial = false,
    } = options;

    const errors: string[] = [];

    if (!password) {
      errors.push('Senha é obrigatória');
      return { isValid: false, errors };
    }

    if (password.length < minLength) {
      errors.push(`Senha deve ter no mínimo ${minLength} caracteres`);
    }

    if (password.length > maxLength) {
      errors.push(`Senha deve ter no máximo ${maxLength} caracteres`);
    }

    if (requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Senha deve conter ao menos uma letra maiúscula');
    }

    if (requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Senha deve conter ao menos uma letra minúscula');
    }

    if (requireNumber && !/\d/.test(password)) {
      errors.push('Senha deve conter ao menos um número');
    }

    if (requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Senha deve conter ao menos um caractere especial');
    }

    return { isValid: errors.length === 0, errors };
  },

  /**
   * Valida CPF brasileiro
   */
  isValidCPF: (cpf: string): boolean => {
    if (!cpf) return false;

    // Remove formatação
    const cleanCPF = cpf.replace(/\D/g, '');

    if (cleanCPF.length !== 11) return false;

    // Verifica CPFs inválidos conhecidos
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;

    // Validação dos dígitos verificadores
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
    }
    let digit = 11 - (sum % 11);
    if (digit > 9) digit = 0;
    if (parseInt(cleanCPF.charAt(9)) !== digit) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
    }
    digit = 11 - (sum % 11);
    if (digit > 9) digit = 0;
    if (parseInt(cleanCPF.charAt(10)) !== digit) return false;

    return true;
  },

  /**
   * Valida CNPJ brasileiro
   */
  isValidCNPJ: (cnpj: string): boolean => {
    if (!cnpj) return false;

    const cleanCNPJ = cnpj.replace(/\D/g, '');

    if (cleanCNPJ.length !== 14) return false;

    if (/^(\d)\1{13}$/.test(cleanCNPJ)) return false;

    // Validação dos dígitos verificadores
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(cleanCNPJ.charAt(i)) * weights1[i];
    }
    let digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (parseInt(cleanCNPJ.charAt(12)) !== digit) return false;

    sum = 0;
    for (let i = 0; i < 13; i++) {
      sum += parseInt(cleanCNPJ.charAt(i)) * weights2[i];
    }
    digit = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    if (parseInt(cleanCNPJ.charAt(13)) !== digit) return false;

    return true;
  },

  /**
   * Valida telefone brasileiro
   */
  isValidPhone: (phone: string): boolean => {
    if (!phone) return false;

    const cleanPhone = phone.replace(/\D/g, '');

    // Telefone com DDD: 10 ou 11 dígitos
    // Com código do país: 12 ou 13 dígitos
    return /^(\d{10,11}|\d{12,13})$/.test(cleanPhone);
  },

  /**
   * Valida CEP brasileiro
   */
  isValidCEP: (cep: string): boolean => {
    if (!cep) return false;

    const cleanCEP = cep.replace(/\D/g, '');

    return cleanCEP.length === 8;
  },

  /**
   * Valida URL
   */
  isValidURL: (url: string): boolean => {
    if (!url) return false;

    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Valida data no formato DD/MM/YYYY
   */
  isValidDate: (dateStr: string): boolean => {
    if (!dateStr) return false;

    const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = dateStr.match(regex);

    if (!match) return false;

    const [, day, month, year] = match;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

    return (
      date.getDate() === parseInt(day) &&
      date.getMonth() === parseInt(month) - 1 &&
      date.getFullYear() === parseInt(year)
    );
  },

  /**
   * Valida campo obrigatório
   */
  isRequired: (value: unknown): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  },

  /**
   * Valida tamanho mínimo
   */
  minLength: (value: string, min: number): boolean => {
    if (!value) return false;
    return value.length >= min;
  },

  /**
   * Valida tamanho máximo
   */
  maxLength: (value: string, max: number): boolean => {
    if (!value) return true; // Vazio passa, use isRequired para obrigatório
    return value.length <= max;
  },

  /**
   * Valida valor numérico em range
   */
  isInRange: (value: number, min: number, max: number): boolean => {
    if (typeof value !== 'number' || isNaN(value)) return false;
    return value >= min && value <= max;
  },
};

// ============================================
// TESTES
// ============================================

describe('Form Validation', () => {
  // ----------------------------------------
  // EMAIL
  // ----------------------------------------
  describe('Email Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar email válido simples', () => {
        // Arrange
        const email = 'user@example.com';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar email com subdomínio', () => {
        // Arrange
        const email = 'user@mail.empresa.com.br';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar email com caracteres especiais permitidos', () => {
        // Arrange
        const emails = [
          'user.name@example.com',
          'user+tag@example.com',
          'user_name@example.com',
          'user-name@example.com',
        ];

        emails.forEach((email) => {
          // Act
          const result = validators.isValidEmail(email);

          // Assert
          expect(result).toBe(true);
        });
      });
    });

    describe('Edge Cases', () => {
      it('deve aceitar email com espaços no início/fim (trimmed)', () => {
        // Arrange
        const email = '  user@example.com  ';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar email com domínio de 2 letras', () => {
        // Arrange
        const email = 'user@example.co';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar email sem @', () => {
        // Arrange
        const email = 'userexample.com';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar email sem domínio', () => {
        // Arrange
        const email = 'user@';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar email sem usuário', () => {
        // Arrange
        const email = '@example.com';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar email com espaço no meio', () => {
        // Arrange
        const email = 'user @example.com';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar email vazio', () => {
        // Arrange
        const email = '';

        // Act
        const result = validators.isValidEmail(email);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar null/undefined', () => {
        // Act & Assert
        expect(validators.isValidEmail(null as unknown as string)).toBe(false);
        expect(validators.isValidEmail(undefined as unknown as string)).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // SENHA
  // ----------------------------------------
  describe('Password Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar senha que atende todos os requisitos', () => {
        // Arrange
        const password = 'Senha@123';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });
    });

    describe('Edge Cases - Tamanho', () => {
      it('deve aceitar senha com exatamente 8 caracteres (mínimo padrão)', () => {
        // Arrange
        const password = 'Senh@123';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(true);
      });

      it('deve aceitar senha com 128 caracteres (máximo padrão)', () => {
        // Arrange
        const password = 'Aa1' + 'a'.repeat(125);

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(true);
      });

      it('deve permitir customizar tamanho mínimo', () => {
        // Arrange
        const password = 'Aa1234';

        // Act
        const result = validators.isValidPassword(password, { minLength: 6 });

        // Assert
        expect(result.isValid).toBe(true);
      });
    });

    describe('Edge Cases - Requisitos', () => {
      it('deve permitir desativar requisito de maiúscula', () => {
        // Arrange
        const password = 'senha123';

        // Act
        const result = validators.isValidPassword(password, {
          requireUppercase: false,
        });

        // Assert
        expect(result.errors).not.toContain('letra maiúscula');
      });

      it('deve permitir exigir caractere especial', () => {
        // Arrange
        const passwordSemSpecial = 'Senha123';
        const passwordComSpecial = 'Senha@123';

        // Act
        const result1 = validators.isValidPassword(passwordSemSpecial, {
          requireSpecial: true,
        });
        const result2 = validators.isValidPassword(passwordComSpecial, {
          requireSpecial: true,
        });

        // Assert
        expect(result1.isValid).toBe(false);
        expect(result2.isValid).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar senha vazia', () => {
        // Arrange
        const password = '';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Senha é obrigatória');
      });

      it('deve rejeitar senha muito curta', () => {
        // Arrange
        const password = 'Aa1';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors[0]).toContain('mínimo');
      });

      it('deve rejeitar senha muito longa', () => {
        // Arrange
        const password = 'Aa1' + 'a'.repeat(126);

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors[0]).toContain('máximo');
      });

      it('deve rejeitar senha sem maiúscula', () => {
        // Arrange
        const password = 'senha123';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Senha deve conter ao menos uma letra maiúscula');
      });

      it('deve rejeitar senha sem minúscula', () => {
        // Arrange
        const password = 'SENHA123';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Senha deve conter ao menos uma letra minúscula');
      });

      it('deve rejeitar senha sem número', () => {
        // Arrange
        const password = 'SenhaForte';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Senha deve conter ao menos um número');
      });

      it('deve retornar múltiplos erros', () => {
        // Arrange
        const password = 'abc';

        // Act
        const result = validators.isValidPassword(password);

        // Assert
        expect(result.isValid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(1);
      });
    });
  });

  // ----------------------------------------
  // CPF
  // ----------------------------------------
  describe('CPF Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar CPF válido formatado', () => {
        // Arrange
        const cpf = '529.982.247-25';

        // Act
        const result = validators.isValidCPF(cpf);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar CPF válido sem formatação', () => {
        // Arrange
        const cpf = '52998224725';

        // Act
        const result = validators.isValidCPF(cpf);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar CPF com todos dígitos iguais', () => {
        // Arrange
        const cpfsInvalidos = [
          '000.000.000-00',
          '111.111.111-11',
          '222.222.222-22',
          '333.333.333-33',
          '999.999.999-99',
        ];

        cpfsInvalidos.forEach((cpf) => {
          // Act
          const result = validators.isValidCPF(cpf);

          // Assert
          expect(result).toBe(false);
        });
      });

      it('deve rejeitar CPF com dígito verificador inválido', () => {
        // Arrange
        const cpf = '529.982.247-00'; // Dígitos verificadores errados

        // Act
        const result = validators.isValidCPF(cpf);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar CPF com tamanho incorreto', () => {
        // Arrange
        const cpfCurto = '123.456.789';
        const cpfLongo = '123.456.789-001';

        // Act & Assert
        expect(validators.isValidCPF(cpfCurto)).toBe(false);
        expect(validators.isValidCPF(cpfLongo)).toBe(false);
      });

      it('deve rejeitar CPF vazio', () => {
        // Act & Assert
        expect(validators.isValidCPF('')).toBe(false);
        expect(validators.isValidCPF(null as unknown as string)).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // CNPJ
  // ----------------------------------------
  describe('CNPJ Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar CNPJ válido formatado', () => {
        // Arrange
        const cnpj = '11.444.777/0001-61';

        // Act
        const result = validators.isValidCNPJ(cnpj);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar CNPJ válido sem formatação', () => {
        // Arrange
        const cnpj = '11444777000161';

        // Act
        const result = validators.isValidCNPJ(cnpj);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar CNPJ com todos dígitos iguais', () => {
        // Arrange
        const cnpj = '00.000.000/0000-00';

        // Act
        const result = validators.isValidCNPJ(cnpj);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar CNPJ com tamanho incorreto', () => {
        // Arrange
        const cnpjCurto = '11.444.777/0001-6';
        const cnpjLongo = '11.444.777/0001-611';

        // Act & Assert
        expect(validators.isValidCNPJ(cnpjCurto)).toBe(false);
        expect(validators.isValidCNPJ(cnpjLongo)).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // TELEFONE
  // ----------------------------------------
  describe('Phone Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar telefone fixo com DDD', () => {
        // Arrange
        const phone = '(11) 3456-7890';

        // Act
        const result = validators.isValidPhone(phone);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar celular com DDD', () => {
        // Arrange
        const phone = '(11) 98765-4321';

        // Act
        const result = validators.isValidPhone(phone);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar telefone sem formatação', () => {
        // Arrange
        const phone = '11987654321';

        // Act
        const result = validators.isValidPhone(phone);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar telefone com código do país', () => {
        // Arrange
        const phone = '+55 11 98765-4321';

        // Act
        const result = validators.isValidPhone(phone);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar telefone muito curto', () => {
        // Arrange
        const phone = '1234567';

        // Act
        const result = validators.isValidPhone(phone);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar telefone vazio', () => {
        // Act & Assert
        expect(validators.isValidPhone('')).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // CEP
  // ----------------------------------------
  describe('CEP Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar CEP válido formatado', () => {
        // Arrange
        const cep = '01310-100';

        // Act
        const result = validators.isValidCEP(cep);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar CEP válido sem formatação', () => {
        // Arrange
        const cep = '01310100';

        // Act
        const result = validators.isValidCEP(cep);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar CEP com tamanho incorreto', () => {
        // Arrange
        const cepCurto = '0131010';
        const cepLongo = '013101001';

        // Act & Assert
        expect(validators.isValidCEP(cepCurto)).toBe(false);
        expect(validators.isValidCEP(cepLongo)).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // URL
  // ----------------------------------------
  describe('URL Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar URL HTTP válida', () => {
        // Arrange
        const url = 'http://example.com';

        // Act
        const result = validators.isValidURL(url);

        // Assert
        expect(result).toBe(true);
      });

      it('deve aceitar URL HTTPS válida', () => {
        // Arrange
        const url = 'https://example.com/path?query=value';

        // Act
        const result = validators.isValidURL(url);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar URL sem protocolo', () => {
        // Arrange
        const url = 'example.com';

        // Act
        const result = validators.isValidURL(url);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar URL vazia', () => {
        // Act & Assert
        expect(validators.isValidURL('')).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // DATA
  // ----------------------------------------
  describe('Date Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar data válida no formato DD/MM/YYYY', () => {
        // Arrange
        const date = '25/12/2024';

        // Act
        const result = validators.isValidDate(date);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Edge Cases', () => {
      it('deve aceitar 29/02 em ano bissexto', () => {
        // Arrange
        const date = '29/02/2024'; // 2024 é bissexto

        // Act
        const result = validators.isValidDate(date);

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar 29/02 em ano não bissexto', () => {
        // Arrange
        const date = '29/02/2023'; // 2023 não é bissexto

        // Act
        const result = validators.isValidDate(date);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar dia 31 em mês com 30 dias', () => {
        // Arrange
        const date = '31/04/2024'; // Abril tem 30 dias

        // Act
        const result = validators.isValidDate(date);

        // Assert
        expect(result).toBe(false);
      });

      it('deve rejeitar data em formato inválido', () => {
        // Arrange
        const dates = ['2024-12-25', '25-12-2024', '12/25/2024'];

        dates.forEach((date) => {
          // Act
          const result = validators.isValidDate(date);

          // Assert
          expect(result).toBe(false);
        });
      });
    });
  });

  // ----------------------------------------
  // REQUIRED
  // ----------------------------------------
  describe('Required Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar string não vazia', () => {
        expect(validators.isRequired('valor')).toBe(true);
      });

      it('deve aceitar número', () => {
        expect(validators.isRequired(0)).toBe(true);
        expect(validators.isRequired(123)).toBe(true);
      });

      it('deve aceitar array não vazio', () => {
        expect(validators.isRequired([1, 2, 3])).toBe(true);
      });

      it('deve aceitar objeto', () => {
        expect(validators.isRequired({ key: 'value' })).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar string vazia', () => {
        expect(validators.isRequired('')).toBe(false);
        expect(validators.isRequired('   ')).toBe(false);
      });

      it('deve rejeitar null', () => {
        expect(validators.isRequired(null)).toBe(false);
      });

      it('deve rejeitar undefined', () => {
        expect(validators.isRequired(undefined)).toBe(false);
      });

      it('deve rejeitar array vazio', () => {
        expect(validators.isRequired([])).toBe(false);
      });
    });
  });

  // ----------------------------------------
  // MIN/MAX LENGTH
  // ----------------------------------------
  describe('Length Validation', () => {
    describe('minLength', () => {
      it('deve aceitar string com tamanho mínimo', () => {
        expect(validators.minLength('abc', 3)).toBe(true);
      });

      it('deve aceitar string maior que mínimo', () => {
        expect(validators.minLength('abcdef', 3)).toBe(true);
      });

      it('deve rejeitar string menor que mínimo', () => {
        expect(validators.minLength('ab', 3)).toBe(false);
      });
    });

    describe('maxLength', () => {
      it('deve aceitar string com tamanho máximo', () => {
        expect(validators.maxLength('abc', 3)).toBe(true);
      });

      it('deve aceitar string menor que máximo', () => {
        expect(validators.maxLength('ab', 3)).toBe(true);
      });

      it('deve rejeitar string maior que máximo', () => {
        expect(validators.maxLength('abcd', 3)).toBe(false);
      });

      it('deve aceitar string vazia (use isRequired para obrigatório)', () => {
        expect(validators.maxLength('', 3)).toBe(true);
      });
    });
  });

  // ----------------------------------------
  // RANGE
  // ----------------------------------------
  describe('Range Validation', () => {
    describe('Happy Path', () => {
      it('deve aceitar número dentro do range', () => {
        expect(validators.isInRange(5, 1, 10)).toBe(true);
      });

      it('deve aceitar número no limite inferior', () => {
        expect(validators.isInRange(1, 1, 10)).toBe(true);
      });

      it('deve aceitar número no limite superior', () => {
        expect(validators.isInRange(10, 1, 10)).toBe(true);
      });
    });

    describe('Negative Testing', () => {
      it('deve rejeitar número abaixo do range', () => {
        expect(validators.isInRange(0, 1, 10)).toBe(false);
      });

      it('deve rejeitar número acima do range', () => {
        expect(validators.isInRange(11, 1, 10)).toBe(false);
      });

      it('deve rejeitar NaN', () => {
        expect(validators.isInRange(NaN, 1, 10)).toBe(false);
      });
    });
  });
});
