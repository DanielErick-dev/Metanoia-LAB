"use client";

import { useEffect, useRef, useState } from "react";
import { SANS } from "@/lib/fonts";
import { AccentButton } from "../AccentButton";
import { PLACES, WORLD_H, WORLD_W, doorstep } from "./world";
import { buildStaticLayer } from "./draw";
import { CityWorld3D } from "./CityWorld3D";

function CityPreview({ onStart, accent }: { onStart: () => void; accent: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    element.width = WORLD_W / 2;
    element.height = WORLD_H / 2;
    ctx.drawImage(buildStaticLayer(), 0, 0, WORLD_W / 2, WORLD_H / 2);
    for (const place of PLACES) {
      const spot = doorstep(place);
      ctx.fillStyle = place.color;
      ctx.beginPath();
      ctx.arc(spot.x / 2, spot.y / 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0b0d10";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-800 aspect-[3/2] bg-[#14171c]">
      <canvas ref={canvas} className="block w-full h-full opacity-70" aria-hidden="true" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/45 px-6 text-center" style={SANS}>
        <span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
          Em desenvolvimento
        </span>
        <p className="max-w-md text-stone-200">
          Ande pela cidade em 3D, em primeira pessoa: entre nos lugares, vá até o balcão e resolva cada situação falando em inglês, com respostas prontas ou em conversa livre com a IA.
        </p>
        <ul className="flex flex-wrap justify-center gap-2">
          {PLACES.map((place) => (
            <li key={place.id} className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs text-stone-300">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: place.color }} />
              {place.name}
            </li>
          ))}
        </ul>
        <p className="max-w-md text-xs text-amber-200/80">
          O jogo ainda está em desenvolvimento: lugares, personagens, vozes e visual vão mudar, e podem aparecer bugs.
        </p>
        <AccentButton accent={accent} onClick={onStart} className="px-8 py-3 text-base">
          Entrar na cidade
        </AccentButton>
        <p className="text-xs text-stone-400">
          Vozes:{" "}
          <a href="https://elevenlabs.io" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-200">
            elevenlabs.io
          </a>
          {" · "}Modelos 3D:{" "}
          <a href="https://kenney.nl" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-200">
            Kenney
          </a>
          {" e "}
          <a href="https://quaternius.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-200">
            Quaternius
          </a>
        </p>
      </div>
    </div>
  );
}

export function CityGame({ accent }: { accent: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <CityPreview accent={accent} onStart={() => setOpen(true)} />
      {open && <CityWorld3D accent={accent} onExit={() => setOpen(false)} />}
    </>
  );
}
