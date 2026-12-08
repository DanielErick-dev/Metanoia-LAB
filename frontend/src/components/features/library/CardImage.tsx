"use client";

import Image from "next/image";
import { SCENES, sceneObjectFor } from "@/components/features/scenes/scenes";
import { SceneZoom } from "@/components/features/scenes/SceneZoom";

export function imageFor(
  images: Record<string, string>,
  kind: keyof typeof SCENES,
  term: string,
): string | undefined {
  const key = term.toLowerCase();
  return images[key] ?? images[sceneObjectFor(SCENES[kind], key)];
}

export function CardImage({
  kind,
  term,
  images,
  onMissing,
}: {
  kind: keyof typeof SCENES;
  term: string;
  images: Record<string, string>;
  onMissing: () => void;
}) {
  const src = imageFor(images, kind, term);
  if (!src) return <SceneZoom kind={kind} term={term} onMissing={onMissing} />;
  return (
    <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#2a231c,#14110e_70%)]">
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width: 1024px) 560px, 90vw"
        className="object-contain p-4 sm:p-6"
        priority
      />
    </div>
  );
}
