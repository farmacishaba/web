import Image from "next/image";
import { cloudinary, isVideoLink, videoPoster } from "@/lib/images";

/** Sfondi i bannerit: video që luan vetë pa zë, ose foto. */
export function HeroMedia({ url }: { url: string }) {
  if (isVideoLink(url)) {
    return (
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={videoPoster(url)}
        aria-hidden
        className="absolute inset-0 size-full object-cover"
      >
        {/* Version më i lehtë për telefonin; origjinali mund të jetë 4K. */}
        <source src={cloudinary(url, "q_auto,w_720")} type="video/mp4" media="(max-width: 767px)" />
        <source src={cloudinary(url, "q_auto,w_1600")} type="video/mp4" />
      </video>
    );
  }
  return (
    <Image src={url} alt="" fill preload sizes="(min-width: 1280px) 1280px, 100vw" quality={85} className="object-cover" />
  );
}
