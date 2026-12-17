"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { saveHomeCategory } from "@/app/admin/actions/home";
import { Input, Message, Submit } from "../ui/form";
import { ImageLinks } from "./image-links";

export function HomeCategoryForm({
  category,
  defaultPhoto,
}: {
  category: { id: string; name: string; image: string };
  defaultPhoto?: string;
}) {
  const [state, action, pending] = useActionState(saveHomeCategory, {});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  const shown = state.values?.image ?? category.image;
  return (
    <form onSubmit={submit} className="flex h-full flex-col gap-4 rounded-2xl border border-line bg-white p-4">
      <input type="hidden" name="id" value={category.id} />
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {(shown || defaultPhoto) && <img src={shown || defaultPhoto} alt="" className="size-full object-cover" />}
        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium">
          {shown ? "Foto e vendosur nga ju" : "Foto fillestare"}
        </span>
      </div>
      <Input label="Emri në ballinë" name="name" required maxLength={60} defaultValue={state.values?.name ?? category.name} error={state.errors?.name} />
      <ImageLinks
        key={category.image}
        name="image"
        initial={category.image ? [category.image] : []}
        label="Foto e re (link Cloudinary)"
      />
      <p className="-mt-2 text-xs text-muted">Hiqni foton me ikonën e koshit për t&apos;u kthyer te fotoja fillestare.</p>
      <div className="mt-auto space-y-3">
        <Message state={state} />
        <Submit pending={pending} className="w-full">Ruaj</Submit>
      </div>
    </form>
  );
}
