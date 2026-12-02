// Nis Next.js të lidhur me Supabase-in e provës (scripts/mock-supabase.mjs).
//   npm run mock:dev            serveri i zhvillimit
//   npm run mock:dev -- build   build prove
//   npm run mock:dev -- start   serveri i build-it
import { spawn } from "node:child_process";

const [command = "dev", ...rest] = process.argv.slice(2);

spawn(process.execPath, ["node_modules/next/dist/bin/next", command, ...rest], {
  stdio: "inherit",
  // Variablat e mjedisit kanë përparësi mbi .env.local.
  env: {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54999",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "mock-publishable",
    SUPABASE_SECRET_KEY: "mock-secret",
    NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
    RESEND_API_KEY: "",
  },
}).on("exit", (code) => process.exit(code ?? 0));
