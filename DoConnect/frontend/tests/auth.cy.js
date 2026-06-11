describe('Authentication Flow (E2E)', () => {
    it('Should register a new user successfully', () => {
        cy.visit('/register');

        const timestamp = new Date().getTime();
        const testEmail = `cypress_user_${timestamp}@test.com`;

        cy.get('input[name="name"]').type('Cypress Test User');
        cy.get('input[name="email"]').type(testEmail);
        cy.get('input[name="password"]').type('password123');

        // Assuming there is a submit button, usually type="submit" or contains text like "Register"
        cy.get('button[type="submit"]').click();

        // Should redirect to dashboard/home after successful registration
        cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('Should login successfully', () => {
        cy.visit('/login');

        // Use a known existing user or mock if backend allows
        cy.get('input[name="email"]').type('admin@gmail.com');
        cy.get('input[name="password"]').type('123456'); // Ensure this matches actual mock DB password

        cy.get('button[type="submit"]').click();

        // On success, URL should eventually go to home / dashboard
        cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('Should show error on invalid login', () => {
        cy.visit('/login');
        cy.get('input[name="email"]').type('invalid@test.com');
        cy.get('input[name="password"]').type('wrongpassword');
        cy.get('button[type="submit"]').click();

        // We assume an error alert is rendered when login fails
        cy.get('.MuiAlert-root').should('exist');
    });
});
