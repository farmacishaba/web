"use client";

import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";
import { saveBrand, saveCategory, savePost, saveSettings } from "@/app/admin/actions/content";
import type { StoreSettings } from "@/lib/settings";
import type { FormState } from "@/lib/validation";
import { Input, Message, Submit, Textarea } from "../ui/form";
import { ImageUpload } from "./image-upload";

/** `onSubmit` e mban formularin të plotësuar kur serveri kthen gabim. */
function useForm(save: (state: FormState, data: FormData) => Promise<FormState>) {
  const [state, action, pending] = useActionState(save, {} as FormState);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
  return { state, pending, onSubmit, errors: state.errors ?? {} };
}

function Actions({ state, pending, back }: { state: FormState; pending: boolean; back?: string }) {
  return (
    <>
      <Message state={state} />
      <div className="flex gap-3">
        <Submit pending={pending}>Ruaj</Submit>
        {back && <Link href={back} className="btn btn-outline">Anulo</Link>}
      </div>
    </>
  );
}

export function CategoryForm({
  category,
  parents,
}: {
  category: {
    id: string; name: string; slug: string; parentId: string;
    sortOrder: number; description: string; image: string;
  };
  parents: { id: string; label: string }[];
}) {
  const form = useForm(saveCategory);
  return (
    <form onSubmit={form.onSubmit} className="max-w-2xl space-y-4 rounded-2xl border border-line bg-white p-5">
      <input type="hidden" name="id" value={category.id} />
      <Input label="Emri" name="name" required defaultValue={category.name} error={form.errors.name} />
      <Input label="Slug" name="slug" defaultValue={category.slug} hint="Bosh = krijohet nga emri. Ndryshimi i slug-ut ndryshon adresën e faqes." />
      <label className="block text-sm font-medium">
        Kategoria prind
        <select name="parentId" defaultValue={category.parentId} className="field mt-1">
          <option value="">— Kategori kryesore —</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </label>
      <Input label="Renditja" name="sortOrder" type="number" defaultValue={category.sortOrder} hint="Numri më i vogël shfaqet i pari." />
      <Textarea label="Përshkrimi (SEO)" name="description" rows={3} maxLength={500} defaultValue={category.description} />
      <ImageUpload name="image" initial={category.image ? [category.image] : []} folder="kategorite" label="Foto (përdoret për kategoritë kryesore në ballinë)" />
      <Actions {...form} back="/admin/kategorite" />
    </form>
  );
}

export function BrandForm({
  brand,
  categories,
}: {
  brand: { id: string; name: string; image: string; categoryId: string; isFeatured: boolean };
  categories: { id: string; name: string }[];
}) {
  const form = useForm(saveBrand);
  return (
    <form onSubmit={form.onSubmit} className="max-w-2xl space-y-4 rounded-2xl border border-line bg-white p-5">
      <input type="hidden" name="id" value={brand.id} />
      <Input label="Emri" name="name" required defaultValue={brand.name} error={form.errors.name} />
      <label className="block text-sm font-medium">
        Kategoria kryesore
        <select name="categoryId" defaultValue={brand.categoryId} className="field mt-1">
          <option value="">— Asnjë —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="isFeatured" defaultChecked={brand.isFeatured} className="size-4 accent-primary-strong" />
        Shfaqe në ballinë
      </label>
      <ImageUpload name="image" initial={brand.image ? [brand.image] : []} folder="markat" label="Logoja" />
      <Actions {...form} back="/admin/markat" />
    </form>
  );
}

export function PostForm({
  post,
}: {
  post: {
    id: string; title: string; excerpt: string; content: string;
    image: string; published: boolean; publishedAt: string;
  };
}) {
  const form = useForm(savePost);
  return (
    <form onSubmit={form.onSubmit} className="max-w-3xl space-y-4 rounded-2xl border border-line bg-white p-5">
      <input type="hidden" name="id" value={post.id} />
      <input type="hidden" name="publishedAt" value={post.publishedAt} />
      <Input label="Titulli" name="title" required defaultValue={post.title} error={form.errors.title} />
      <Textarea label="Përmbledhja" name="excerpt" rows={2} maxLength={300} defaultValue={post.excerpt} />
      <Textarea label="Përmbajtja" name="content" rows={14} defaultValue={post.content} error={form.errors.content} />
      <ImageUpload name="image" initial={post.image ? [post.image] : []} folder="artikujt" label="Foto" />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={post.published} className="size-4 accent-primary-strong" />
        Publikuar (pa shenjë = draft)
      </label>
      <Actions {...form} back="/admin/artikujt" />
    </form>
  );
}

export function SettingsForm({
  settings,
  notificationEmail,
}: {
  settings: StoreSettings;
  notificationEmail: string;
}) {
  const form = useForm(saveSettings);
  const { errors } = form;
  const year = 2024; // vit i brishtë; ruhen vetëm muaji dhe dita
  return (
    <form onSubmit={form.onSubmit} className="max-w-3xl space-y-5">
      <Section title="Porositë">
        <Input label="Çmimi i transportit (L)" name="shippingFee" type="number" min={0} required defaultValue={settings.shippingFee} error={errors.shippingFee} />
        <Input label="Email-i i njoftimeve për porositë" name="notificationEmail" type="email" required defaultValue={notificationEmail} error={errors.notificationEmail} />
      </Section>

      <Section title="Kontakti">
        <Input label="Email-i publik" name="email" type="email" required defaultValue={settings.email} error={errors.email} />
        <Input label="Telefoni kryesor" name="phone" type="tel" defaultValue={settings.phone ?? ""} />
        <Input label="Facebook" name="facebook" type="url" placeholder="https://" defaultValue={settings.social.facebook ?? ""} error={errors.facebook} />
        <Input label="Instagram" name="instagram" type="url" placeholder="https://" defaultValue={settings.social.instagram ?? ""} error={errors.instagram} />
      </Section>

      {settings.locations.map((location) => {
        const id = location.id;
        return (
          <Section key={id} title={location.name}>
            <Input label="Adresa (rruga)" name={`${id}Street`} defaultValue={location.street ?? ""} />
            <Input label="Telefoni" name={`${id}Phone`} type="tel" defaultValue={location.phone ?? ""} />
            <Input label={id === "golem" ? "Dimri: hapet" : "Hapet"} name={`${id}Open`} type="time" defaultValue={location.hours?.open ?? ""} error={errors[`${id}Open`]} />
            <Input label={id === "golem" ? "Dimri: mbyllet" : "Mbyllet"} name={`${id}Close`} type="time" defaultValue={location.hours?.close ?? ""} />
            <p className="text-xs text-muted sm:col-span-2">
              Sezoni i verës (opsional). Kur ora e mbylljes është më e vogël se ora e
              hapjes, farmacia mbyllet pas mesnate. Nga datat merren vetëm dita dhe muaji.
            </p>
            <Input label="Vera: fillon më" name={`${id}From`} type="date" defaultValue={location.summer ? `${year}-${location.summer.from}` : ""} error={errors[`${id}From`]} />
            <Input label="Vera: mbaron më" name={`${id}To`} type="date" defaultValue={location.summer ? `${year}-${location.summer.to}` : ""} />
            <Input label="Vera: hapet" name={`${id}SummerOpen`} type="time" defaultValue={location.summer?.hours.open ?? ""} error={errors[`${id}SummerOpen`]} />
            <Input label="Vera: mbyllet" name={`${id}SummerClose`} type="time" defaultValue={location.summer?.hours.close ?? ""} />
          </Section>
        );
      })}

      <Actions {...form} />
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-line bg-white p-5">
      <legend className="px-1 font-semibold">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
