import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getPost } from "@/lib/catalog";

type Props = PageProps<"/keshilla/[slug]">;

// Adresat e reja (p.sh. produkt i shtuar nga admini) ndërtohen para se të
// dërgohen, që faqja të ketë statusin e saktë (200 ose 404).
export const instant = false;

export function generateStaticParams() {
  return [{ slug: "shembull" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Artikulli nuk u gjet" };
  return {
    title: post.title,
    description: post.excerpt ?? post.content.slice(0, 155),
    openGraph: post.imageUrl ? { images: [post.imageUrl] } : undefined,
  };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <article className="container-page max-w-3xl">
      <Breadcrumbs items={[{ name: post.title }]} />
      <h1 className="text-2xl font-bold sm:text-3xl">{post.title}</h1>
      {post.imageUrl && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl">
          <Image src={post.imageUrl} alt="" fill preload sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="mt-6 whitespace-pre-line leading-8">{post.content}</div>
    </article>
  );
}
