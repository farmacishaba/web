"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { sendContact } from "@/app/(shop)/kontakt/actions";
import { Input, Message, Submit, Textarea } from "./ui/form";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, {});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  if (state.ok) return <Message state={state} />;
  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line p-5">
      <Input label="Emri" name="name" required autoComplete="name" error={state.errors?.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Telefoni" name="phone" type="tel" autoComplete="tel" error={state.errors?.phone} />
        <Input label="Email" name="email" type="email" autoComplete="email" error={state.errors?.email} />
      </div>
      <Textarea label="Mesazhi" name="message" required rows={5} maxLength={3000} error={state.errors?.message} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <Message state={state} />
      <Submit pending={pending}>Dërgo mesazhin</Submit>
    </form>
  );
}
