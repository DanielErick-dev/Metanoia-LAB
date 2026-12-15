import { TopicData } from "../types/topic";
import { FLASHCARDS_SUFFIX, PRESENTATION_SUFFIX, getTopicPath } from "./paths";
import { getFlashcardsForTopic } from "../flashcards";
import  { trindade } from "./teologia/trindade";
import { epicteto } from "./filosofia/estoicismo/epicteto";
import {
  romanos,
  soteriologia,
  alma,
  confiabilidadeBiblia,
  imaculadaConceicao,
  escatologia,
  deus,
} from "./teologia/others";
import { pacienciaTribulacao } from "./teologia/paciencia-tribulacao";
import { tessalonicenses2 } from "./teologia/escatologia/2tessalonicenses2";
import { ruff } from "./programacao/backend/ruff";
import { pytest } from "./programacao/backend/pytest";
import { problemaDoMal } from "./teologia/problema-do-mal/problema-do-mal";
import { comentarioDanielIntroducao } from "./teologia/problema-do-mal/comentario-daniel/introducao";
import { comentarioDanielProblemaLogico } from "./teologia/problema-do-mal/comentario-daniel/problema-logico";
import { comentarioDanielProblemaEvidencial } from "./teologia/problema-do-mal/comentario-daniel/problema-evidencial";
import { inglesVerbos } from "./ingles/vocabulario/verbos";
import { inglesVocabularioGeral } from "./ingles/vocabulario/vocabulario-geral";
import { inglesGramaticaIfOnlySuperlativo } from "./ingles/gramatica/if-only-superlativo";
import { inglesExpressoesGirias } from "./ingles/vocabulario/expressoes-girias";
import { inglesEmocoesSensacoes } from "./ingles/vocabulario/emocoes-sensacoes";
import { inglesConversasInformais } from "./ingles/vocabulario/conversas-informais";
import { inglesPrecosPedidosDirecoes } from "./ingles/vocabulario/precos-pedidos-direcoes";
import { inglesReacoesInterjeicoes } from "./ingles/vocabulario/reacoes-interjeicoes";
import { ingles50ExpressoesCurtas } from "./ingles/vocabulario/50-expressoes-curtas";
import { pytestDjangoConfiguracao } from "./programacao/backend/pytest-django/configuracao";
import { pytestDjangoMarcacaoDb } from "./programacao/backend/pytest-django/marcacao-db";
import { pytestDjangoParametroDb } from "./programacao/backend/pytest-django/parametro-db";
import { pytestDjangoConftest } from "./programacao/backend/pytest-django/conftest";
import { inglesOughGang } from "./ingles/vocabulario/ough-gang";
import { inglesIgreja } from "./ingles/vocabulario/igreja";
import { inglesCozinha } from "./ingles/vocabulario/cozinha";
import { inglesAeroporto } from "./ingles/vocabulario/aeroporto";
import { inglesFarmacia } from "./ingles/vocabulario/farmacia";
import { inglesXadrez } from "./ingles/vocabulario/xadrez";
import { inglesVezesFrequencia } from "./ingles/vocabulario/vezes-frequencia";
import { inglesFalsosCognatos } from "./ingles/vocabulario/falsos-cognatos";
import { someAnyNo } from "./ingles/gramatica/some-any-no";
import { inglesPresentPerfectContinuous } from "./ingles/gramatica/present-perfect-continuous";
import { inglesFaltar } from "./ingles/gramatica/faltar";
import { inglesAcabar } from "./ingles/gramatica/acabar";
import { inglesDicasPodcasts } from "./ingles/dicas/podcasts";
import { inglesSituacaoCafeteria } from "./ingles/situacoes/cafeteria";
import { inglesSituacaoAeroportoCheckIn } from "./ingles/situacoes/aeroporto-check-in";
import { inglesSituacaoCidade } from "./ingles/situacoes/cidade";
import { japonesPrimeirasPalavras } from "./japones/primeiras-palavras";
import { designingWebApisCap1 } from "./resenhas/designing-web-apis/o-que-e-uma-api";
import { designingWebApisCap2 } from "./resenhas/designing-web-apis/paradigmas";
import { designingWebApisCap3 } from "./resenhas/designing-web-apis/seguranca";
import { designingWebApisCap4 } from "./resenhas/designing-web-apis/boas-praticas";
import { fastapiIntroducao } from "./programacao/backend/fastapi/introducao";
import { fastapiInstalacao } from "./programacao/backend/fastapi/instalacao";
import { fastapiTypeHintsPydantic } from "./programacao/backend/fastapi/type-hints-pydantic";
import { fastapiBasico } from "./programacao/backend/fastapi/basico";
import { fastapiUrlsRouters } from "./programacao/backend/fastapi/urls-routers";
import { fastapiTestesPytest } from "./programacao/backend/fastapi/testes-pytest";
import { fastapiModelsOrm } from "./programacao/backend/fastapi/models-orm";
import { fastapiCrudBancoDeDados } from "./programacao/backend/fastapi/crud-banco-de-dados";
import { fastapiCrudUsuarios } from "./programacao/backend/fastapi/crud-usuarios";
import { fastapiCrudMarcasCarros } from "./programacao/backend/fastapi/crud-marcas-carros";
import { fastapiProgramacaoAssincrona } from "./programacao/backend/fastapi/programacao-assincrona";

