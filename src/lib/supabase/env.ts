function required(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Mungon variabla e mjedisit ${name}. Shih .env.example.`);
  }
  return value;
}

// Referencat duhet të jenë të drejtpërdrejta që Next.js t'i përfshijë në klient.
export const supabaseUrl = () =>
  required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);

export const supabaseKey = () =>
  required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
