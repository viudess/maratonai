import { defineConfig, devices } from "@playwright/test";

const SITE = "http://localhost:3100";
const TMDB = "http://localhost:3101";

const REDIS = "http://localhost:3102";

const executablePath = process.env.CHROMIUM_PATH;

// Os testes rodam contra o build de produção e um TMDB e um banco de mentira, sem internet nem chave real.
export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: SITE, trace: "retain-on-failure", locale: "pt-BR", launchOptions: { executablePath } },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    { command: "node tests/e2e/tmdb-falso.mjs", url: `${TMDB}/3/saude`, env: { PORT: "3101" } },
    { command: "node tests/e2e/redis-falso.mjs", url: `${REDIS}/saude`, env: { PORT: "3102" } },
    {
      command: "npx next start -p 3100",
      url: `${SITE}/sobre`,
      env: {
        TMDB_BASE_URL: `${TMDB}/3`,
        TMDB_API_TOKEN: "token-de-teste",
        KV_REST_API_URL: REDIS,
        KV_REST_API_TOKEN: "senha-de-teste",
      },
    },
  ],
});