export { getFlashcardsPath, getPresentationPath, getTopicPath } from "./paths";

const allTopics: TopicData[] = [
  trindade,
  epicteto,
  romanos,
  soteriologia,
  alma,
  confiabilidadeBiblia,
  imaculadaConceicao,
  escatologia,
  deus,
  pacienciaTribulacao,
  tessalonicenses2,
  ruff,
  pytest,
  problemaDoMal,
  comentarioDanielIntroducao,
  comentarioDanielProblemaLogico,
  comentarioDanielProblemaEvidencial,
  inglesVerbos,
  inglesVocabularioGeral,
  inglesGramaticaIfOnlySuperlativo,
  inglesExpressoesGirias,
  inglesEmocoesSensacoes,
  inglesConversasInformais,
  inglesPrecosPedidosDirecoes,
  inglesReacoesInterjeicoes,
  ingles50ExpressoesCurtas,
  inglesOughGang,
  inglesIgreja,
  inglesCozinha,
  inglesAeroporto,
  inglesFarmacia,
  inglesXadrez,
  inglesVezesFrequencia,
  inglesFalsosCognatos,
  pytestDjangoConfiguracao,
  pytestDjangoMarcacaoDb,
  pytestDjangoParametroDb,
  pytestDjangoConftest,
  someAnyNo,
  inglesPresentPerfectContinuous,
  inglesFaltar,
  inglesAcabar,
  inglesDicasPodcasts,
  inglesSituacaoCidade,
  inglesSituacaoCafeteria,
  inglesSituacaoAeroportoCheckIn,
  japonesPrimeirasPalavras,
  designingWebApisCap1,
  designingWebApisCap2,
  designingWebApisCap3,
  designingWebApisCap4,
  fastapiIntroducao,
  fastapiInstalacao,
  fastapiTypeHintsPydantic,
  fastapiBasico,
  fastapiUrlsRouters,
  fastapiTestesPytest,
  fastapiModelsOrm,
  fastapiCrudBancoDeDados,
  fastapiCrudUsuarios,
  fastapiCrudMarcasCarros,
  fastapiProgramacaoAssincrona,
];

export const topics = allTopics.filter((topic) => topic.status !== "em-breve");

export function getTopicBySlug(slug: string): TopicData | undefined {
  return topics.find((t) => t.slug === slug);
}

export function getTopicByPath(path: string): TopicData | undefined {
  return topics.find((t) => getTopicPath(t) === path);
}

export function getTopicByPresentationPath(path: string): TopicData | undefined {
  if (!path.endsWith(PRESENTATION_SUFFIX)) return undefined;
  const topicPath = path.slice(0, -PRESENTATION_SUFFIX.length);
  const topic = getTopicByPath(topicPath);
  return topic?.slides ? topic : undefined;
}

export function getTopicByFlashcardsPath(path: string): TopicData | undefined {
  if (!path.endsWith(FLASHCARDS_SUFFIX)) return undefined;
  const topicPath = path.slice(0, -FLASHCARDS_SUFFIX.length);
  const topic = getTopicByPath(topicPath);
  return topic && getFlashcardsForTopic(topic).length > 0 ? topic : undefined;
}