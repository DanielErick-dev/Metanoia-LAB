"use client";

import { useState } from "react";
import type { SentenceBank } from "@/lib/sentences";
import { SANS, SERIF } from "@/lib/fonts";
import { ConversationList } from "./ConversationList";
import { SentencePractice } from "./SentencePractice";

export function PracticeStudio({ bank, accent }: { bank: SentenceBank; accent: string }) {
  const [running, setRunning] = useState(false);

  return (
    <div style={SANS}>
      <section aria-labelledby="frases">
        {!running && (
          <>
            <h2 id="frases" className="text-2xl font-semibold text-white" style={SERIF}>
              Falar frases
            </h2>
            <p className="text-stone-400 mt-1 mb-6 max-w-2xl">
              Frases inteiras com as palavras que já estão no site. A resposta é sempre em voz alta.
            </p>
          </>
        )}
        <SentencePractice bank={bank} accent={accent} onRunning={setRunning} />
      </section>

      {!running && (
        <section aria-labelledby="conversas" className="mt-16">
          <h2 id="conversas" className="text-2xl font-semibold text-white" style={SERIF}>
            Conversar
          </h2>
          <p className="text-stone-400 mt-1 mb-6 max-w-2xl">
            Situações do dia a dia em inglês. Comece com as respostas prontas e depois tente a conversa livre, com correção no final.
          </p>
          <ConversationList />
        </section>
      )}
    </div>
  );
}
