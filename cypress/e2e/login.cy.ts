describe('Autentificare', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('login cu date valide', () => {
  cy.get('#email').type('ion.popescu@usv.ro');
  cy.env(['password']).then(({ password }) => {
    cy.get('#password').type(password);
    });
    cy.contains('button', 'AUTENTIFICĂ-TE').click();
    cy.url().should('not.include', '/login');
  });

  it('parolă greșită afișează eroarea', () => {
    cy.get('#email').type('ion.popescu@usv.ro');
    cy.get('#password').type('gresita');
    cy.contains('button', 'AUTENTIFICĂ-TE').click();
    cy.get('[role="alert"]').should('contain', 'Email sau parolă incorectă.');
  });
});