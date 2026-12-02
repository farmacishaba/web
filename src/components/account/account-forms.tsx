"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState } from "react";
import { saveAddress, saveProfile } from "@/app/(shop)/llogaria/actions";
import { Input, Message, Submit, Textarea } from "../ui/form";

const links = [
  ["/llogaria", "Porositë e mia"],
  ["/llogaria/adresat", "Adresat"],
  ["/llogaria/te-dhenat", "Të dhënat"],
  ["/llogaria/fjalekalimi", "Fjalëkalimi"],
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <ul className="scrollbar-none flex gap-2 overflow-x-auto lg:flex-col">
      {links.map(([href, label]) => {
        const active =
          href === "/llogaria"
            ? pathname === href || pathname.startsWith("/llogaria/porosite")
            : pathname.startsWith(href);
        return (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`block rounded-full px-4 py-2 text-sm font-medium lg:rounded-xl ${
                active ? "bg-primary text-on-primary" : "bg-surface hover:bg-primary-light"
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ProfileForm({
  defaults,
  email,
}: {
  defaults: { firstName: string; lastName: string; phone: string };
  email: string;
}) {
  const [state, action] = useActionState(saveProfile, {});
  const value = (name: keyof typeof defaults) => state.values?.[name] ?? defaults[name];
  return (
    <form action={action} className="max-w-md space-y-4">
      <Input label="Emri" name="firstName" required defaultValue={value("firstName")} error={state.errors?.firstName} />
      <Input label="Mbiemri" name="lastName" required defaultValue={value("lastName")} error={state.errors?.lastName} />
      <Input label="Telefoni" name="phone" type="tel" defaultValue={value("phone")} error={state.errors?.phone} />
      <Input label="Email" type="email" value={email} readOnly disabled />
      <Message state={state} />
      <Submit>Ruaj</Submit>
    </form>
  );
}

export type AddressValues = Partial<
  Record<"id" | "label" | "firstName" | "lastName" | "phone" | "city" | "street" | "note" | "isDefault", string>
>;

export function AddressForm({ defaults }: { defaults: AddressValues }) {
  const [state, action] = useActionState(saveAddress, {});
  const value = (name: keyof AddressValues) => state.values?.[name] ?? defaults[name] ?? "";
  const error = (name: string) => state.errors?.[name];
  return (
    <form action={action} className="grid max-w-2xl gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={defaults.id ?? ""} />
      <Input label="Emërtimi (p.sh. Shtëpia)" name="label" defaultValue={value("label")} className="sm:col-span-2" />
      <Input label="Emri" name="firstName" required defaultValue={value("firstName")} error={error("firstName")} />
      <Input label="Mbiemri" name="lastName" required defaultValue={value("lastName")} error={error("lastName")} />
      <Input label="Telefoni" name="phone" type="tel" required defaultValue={value("phone")} error={error("phone")} />
      <Input label="Qyteti" name="city" required defaultValue={value("city")} error={error("city")} />
      <Input label="Adresa" name="street" required defaultValue={value("street")} error={error("street")} className="sm:col-span-2" />
      <Textarea label="Shënim për korrierin" name="note" rows={2} defaultValue={value("note")} className="sm:col-span-2" />
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="isDefault" defaultChecked={defaults.isDefault === "on"} className="size-4 accent-primary-strong" />
        Adresa kryesore
      </label>
      <div className="sm:col-span-2">
        <Message state={state} />
      </div>
      <div className="flex gap-3 sm:col-span-2">
        <Submit>Ruaj adresën</Submit>
        <Link href="/llogaria/adresat" className="btn btn-outline">Anulo</Link>
      </div>
    </form>
  );
}
