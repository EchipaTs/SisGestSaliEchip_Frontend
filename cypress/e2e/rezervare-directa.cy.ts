// Test end-to-end: un cadru didactic rezervă o sală, o vede în calendar și în
// "Rezervările mele", apoi o anulează. Rulează pe aplicația reală (frontend + backend + baza de test).
// Conturi de test: profesor.test@usv.ro / Parola123! ; sala C101.

const EMAIL = 'profesor.test@usv.ro';
const PAROLA = 'Parola123!';

// Data viitoare, într-o zi lucrătoare, ca intervalul să fie mereu valid
function dataViitoare(zileInainte: number): string {
  const d = new Date();
  d.setDate(d.getDate() + zileInainte);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  const luna = String(d.getMonth() + 1).padStart(2, '0');
  const ziua = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${luna}-${ziua}`;
}

describe('Rezervare directă a unei săli (cadru didactic)', () => {
  // Motiv unic la fiecare rulare, ca să recunoaștem rezervarea creată de test
  const motiv = `Test Cypress ${Date.now()}`;
  // Oră aleasă la întâmplare, ca rulările repetate să nu se suprapună
  const ora = 8 + Math.floor(Math.random() * 10);
  const start = `${String(ora).padStart(2, '0')}:00`;
  const sfarsit = `${String(ora + 1).padStart(2, '0')}:00`;
  const data = dataViitoare(30 + Math.floor(Math.random() * 300));

  it('creează, afișează și anulează o rezervare', () => {
    // 1. Autentificare
    cy.visit('/login');
    cy.get('#email').type(EMAIL);
    cy.get('#password').type(PAROLA, { log: false });
    cy.contains('button', 'AUTENTIFICĂ-TE').click();
    cy.location('pathname').should('eq', '/rooms');

    // 2. Din catalog: sala C101 -> Detalii -> Deschide calendarul
    cy.contains('article', 'C101').contains('a', 'Detalii').click();
    cy.contains('a', 'Deschide calendarul').click();
    cy.contains('h1', 'Calendar').should('contain', 'C101');

    // 3. Formularul de rezervare
    cy.contains('button', 'Rezervă sala').click();
    cy.get('#booking-date').type(data);
    cy.get('#booking-start').type(start);
    cy.get('#booking-end').type(sfarsit);
    cy.get('#booking-reason').type(motiv);
    cy.contains('button', 'REZERVĂ SALA').click();

    // 4. Mesajul de succes din calendar
    cy.contains('[role="status"]', 'Rezervarea a fost creată.').should('be.visible');

    // 5. "Rezervările mele": rezervarea apare cu starea Aprobată
    cy.contains('a', 'Rezervările mele').click();
    cy.location('pathname').should('eq', '/my-bookings');
    cy.contains('tr', motiv).should('contain', 'C101').and('contain', 'Aprobată');

    // 6. Anulare: rezervarea devine Anulată
    cy.contains('tr', motiv).contains('button', 'Anulează').click();
    cy.contains('button', 'DA, ANULEAZĂ').click();
    cy.contains('tr', motiv).should('contain', 'Anulată');
  });
});
