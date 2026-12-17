import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "page",
    translation: "página",
    example: "A phishing site copies a real login page.",
    exampleTranslation: "Um site de phishing copia uma página de login real.",
  },
  {
    term: "pain",
    translation: "dor",
    example: "Where's the pain?",
    exampleTranslation: "Onde tá doendo?",
    more: [
      { label: "Expressão", text: "be in pain = estar com dor.", example: "He was in a lot of pain.", exampleTranslation: "Ele tava com muita dor." },
      { label: "Gíria", text: "a pain = um saco, uma chatice.", example: "Filling out these forms is such a pain.", exampleTranslation: "Preencher esses formulários é um saco." },
    ],
  },
  {
    term: "painfully",
    translation: "dolorosamente / extremamente",
    example: "The silence was painfully long.",
    exampleTranslation: "O silêncio foi dolorosamente longo.",
    more: [
      { label: "Uso", text: "Além do sentido literal, vira intensificador, tipo “de doer” ou “pra caramba”. Só que sempre com coisa incômoda ou constrangedora, nunca com coisa boa." },
      { label: "Expressão", text: "painfully shy = tímido de doer, tímido pra caramba.", example: "As a kid, I was painfully shy.", exampleTranslation: "Quando criança, eu era tímido pra caramba." },
      { label: "Expressão", text: "painfully obvious = óbvio demais, chega a doer.", example: "It was painfully obvious that he was lying.", exampleTranslation: "Era óbvio demais que ele estava mentindo." },
    ],
  },
  {
    term: "painkiller",
    translation: "analgésico, remédio pra dor",
    example: "Take a painkiller and get some rest.",
    exampleTranslation: "Toma um analgésico e descansa.",
    more: [
      { label: "Origem", text: "pain (dor) + killer (que mata)." },
    ],
  },
  {
    term: "pale",
    translation: "pálido",
    example: "She went pale.",
    exampleTranslation: "Ela ficou pálida.",
    more: [
      { label: "Outro sentido", text: "claro, em cores: pale blue = azul claro.", example: "She wore a pale blue dress.", exampleTranslation: "Ela usou um vestido azul claro." },
    ],
  },
  {
    term: "pan",
    translation: "panela rasa, frigideira",
    example: "Heat the pan before adding oil.",
    exampleTranslation: "Esquente a panela antes de colocar óleo.",
    more: [
      { label: "Expressão", text: "frying pan = frigideira.", example: "Fry the eggs in a frying pan.", exampleTranslation: "Frite os ovos na frigideira." },
      { label: "Expressão", text: "cake pan = forma de bolo.", example: "Pour the batter into the cake pan.", exampleTranslation: "Despeje a massa na forma de bolo." },
      { label: "Expressão", text: "baking pan = forma de assar.", example: "Grease the baking pan with butter.", exampleTranslation: "Unte a forma com manteiga." },
    ],
  },
  {
    term: "parent",
    translation: "pai ou mãe; parents = pais",
    example: "My parents live in the countryside.",
    exampleTranslation: "Meus pais moram no interior.",
    more: [
      { label: "Diferença", text: "parents = pais; parentes = relatives.", example: "All my relatives came for Christmas.", exampleTranslation: "Todos os meus parentes vieram pro Natal." },
    ],
  },
  {
    term: "part",
    translation: "parte",
    example: "This is the best part.",
    exampleTranslation: "Essa é a melhor parte.",
    more: [
      { label: "Expressão", text: "as part of = como parte de.", example: "The token is sent as part of every request.", exampleTranslation: "O token é enviado como parte de toda requisição." },
      { label: "Expressão", text: "take part in = participar de.", example: "Do you want to take part in the project?", exampleTranslation: "Você quer participar do projeto?" },
    ],
  },
  {
    term: "party",
    translation: "festa; parte (num acordo)",
    example: "Are you coming to the party?",
    exampleTranslation: "Você vem pra festa?",
    more: [
      { label: "Outro sentido", text: "parte (num acordo).", example: "Both parties signed the contract.", exampleTranslation: "As duas partes assinaram o contrato." },
      { label: "Adjetivo", text: "third-party = de terceiros. First party é a própria plataforma; third party é outra empresa.", example: "Third-party apps access your data.", exampleTranslation: "Apps de terceiros acessam seus dados." },
    ],
  },
  {
    term: "passenger",
    translation: "passageiro",
    example: "All passengers must show their boarding pass.",
    exampleTranslation: "Todos os passageiros precisam mostrar o cartão de embarque.",
  },
  {
    term: "passport",
    translation: "passaporte",
    example: "Don't forget your passport!",
    exampleTranslation: "Não esquece o passaporte!",
    more: [
      { label: "Expressão", text: "passport control = controle de passaportes, a imigração.", example: "There was a long line at passport control.", exampleTranslation: "Tinha uma fila enorme no controle de passaportes." },
    ],
  },
  {
    term: "password",
    translation: "senha",
    example: "The password was leaked.",
    exampleTranslation: "A senha foi vazada.",
    more: [
      { label: "Expressão", text: "password reset = redefinição de senha.", example: "I clicked the password reset link, but nothing came.", exampleTranslation: "Cliquei no link de redefinição de senha, mas não chegou nada." },
    ],
  },
  {
    term: "patch",
    translation: "correção, remendo / corrigir",
    example: "Install the latest security patch.",
    exampleTranslation: "Instale a última correção de segurança.",
    conjugation: { base: "patch", past: "patched", participle: "patched", irregular: false },
    more: [
      { label: "Verbo", text: "patch = corrigir.", example: "Developers must patch their apps.", exampleTranslation: "Os desenvolvedores precisam corrigir seus apps." },
      { label: "Em tecnologia", text: "PATCH é o método HTTP de atualização parcial.", example: "Use PATCH to update only the user's email.", exampleTranslation: "Usa PATCH pra atualizar só o email do usuário." },
      { label: "Expressão", text: "apply a patch = aplicar uma correção.", example: "We need to apply a patch to the server tonight.", exampleTranslation: "A gente precisa aplicar uma correção no servidor hoje à noite." },
      { label: "Outro sentido", text: "remendo (de roupa).", example: "My jeans have a patch on the knee.", exampleTranslation: "Minha calça jeans tem um remendo no joelho." },
    ],
  },
  {
    term: "pattern",
    translation: "padrão",
    example: "This is a common design pattern in software.",
    exampleTranslation: "Esse é um padrão de projeto comum em software.",
    more: [
      { label: "Expressão", text: "design pattern = padrão de projeto.", example: "Learning design patterns made me a better developer.", exampleTranslation: "Aprender padrões de projeto me fez um desenvolvedor melhor." },
    ],
  },
  {
    term: "pawn",
    translation: "peão (xadrez) / alguém manipulado",
    example: "He was just a pawn in their plan.",
    exampleTranslation: "Ele era só uma peça no plano deles.",
    more: [
      { label: "Expressão", text: "move a pawn = mover um peão.", example: "It's your turn, move a pawn.", exampleTranslation: "É sua vez, move um peão." },
      { label: "Verbo", text: "penhorar.", example: "He had to pawn his watch to pay the rent.", exampleTranslation: "Ele teve que penhorar o relógio pra pagar o aluguel." },
      { label: "No xadrez", text: "pawn = peão.", example: "I lost a pawn early in the game.", exampleTranslation: "Perdi um peão no começo da partida." },
    ],
  },
  {
    term: "payload",
    translation: "carga de dados",
    example: "Keep the payload small.",
    exampleTranslation: "Mantenha o payload pequeno.",
    more: [
      { label: "Expressão", text: "thin payload = payload mínimo, só com o aviso de que algo mudou.", example: "The webhook sends a thin payload with just the event ID.", exampleTranslation: "O webhook manda um payload mínimo, só com o ID do evento." },
      { label: "Expressão", text: "payload creep = o payload que vai inchando.", example: "Watch out for payload creep as you add new fields.", exampleTranslation: "Cuidado com o payload inchando conforme você adiciona campos novos." },
    ],
  },
  {
    term: "peeler",
    translation: "descascador",
    example: "Use a peeler for the potatoes.",
    exampleTranslation: "Use um descascador pras batatas.",
  },
  {
    term: "pen",
    translation: "caneta",
    example: "I'm holding a pen.",
    exampleTranslation: "Tô segurando uma caneta.",
    more: [
      { label: "Expressão", text: "pen drive = pen drive, também chamado de USB stick.", example: "I saved the files on a pen drive.", exampleTranslation: "Salvei os arquivos num pen drive." },
    ],
  },
  {
    term: "pendant",
    translation: "pingente",
    example: "She wore a silver pendant.",
    exampleTranslation: "Ela usava um pingente de prata.",
    more: [
      { label: "Exemplo", example: "The pendant glowed.", exampleTranslation: "O pingente brilhou." },
    ],
  },
  {
    term: "pharmacist",
    translation: "farmacêutico",
    example: "Ask the pharmacist before taking it.",
    exampleTranslation: "Pergunta pro farmacêutico antes de tomar.",
  },
  {
    term: "pharmacy",
    translation: "farmácia",
    example: "Is there a pharmacy near here?",
    exampleTranslation: "Tem uma farmácia aqui perto?",
    more: [
      { label: "Parecido", text: "drugstore (EUA), chemist's (Reino Unido)." },
      { label: "Expressão", text: "24-hour pharmacy = farmácia 24 horas.", example: "Is there a 24-hour pharmacy around here?", exampleTranslation: "Tem alguma farmácia 24 horas por aqui?" },
    ],
  },
  {
    term: "phase",
    translation: "fase",
    example: "This is useful during the brainstorming phase.",
    exampleTranslation: "Isso é útil durante a fase de brainstorming.",
  },
  {
    term: "phishing",
    translation: "golpe pra roubar dados",
    example: "A phishing site copies a real login page.",
    exampleTranslation: "Um site de phishing copia uma página de login real.",
    more: [
      { label: "Origem", text: "Vem de fishing (pescar)." },
    ],
  },
  {
    term: "phone",
    translation: "celular, telefone",
    example: "I broke my phone.",
    exampleTranslation: "Quebrei meu celular.",
  },
  {
    term: "photo",
    translation: "foto",
    example: "Hold still, I'm taking the photo.",
    exampleTranslation: "Fica parado, tô tirando a foto.",
    more: [
      { label: "Expressão", text: "take a photo = tirar uma foto.", example: "Can you take a photo of us?", exampleTranslation: "Você pode tirar uma foto da gente?" },
    ],
  },
  {
    term: "piece",
    translation: "pedaço; peça",
    example: "Can I have a piece of pizza?",
    exampleTranslation: "Posso pegar um pedaço de pizza?",
    more: [
      { label: "No xadrez", text: "piece = peça. Na conversa, inclui o peão; no sentido técnico, pieces são só as outras, por isso se diz pieces and pawns.", example: "Which piece do you want to move?", exampleTranslation: "Qual peça você quer mover?" },
    ],
  },
  {
    term: "pill",
    translation: "comprimido, pílula",
    example: "Take one pill every eight hours.",
    exampleTranslation: "Tome um comprimido a cada oito horas.",
    more: [
      { label: "Expressão", text: "sleeping pill = remédio pra dormir.", example: "She takes a sleeping pill at night.", exampleTranslation: "Ela toma remédio pra dormir à noite." },
    ],
  },
  {
    term: "pilot",
    translation: "piloto",
    example: "The pilot said we're about to land.",
    exampleTranslation: "O piloto disse que a gente tá quase pousando.",
    more: [
      { label: "Outro sentido", text: "piloto, teste: pilot episode = episódio piloto.", example: "I watched the pilot episode last night.", exampleTranslation: "Assisti o episódio piloto ontem à noite." },
    ],
  },
  {
    term: "pin",
    translation: "cravada / cravar; alfinete",
    example: "The bishop pins the knight to the king.",
    exampleTranslation: "O bispo crava o cavalo contra o rei.",
    conjugation: { base: "pin", past: "pinned", participle: "pinned", irregular: false },
    more: [
      { label: "Uso", text: "A peça cravada não pode se mover sem expor uma peça mais valiosa." },
      { label: "Substantivo", text: "pin = cravada.", example: "That pin won the game.", exampleTranslation: "Aquela cravada ganhou a partida." },
      { label: "Outro sentido", text: "alfinete.", example: "I need a pin to fix my shirt.", exampleTranslation: "Preciso de um alfinete pra arrumar a camisa." },
      { label: "Outro sentido", text: "fixar (uma mensagem, um post).", example: "Pin this message to the top of the chat.", exampleTranslation: "Fixa essa mensagem no topo do chat." },
    ],
  },
  {
    term: "pitcher",
    translation: "jarra (EUA)",
    example: "Fill the pitcher with water.",
    exampleTranslation: "Encha a jarra com água.",
    more: [
      { label: "Exemplo", example: "a pitcher of juice", exampleTranslation: "uma jarra de suco" },
      { label: "Outro sentido", text: "arremessador (no beisebol).", example: "The pitcher threw the ball very fast.", exampleTranslation: "O arremessador jogou a bola muito rápido." },
      { label: "Parecido", british: true, text: "jug." },
    ],
  },
  {
    term: "pizza",
    translation: "pizza",
    example: "Pizza tonight? I'm down.",
    exampleTranslation: "Pizza hoje? Tô dentro.",
  },
  {
    term: "place",
    translation: "lugar; casa de alguém",
    example: "I like the vibe of this place.",
    exampleTranslation: "Gosto do clima desse lugar.",
    more: [
      { label: "Outro sentido", text: "someone's place = a casa de alguém.", example: "Can I crash at your place tonight?", exampleTranslation: "Posso dormir na sua casa hoje?" },
    ],
  },
  {
    term: "plane",
    translation: "avião",
    example: "The plane will take off in ten minutes.",
    exampleTranslation: "O avião vai decolar em dez minutos.",
    more: [
      { label: "Parecido", text: "airplane (EUA), aeroplane (Reino Unido)." },
    ],
  },
  {
    term: "plate",
    translation: "prato (raso)",
    example: "Put the food on the plate.",
    exampleTranslation: "Coloque a comida no prato.",
  },
  {
    term: "platform",
    translation: "plataforma",
    example: "How the platform is perceived matters.",
    exampleTranslation: "Importa como a plataforma é percebida.",
  },
  {
    term: "please",
    translation: "por favor / agradar",
    example: "Turn on the lights, please.",
    exampleTranslation: "Acende as luzes, por favor.",
    conjugation: { base: "please", past: "pleased", participle: "pleased", irregular: false },
    more: [
      { label: "Verbo", text: "please = agradar.", example: "You can't please everyone.", exampleTranslation: "Não dá pra agradar todo mundo." },
      { label: "Adjetivo", text: "pleased = satisfeito, contente.", example: "I'm pleased with the result.", exampleTranslation: "Estou satisfeito com o resultado." },
      { label: "Expressão", text: "pleased with himself/herself/itself = satisfeito consigo mesmo (meio convencido).", example: "He is pleased with himself.", exampleTranslation: "Ele está satisfeito consigo mesmo." },
    ],
  },
  {
    term: "pleasure",
    translation: "prazer",
    example: "It's a pleasure to meet you.",
    exampleTranslation: "É um prazer te conhecer.",
    more: [
      { label: "Expressão", text: "my pleasure = o prazer é meu; de nada.", example: "Thanks for the help! My pleasure.", exampleTranslation: "Valeu pela ajuda! De nada, foi um prazer." },
    ],
  },
  {
    term: "plumbing",
    translation: "encanamento",
    example: "The plumbing in this house is old.",
    exampleTranslation: "O encanamento dessa casa é velho.",
  },
  {
    term: "point",
    translation: "ponto; momento",
    example: "That's a good point.",
    exampleTranslation: "Esse é um bom ponto.",
    more: [
      { label: "Expressão", text: "point in time = momento específico.", example: "A guide gives information at a certain point in time.", exampleTranslation: "Um guia dá informação num momento específico." },
      { label: "Expressão", text: "at this point in time = neste momento.", example: "At this point in time, we can't change the API.", exampleTranslation: "Neste momento, a gente não pode mudar a API." },
      { label: "Expressão", text: "at some point = em algum momento.", example: "At some point, you’ll need to revoke access.", exampleTranslation: "Em algum momento, você vai precisar revogar o acesso." },
      { label: "Expressão", text: "at this point = a essa altura.", example: "At this point, we can't cancel the trip.", exampleTranslation: "A essa altura, a gente não pode cancelar a viagem." },
      { label: "Expressão", text: "at one point = em certo momento do passado.", example: "At one point, I almost gave up.", exampleTranslation: "Em certo momento, eu quase desisti." },
      { label: "Expressão", text: "on point = no ponto, impecável.", example: "Her presentation was on point.", exampleTranslation: "A apresentação dela foi impecável." },
    ],
  },
  {
    term: "policy",
    translation: "política, regra",
    example: "The policy prohibits users from sharing passwords.",
    exampleTranslation: "A política proíbe os usuários de compartilharem senhas.",
    more: [
      { label: "Expressão", text: "privacy policy = política de privacidade.", example: "Nobody reads the privacy policy.", exampleTranslation: "Ninguém lê a política de privacidade." },
    ],
  },
  {
    term: "poor",
    translation: "pobre, mas também ruim, fraco",
    example: "The app has poor performance.",
    exampleTranslation: "O app tem um desempenho ruim.",
    more: [
      { label: "Exemplo", example: "We have a poor connection.", exampleTranslation: "Nossa conexão está ruim." },
      { label: "Outro sentido", text: "pobre: a poor family = uma família pobre.", example: "He grew up in a poor family.", exampleTranslation: "Ele cresceu numa família pobre." },
      { label: "Expressão", text: "Poor guy! = coitado!", example: "Poor guy, he lost his job yesterday.", exampleTranslation: "Coitado, ele perdeu o emprego ontem." },
      { label: "Oposto", text: "good (em qualidade)." },
      { label: "Expressão", text: "Poor thing! = coitadinho!", example: "Poor thing!", exampleTranslation: "Coitadinho!" },
    ],
  },
  {
    term: "position",
    translation: "posição",
    example: "The position is equal.",
    exampleTranslation: "A posição está igual.",
    more: [
      { label: "Outro sentido", text: "cargo, vaga de emprego.", example: "She applied for a position at the bank.", exampleTranslation: "Ela se candidatou a uma vaga no banco." },
    ],
  },
  {
    term: "pot",
    translation: "panela funda (alta)",
    example: "Put water in the pot.",
    exampleTranslation: "Coloque água na panela.",
    more: [
      { label: "Expressão", text: "moka pot = cafeteira italiana.", example: "I make coffee in a moka pot.", exampleTranslation: "Eu faço café numa cafeteira italiana." },
    ],
  },
  {
    term: "potato",
    translation: "batata",
    example: "Next to the production bug, this is small potatoes.",
    exampleTranslation: "Perto do bug em produção, isso é fichinha.",
    more: [
      { label: "Plural", text: "potatoes." },
      { label: "Expressão", text: "small potatoes = coisa pequena, fichinha.", example: "Compared to last year's losses, this is small potatoes.", exampleTranslation: "Comparado ao prejuízo do ano passado, isso é fichinha." },
      { label: "Expressão", text: "couch potato = preguiçoso que vive no sofá.", example: "Stop being a couch potato and go for a walk.", exampleTranslation: "Para de ser preguiçoso e vai dar uma caminhada." },
    ],
  },
  {
    term: "poultry",
    translation: "aves (frango, peru, pato)",
    example: "Cook poultry until it's well done.",
    exampleTranslation: "Cozinhe a ave até ficar bem passada.",
    more: [
      { label: "Uso", text: "Termo geral, sem plural.", example: "The market sells meat and poultry.", exampleTranslation: "O mercado vende carne e aves." },
    ],
  },
  {
    term: "powerful",
    translation: "poderoso, forte",
    example: "The preaching was powerful.",
    exampleTranslation: "A pregação foi poderosa.",
  },
  {
    term: "prescription",
    translation: "receita médica",
    example: "You need a prescription for this medicine.",
    exampleTranslation: "Você precisa de receita pra esse remédio.",
    more: [
      { label: "Expressão", text: "fill a prescription = aviar uma receita, comprar o que ela pede.", example: "Can you fill this prescription?", exampleTranslation: "Você consegue aviar essa receita?" },
      { label: "Verbo", text: "prescribe = receitar.", example: "The doctor prescribed a painkiller.", exampleTranslation: "O médico receitou um analgésico." },
    ],
  },
  {
    term: "presentation",
    translation: "apresentação",
    example: "Her presentation was on point.",
    exampleTranslation: "A apresentação dela foi impecável.",
  },
  {
    term: "prevalence",
    translation: "prevalência",
    example: "The prevalence of phishing attacks is growing.",
    exampleTranslation: "A prevalência de ataques de phishing tá crescendo.",
  },
  {
    term: "prevalent",
    translation: "predominante, comum, muito difundido",
    example: "SQL injection is a prevalent attack.",
    exampleTranslation: "SQL injection é um ataque muito comum.",
    more: [
      { label: "Substantivo", text: "prevalence.", example: "The prevalence of this bug surprised the team.", exampleTranslation: "A prevalência desse bug surpreendeu o time." },
      { label: "Parecido", text: "common, widespread." },
    ],
  },
  {
    term: "previous",
    translation: "anterior",
    example: "In the previous chapter, we covered security.",
    exampleTranslation: "No capítulo anterior, vimos segurança.",
  },
  {
    term: "previously",
    translation: "anteriormente, antes",
    example: "You previously named the resources “users”.",
    exampleTranslation: "Você nomeou antes os recursos de “users”.",
  },
  {
    term: "prickly",
    translation: "espinhoso, irritadiço",
    example: "A prickly cactus.",
    exampleTranslation: "Um cacto espinhoso.",
    more: [
      { label: "Outro sentido", text: "pessoa: a prickly character = alguém que se irrita fácil.", example: "He's a prickly character.", exampleTranslation: "Ele é alguém que se irrita fácil." },
    ],
  },
  {
    term: "pride",
    translation: "orgulho",
    example: "She spoke about her son with pride.",
    exampleTranslation: "Ela falou do filho com orgulho.",
  },
  {
    term: "prison",
    translation: "prisão",
    example: "He spent five years in prison.",
    exampleTranslation: "Ele passou cinco anos na prisão.",
  },
  {
    term: "prisoner",
    translation: "prisioneiro",
    example: "The prisoner escaped last night.",
    exampleTranslation: "O prisioneiro fugiu ontem à noite.",
    more: [
      { label: "Exemplo", example: "They took her prisoner.", exampleTranslation: "Eles a capturaram." },
      { label: "Palavra relacionada", text: "prison = prisão." },
      { label: "Expressão", text: "take someone prisoner = capturar alguém.", example: "The soldiers took him prisoner.", exampleTranslation: "Os soldados capturaram ele." },
      { label: "Expressão", text: "prisoner of war = prisioneiro de guerra.", example: "My grandfather was a prisoner of war.", exampleTranslation: "Meu avô foi prisioneiro de guerra." },
    ],
  },
  {
    term: "problem",
    translation: "problema",
    example: "Don't try to solve too many problems at once.",
    exampleTranslation: "Não tenta resolver problemas demais de uma vez.",
    more: [
      { label: "Expressão", text: "no problem = sem problema, de nada.", example: "Thanks for the ride! No problem.", exampleTranslation: "Valeu pela carona! De nada." },
    ],
  },
  {
    term: "procedure",
    translation: "procedimento",
    example: "RPC stands for Remote Procedure Call.",
    exampleTranslation: "RPC significa Remote Procedure Call (chamada de procedimento remoto).",
    more: [
      { label: "Em tecnologia", text: "Remote Procedure Call (RPC).", example: "gRPC is a popular Remote Procedure Call framework.", exampleTranslation: "O gRPC é um framework popular de Remote Procedure Call." },
    ],
  },
  {
    term: "production",
    translation: "produção",
    example: "Next to the production bug, this is small potatoes.",
    exampleTranslation: "Perto do bug em produção, isso é fichinha.",
    more: [
      { label: "Em tecnologia", text: "production (prod) = ambiente onde o sistema roda pros usuários de verdade.", example: "Never test new code directly in production.", exampleTranslation: "Nunca testa código novo direto em produção." },
    ],
  },
  {
    term: "profit",
    translation: "lucro",
    example: "The company made a huge profit this year.",
    exampleTranslation: "A empresa teve um lucro enorme esse ano.",
  },
  {
    term: "project",
    translation: "projeto",
    example: "He screwed up the whole project.",
    exampleTranslation: "Ele estragou o projeto inteiro.",
    more: [
      { label: "Verbo", text: "project = projetar, prever.", example: "Sales are projected to grow next year.", exampleTranslation: "A previsão é que as vendas cresçam ano que vem." },
    ],
  },
  {
    term: "promotion",
    translation: "promoção",
    example: "Promotion happens when a pawn reaches the last rank.",
    exampleTranslation: "A promoção acontece quando o peão chega na última fileira.",
    more: [
      { label: "Outro sentido", text: "promoção no trabalho.", example: "She got a promotion last year.", exampleTranslation: "Ela foi promovida no ano passado." },
    ],
  },
  {
    term: "prone",
    translation: "propenso",
    example: "He's prone to colds.",
    exampleTranslation: "Ele vive pegando resfriado.",
    more: [
      { label: "Exemplo", example: "Manual deployments are error-prone.", exampleTranslation: "Deploys manuais são propensos a erros." },
    ],
  },
  {
    term: "proof",
    translation: "prova (evidência)",
    example: "Do you have proof?",
    exampleTranslation: "Você tem provas?",
    more: [
      { label: "Expressão", text: "proof of payment = comprovante de pagamento.", example: "Please send the proof of payment by email.", exampleTranslation: "Por favor, manda o comprovante de pagamento por email." },
      { label: "Em tecnologia", text: "proof of concept (POC) = prova de conceito.", example: "We built a quick proof of concept in two days.", exampleTranslation: "A gente fez uma prova de conceito rápida em dois dias." },
      { label: "Verbo", text: "prove = provar.", example: "Can you prove it?", exampleTranslation: "Você consegue provar isso?" },
      { label: "Uso", text: "No sentido de evidência, é incontável: I have proof, e não I have a proof." },
      { label: "Sufixo", text: "-proof no fim da palavra quer dizer “à prova de”: waterproof (à prova d’água), bulletproof (à prova de balas)." },
    ],
  },
  {
    term: "proud",
    translation: "orgulhoso",
    example: "I’m so proud of you.",
    exampleTranslation: "Estou muito orgulhoso de você.",
    more: [
      { label: "Uso", text: "proud of + algo/alguém." },
      { label: "Substantivo", text: "pride = orgulho.", example: "He swallowed his pride and asked for help.", exampleTranslation: "Ele engoliu o orgulho e pediu ajuda." },
    ],
  },
  {
    term: "provider",
    translation: "provedor",
    example: "The provider issues a token.",
    exampleTranslation: "O provedor emite um token.",
    more: [
      { label: "Expressão", text: "API provider = quem oferece a API.", example: "The API provider changed the pricing again.", exampleTranslation: "Quem oferece a API mudou os preços de novo." },
      { label: "Expressão", text: "cloud provider = provedor de nuvem.", example: "We're moving to a new cloud provider.", exampleTranslation: "A gente tá mudando pra um novo provedor de nuvem." },
      { label: "Verbo", text: "provide = fornecer.", example: "The hotel provides free breakfast.", exampleTranslation: "O hotel fornece café da manhã de graça." },
    ],
  },
  {
    term: "pub",
    translation: "pub, bar",
    british: true,
    example: "He went to the pub with his mates.",
    exampleTranslation: "Ele foi ao pub com os amigos.",
  },
  {
    term: "pulse",
    translation: "pulso, pulsação",
    example: "I could feel his pulse.",
    exampleTranslation: "Eu conseguia sentir o pulso dele.",
    more: [
      { label: "Exemplo", example: "Her pulse was racing.", exampleTranslation: "O coração dela estava disparado." },
      { label: "Verbo", text: "to pulse = pulsar.", example: "The music pulsed through the room.", exampleTranslation: "A música pulsava pela sala." },
    ],
  },
  {
    term: "putrid",
    translation: "podre",
    example: "A putrid smell came from the trash.",
    exampleTranslation: "Um cheiro podre vinha do lixo.",
    more: [
      { label: "Observação", text: "Cheiro de coisa apodrecendo." },
    ],
  },
  {
    term: "puzzle",
    translation: "problema de xadrez; quebra-cabeça",
    example: "I solved the daily puzzle.",
    exampleTranslation: "Resolvi o problema do dia.",
    more: [
      { label: "Expressão", text: "solve a puzzle = resolver um problema.", example: "It took me ten minutes to solve this puzzle.", exampleTranslation: "Levei dez minutos pra resolver esse problema." },
      { label: "Outro sentido", text: "quebra-cabeça.", example: "The kids are doing a puzzle.", exampleTranslation: "As crianças estão montando um quebra-cabeça." },
    ],
  },
];
