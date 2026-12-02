"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  requestReset,
  signIn,
  signInWithGoogle,
  signUp,
  updatePassword,
} from "@/app/(shop)/(auth)/actions";
import { Input, Message, Submit } from "../ui/form";

const showGoogle = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1";

function Google({ next }: { next: string }) {
  if (!showGoogle) return null;
  return (
    <form action={signInWithGoogle} className="mt-3">
      <input type="hidden" name="next" value={next} />
      <button type="submit" className="btn btn-outline w-full">Vazhdo me Google</button>
    </form>
  );
}

export function SignInForm({ next, error }: { next: string; error?: string }) {
  const [state, action] = useActionState(signIn, error ? { message: error } : {});
  const query = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <>
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Input label="Email" name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} />
        <Input label="Fjalëkalimi" name="password" type="password" required autoComplete="current-password" />
        <p className="text-right text-sm">
          <Link href="/harrova-fjalekalimin" className="text-primary-strong hover:underline">Harrova fjalëkalimin</Link>
        </p>
        <Message state={state} />
        <Submit className="w-full py-3">Hyr</Submit>
      </form>
      <Google next={next} />
      <p className="mt-5 text-center text-sm text-muted">
        S&apos;keni llogari?{" "}
        <Link href={`/regjistrohu${query}`} className="font-semibold text-primary-strong hover:underline">Regjistrohuni</Link>
      </p>
    </>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const [state, action] = useActionState(signUp, {});
  const value = (name: string) => state.values?.[name];
  if (state.ok) return <Message state={state} />;
  return (
    <>
      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Emri" name="firstName" required autoComplete="given-name" defaultValue={value("firstName")} error={state.errors?.firstName} />
          <Input label="Mbiemri" name="lastName" required autoComplete="family-name" defaultValue={value("lastName")} error={state.errors?.lastName} />
        </div>
        <Input label="Email" name="email" type="email" required autoComplete="email" defaultValue={value("email")} error={state.errors?.email} />
        <Input label="Telefoni (opsional)" name="phone" type="tel" autoComplete="tel" defaultValue={value("phone")} error={state.errors?.phone} />
        <Input label="Fjalëkalimi" name="password" type="password" required minLength={8} autoComplete="new-password" hint="Të paktën 8 karaktere." error={state.errors?.password} />
        <Message state={state} />
        <Submit className="w-full py-3">Krijo llogarinë</Submit>
      </form>
      <Google next={next} />
      <p className="mt-5 text-center text-sm text-muted">
        Keni llogari?{" "}
        <Link href="/hyr" className="font-semibold text-primary-strong hover:underline">Hyni</Link>
      </p>
    </>
  );
}

export function ResetForm() {
  const [state, action] = useActionState(requestReset, {});
  if (state.ok) return <Message state={state} />;
  return (
    <form action={action} className="space-y-4">
      <Input label="Email" name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} />
      <Message state={state} />
      <Submit className="w-full py-3">Dërgo linkun</Submit>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(updatePassword, {});
  return (
    <form action={action} className="max-w-md space-y-4">
      <Input label="Fjalëkalimi i ri" name="password" type="password" required minLength={8} autoComplete="new-password" error={state.errors?.password} />
      <Input label="Përsërite fjalëkalimin" name="passwordRepeat" type="password" required minLength={8} autoComplete="new-password" error={state.errors?.passwordRepeat} />
      <Message state={state} />
      <Submit>Ruaj fjalëkalimin</Submit>
    </form>
  );
}
