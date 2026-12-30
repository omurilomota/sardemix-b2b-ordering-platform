import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Migrações usam a conexão direta (sem -pooler), conforme boas práticas Neon.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
});
