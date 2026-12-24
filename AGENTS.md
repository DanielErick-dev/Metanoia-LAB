# Metanoia Lab: guia para agentes

Site de estudos (artigos, inglês, japonês, flashcards). Veja o `README.md`. O app fica em `frontend/`
(Next.js 16 + Tailwind 4), sem back-end nem banco: leia também `frontend/AGENTS.md`.

## Regras

- Fale com o Daniel em português do Brasil.
- **Push na `main` publica o site na hora (Vercel), mesmo com a CI falhando.** Commit e push só com o ok dele.
- O conteúdo é escrito por ele: não reescreva artigos nem `anotacoes/` sem ele pedir.
- Não leia nem mostre `.env.local`.
- Função com lógica em `src/lib` tem teste ao lado (`*.test.ts`).

## Onde fica o quê

- `frontend/src/lib/categories/index.ts`: árvore de categorias. `frontend/src/lib/topics/`: os artigos.
- `frontend/src/lib/`: flashcards, fala e reconhecimento de voz. `frontend/src/app/`: rotas.

## Verificações

Em `frontend/`: `npm ci`, depois `npm run check && npm run build`.

## Atualizações mensais

1. `npm outdated` e `npm audit --omit=dev`; atualize dentro da mesma versão maior (`npm update`).
2. Versão maior: uma por vez, lendo as notas. `onnxruntime-common` está fixa em 1.21.0: não mude sem testar a voz.
3. Rode as verificações e diga o que mudou, o que ficou de fora e por quê.
