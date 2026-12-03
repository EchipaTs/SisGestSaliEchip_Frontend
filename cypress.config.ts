import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // Frontendul pornit cu "npm start"; backendul trebuie să ruleze pe https://localhost:7131
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    defaultCommandTimeout: 8000,
  },
});
