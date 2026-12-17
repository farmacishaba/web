"use client";

import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { resetHomeCards, saveHero, saveHomeCards } from "@/app/admin/actions/home";
import { MAX_HOME_CARDS, type HomeCard } from "@/lib/home";
import { isVideoLink } from "@/lib/images";
import type { FormState } from "@/lib/validation";
import { Message, Submit } from "../ui/form";
import { ImageLinks } from "./image-links";

function useSubmit(save: (state: FormState, data: FormData) => Promise<FormState>) {
  const [state, action, pending] = useActionState(save, {} as FormState);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  };
  return { state, pending, onSubmit };
}

export function HeroForm({ initial }: { initial: string }) {
  const [url, setUrl] = useState(initial);
  const { state, pending, onSubmit } = useSubmit(saveHero);

  return (
    <form onSubmit={onSubmit} className="grid gap-5 rounded-2xl border border-line bg-white p-5 lg:grid-cols-[3fr_2fr]">
      <input type="hidden" name="hero" value={url} />
      <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-gradient-to-br from-primary-light via-white to-secondary-light">
        {url && isVideoLink(url) && (
          <video key={url} src={url} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
        )}
        {url && !isVideoLink(url) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <span className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/70 to-white/0" aria-hidden />
        <span className="relative block p-5 text-xl font-bold sm:text-2xl">Farmacia juaj online</span>
      </div>
      <div className="flex flex-col gap-4">
        <ImageLinks
          name=""
          video
          initial={initial ? [initial] : []}
          onChange={(links) => setUrl(links[0] ?? "")}
          label="Foto ose video (link Cloudinary)"
        />
        <p className="text-xs text-muted">
          Videoja luan vetë, pa zë. Hiqeni me ikonën e koshit që të mbetet vetëm logoja.
        </p>
        <div className="mt-auto space-y-3">
          <Message state={state} />
          <Submit pending={pending} className="w-full">Ruaj bannerin</Submit>
        </div>
      </div>
    </form>
  );
}

type CategoryOption = { id: string; label: string; name: string; defaultImage: string | null };

export function HomeCardsForm({
  initial,
  categories,
  customized,
}: {
  initial: HomeCard[];
  categories: CategoryOption[];
  customized: boolean;
}) {
  const [cards, setCards] = useState(initial);
  const { state, pending, onSubmit } = useSubmit(saveHomeCards);
  const [resetState, resetAction, resetting] = useActionState(resetHomeCards, {} as FormState);
  const byId = new Map(categories.map((c) => [c.id, c]));

  const update = (i: number, patch: Partial<HomeCard>) =>
    setCards((current) => current.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const move = (i: number, step: number) =>
    setCards((current) => {
      const next = [...current];
      [next[i], next[i + step]] = [next[i + step], next[i]];
      return next;
    });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="cards" value={JSON.stringify(cards)} />
      <ol className="grid gap-4 md:grid-cols-2">
        {cards.map((card, i) => {
          const category = byId.get(card.categoryId);
          const photo = card.image || category?.defaultImage;
          return (
            // `key` me kategorinë: fusha e fotos rifillon kur ndërrohet radha.
            <li key={`${card.categoryId}-${i}-${cards.length}`} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">Karta {i + 1}</span>
                <span className="flex gap-1">
                  <IconButton label="Lëvize majtas" disabled={i === 0} onClick={() => move(i, -1)} icon={ArrowUp} />
                  <IconButton label="Lëvize djathtas" disabled={i === cards.length - 1} onClick={() => move(i, 1)} icon={ArrowDown} />
                  <IconButton label="Hiq kartën" danger onClick={() => setCards((c) => c.filter((_, j) => j !== i))} icon={Trash2} />
                </span>
              </div>
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-surface">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" className="size-full object-cover" />
                ) : (
                  <span className="grid size-full place-items-center text-xs text-muted">Pa foto: del ikona e kategorisë</span>
                )}
                <span className="absolute bottom-2 left-2 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold">
                  {card.title || category?.name || "…"}
                </span>
              </div>
              <label className="block text-sm font-medium">
                Kategoria
                <select
                  value={card.categoryId}
                  onChange={(e) => update(i, { categoryId: e.target.value })}
                  className="field mt-1"
                  required
                >
                  <option value="">Zgjidhni…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Emri në kartë
                <input
                  value={card.title}
                  onChange={(e) => update(i, { title: e.target.value })}
                  placeholder={category?.name ?? "Emri i kategorisë"}
                  maxLength={60}
                  className="field mt-1"
                />
              </label>
              <ImageLinks
                name=""
                initial={card.image ? [card.image] : []}
                onChange={(links) => update(i, { image: links[0] ?? "" })}
                label="Foto (opsionale)"
              />
            </li>
          );
        })}
      </ol>

      {cards.length < MAX_HOME_CARDS && (
        <button
          type="button"
          onClick={() => setCards((c) => [...c, { categoryId: "", title: "", image: "" }])}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line p-4 text-sm font-medium text-primary-strong hover:border-primary-strong"
        >
          <Plus className="size-4" aria-hidden />
          Shto kartë
        </button>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Submit pending={pending}>Ruaj kartat</Submit>
        {customized && (
          <button
            type="button"
            disabled={resetting}
            onClick={() => {
              if (window.confirm("Të kthehen 4 kategoritë kryesore si në fillim?")) {
                startTransition(() => resetAction());
              }
            }}
            className="btn text-muted hover:text-ink"
          >
            <RotateCcw className="size-4" aria-hidden />
            Kthe si në fillim
          </button>
        )}
      </div>
      <Message state={resetState.message ? resetState : state} />
    </form>
  );
}

function IconButton({
  label, icon: Icon, onClick, disabled, danger,
}: { label: string; icon: typeof Plus; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full p-2 disabled:opacity-30 ${danger ? "text-red-700 hover:bg-red-50" : "text-primary-strong hover:bg-primary-light"}`}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}
