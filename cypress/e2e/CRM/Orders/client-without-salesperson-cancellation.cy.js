describe('ClientWithoutSalesPersonSelect - Request Cancellation', () => {
  let mockClientData;

  beforeEach(() => {
    // Load test fixture data
    cy.fixture('client-cancellation').then((data) => {
      mockClientData = data;
    });

    // Setup API intercept for client search
    cy.intercept('GET', '**/business-partners/**', {
      statusCode: 200,
      body: {
        data: []
      }
    }).as('searchClients');

    // Use custom login command and navigate to new order
    cy.login();
    cy.url({ timeout: 10000 }).should('include', '/orders');
    
    // Mock user without salesPersonCode to show ClientWithoutSalesPersonSelect
    cy.window().then((win) => {
      win.localStorage.setItem('mockUserWithoutSalesPersonCode', 'true');
    });
    
    cy.visit('/orders/create');
    cy.url().should('include', '/orders/create');
  });

  // T004: E2E test - Single request after 3+ characters
  describe('Single Request Test (T004)', () => {
    it('should send only one request after typing 3+ characters', () => {
      // Setup specific intercept for this test
      cy.intercept('GET', '**/business-partners/**', {
        statusCode: 200,
        body: { data: mockClientData.mockClients },
        delay: 100
      }).as('searchClients');

      // Type 3+ characters in client field
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('ABC');

      // Wait for debounce and API call
      cy.wait(600); // Account for debounce + delay

      // Verify exactly one API call was made
      cy.get('@searchClients.all').should('have.length', 1);
      
      // Verify the request contains correct filter
      cy.get('@searchClients.all').then((interceptions) => {
        expect(interceptions[0].request.url).to.include('substringof');
        expect(interceptions[0].request.url).to.include('ABC');
        expect(interceptions[0].request.url).to.include('startswith(CardCode,');
      });

      // Verify results are displayed
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('.react-select__menu')
        .should('be.visible');
      
      cy.get('.react-select__option').should('have.length', 3);
    });

    it('should not make requests for inputs with less than 3 characters', () => {
      // Type 1 character
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('A');
      
      cy.wait(300);
      cy.get('@searchClients.all').should('have.length', 0);

      // Type 2 characters total
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('B');
      
      cy.wait(300);
      cy.get('@searchClients.all').should('have.length', 0);

      // Only when 3rd character is typed should request be made
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('C');
      
      cy.wait(600);
      cy.get('@searchClients.all').should('have.length', 1);
    });
  });

  // T005: E2E test - Cancel previous request when typing continues  
  describe('Request Cancellation Test (T005)', () => {
    it('should cancel previous request when typing continues', () => {
      // Setup intercepts with different delays to simulate cancellation
      cy.intercept('GET', '**/business-partners/**', (req) => {
        if (req.url.includes('ABC') && !req.url.includes('ABCD')) {
          // First request - simulate slow response
          req.reply({
            statusCode: 200,
            body: { data: mockClientData.mockClients },
            delay: 1000
          });
        } else if (req.url.includes('ABCD')) {
          // Second request - faster response
          req.reply({
            statusCode: 200,
            body: { data: mockClientData.mockClients.slice(0, 2) },
            delay: 100
          });
        }
      }).as('searchClients');

      // Type "ABC" and immediately type "D" before first response
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('ABC');
      
      // Wait for debounce, then immediately type more
      cy.wait(300);
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('D');

      // Wait for both requests to potentially complete
      cy.wait(1500);

      // Verify that we have API calls
      cy.get('@searchClients.all').should('have.length.at.least', 1);
      
      // Verify final results match the latest search ("ABCD")
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('.react-select__menu')
        .should('be.visible');
      
      // Should show results for "ABCD" search (2 items), not "ABC" search (3 items)
      cy.get('.react-select__option').should('have.length', 2);
    });

    it('should handle rapid typing without multiple simultaneous requests', () => {
      // Setup simple intercept with tracking
      let requestCount = 0;

      cy.intercept('GET', '**/business-partners/**', (req) => {
        requestCount++;
        req.reply({
          statusCode: 200,
          body: { data: mockClientData.mockClients },
          delay: 200
        });
      }).as('searchClients');

      // Rapidly type multiple characters
      const input = cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input');
      
      input.type('A');
      cy.wait(100);
      input.type('B');
      cy.wait(100);
      input.type('C');
      cy.wait(100);
      input.type('D');
      cy.wait(100);
      input.type('E');

      // Wait for all requests to complete
      cy.wait(1000);

      // Verify reasonable request count (should be minimal due to cancellation)
      cy.then(() => {
        expect(requestCount).to.be.at.most(3);
      });
    });
  });

  // T006: E2E test - No requests for less than 3 characters
  describe('Minimum Characters Test (T006)', () => {
    it('should not make any requests for 1-2 characters', () => {
      // Test various inputs less than 3 characters
      const shortInputs = ['A', 'AB', '1', '12', 'X', 'XY'];
      
      shortInputs.forEach((input) => {
        // Clear previous input
        cy.get('[data-testid="client-without-salesperson-select"]')
          .find('input')
          .clear();
        
        // Type short input
        cy.get('[data-testid="client-without-salesperson-select"]')
          .find('input')
          .type(input);
        
        cy.wait(300);
      });

      // Verify no requests were made
      cy.get('@searchClients.all').should('have.length', 0);
      
      // Verify no options menu is displayed
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('.react-select__menu')
        .should('not.exist');
    });

    it('should make request only when reaching exactly 3 characters', () => {
      // Setup specific response for 3-character search
      cy.intercept('GET', '**/business-partners/**', {
        statusCode: 200,
        body: { data: mockClientData.mockClients }
      }).as('searchClients');

      const input = cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input');
      
      // Type 1 char - no request
      input.type('T');
      cy.wait(300);
      cy.get('@searchClients.all').should('have.length', 0);

      // Type 2 chars - no request  
      input.type('E');
      cy.wait(300);
      cy.get('@searchClients.all').should('have.length', 0);

      // Type 3 chars - request should be made
      input.type('S');
      cy.wait(600);
      cy.get('@searchClients.all').should('have.length', 1);

      // Verify request contains "TES"
      cy.get('@searchClients.all').then((interceptions) => {
        expect(interceptions[0].request.url).to.include('TES');
      });
    });
  });

  // T007: E2E test - Ignore responses from cancelled requests
  describe('Response Handling Test (T007)', () => {
    it('should ignore responses from cancelled requests', () => {
      // Setup intercepts with different response data and delays
      cy.intercept('GET', '**/business-partners/**', (req) => {
        if (req.url.includes('ABC') && !req.url.includes('ABCD')) {
          // First request - will be cancelled, returns different data
          req.reply({
            statusCode: 200,
            body: { 
              data: [{
                CardCode: 'CANCELLED001',
                CardName: 'CANCELLED REQUEST DATA',
                FederalTaxID: '00.000.000/0001-00',
                BPAddresses: [{ City: 'Cancelled', State: 'XX' }]
              }]
            },
            delay: 800
          });
        } else if (req.url.includes('ABCD')) {
          // Second request - should complete and be used
          req.reply({
            statusCode: 200,
            body: { 
              data: [{
                CardCode: 'ACTIVE001',
                CardName: 'ACTIVE REQUEST DATA',
                FederalTaxID: '11.111.111/0001-11',
                BPAddresses: [{ City: 'Active', State: 'YY' }]
              }]
            },
            delay: 200
          });
        }
      }).as('searchClients');

      // Start first search
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('ABC');
      
      // Quickly start second search to cancel first
      cy.wait(100);
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('D');

      // Wait for both responses
      cy.wait(1000);

      // Verify that UI shows results from second (active) request only
      cy.get('.react-select__option').should('contain', 'ACTIVE REQUEST DATA');
      cy.get('.react-select__option').should('not.contain', 'CANCELLED REQUEST DATA');
    });

    it('should handle network errors gracefully without affecting cancellation', () => {
      // Setup intercept that fails for first request, succeeds for second
      cy.intercept('GET', '**/business-partners/**', (req) => {
        if (req.url.includes('ABC') && !req.url.includes('ABCD')) {
          req.reply({
            statusCode: 500,
            body: { error: 'Server error' }
          });
        } else if (req.url.includes('ABCD')) {
          req.reply({
            statusCode: 200,
            body: { data: mockClientData.mockClients }
          });
        }
      }).as('searchClients');

      // Start first search (will fail)
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('ABC');
      
      // Quickly start second search
      cy.wait(100);
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('D');

      cy.wait(600);

      // Should show success results from second request
      cy.get('.react-select__option').should('have.length.at.least', 1);
      
      // Should show error toast for failed first request
      cy.get('[data-sonner-toaster]').should('contain', 'Erro ao buscar clientes');
    });
  });

  // Integration test - Complete user flow
  describe('Complete User Flow', () => {
    it('should allow user to search and select client with cancellation behavior', () => {
      // Setup successful API response
      cy.intercept('GET', '**/business-partners/**', {
        statusCode: 200,
        body: { data: mockClientData.mockClients }
      }).as('searchClients');

      // Start typing search
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('ABC');

      // Wait for results
      cy.wait('@searchClients');
      cy.get('.react-select__option').should('have.length', 3);

      // Continue typing to trigger cancellation
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('input')
        .type('D');

      // Wait for new results
      cy.wait(600);
      
      // Select first option
      cy.get('.react-select__option').first().click();

      // Verify client was selected in form
      cy.get('[data-testid="client-without-salesperson-select"]')
        .find('.react-select__single-value')
        .should('exist');

      // Verify form context was updated (implementation detail - will need actual form state check)
      cy.window().its('__newOrderContext').should('exist');
    });
  });
});
