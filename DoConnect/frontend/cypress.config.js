import { defineConfig } from "cypress";

export default defineConfig({
  projectId: "7zm7wd",

  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    specPattern: "tests/**/*.cy.{js,jsx,ts,tsx}",
    supportFile: false,
    baseUrl: "http://localhost:5173", // Make sure this matches your local Vite dev server port
  },

  component: {
    devServer: {
      framework: "react",
      bundler: "vite",
    },
  },
});
