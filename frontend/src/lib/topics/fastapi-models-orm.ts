import { TopicData } from "@/lib/types/topic";

export const fastapiModelsOrm: TopicData = {
  slug: "models-orm-banco-de-dados",
  title: "Capítulo 7 — Conectando o FastAPI ao banco de dados",
  subtitle: "Saindo da lista em memória: o que é um ORM, as partes do SQLAlchemy (Core, ORM, engine e session), a diferença entre model e schema e o nosso primeiro model de missões",
  categorySlug: "fastapi",
  accent: "#009688",
  status: "em-construcao",
  intro:
    "Antes estávamos usando uma lista em memória para armazenar as nossas missões: reiniciava o servidor e perdia tudo. Então agora vamos começar a utilizar o SQLAlchemy com o Alembic para a persistência de dados dentro do banco de dados (falaremos sobre cada um deles conforme a necessidade). Mas antes, um pouco de teoria que vamos precisar entender.",
  objectives: {
    style: "sql",
    items: [
      "Entender por que trocar a lista em memória por um banco de dados",
      "Entender o que é um ORM e os seus benefícios",
      "Conhecer as partes do SQLAlchemy: Core e ORM",
      "Diferenciar a engine da session",
      "Entender a diferença entre o model e o schema do Pydantic",
      "Instalar o SQLAlchemy e criar o registry",
      "Mapear a classe Mission como a tabela missions",
      "Usar o Mapped e o mapped_column nos campos",
      "Entender a ordem dos campos imposta pelo dataclass",
    ],
  },
  sections: [
    {
      heading: "ORM",
      body: "Um ORM (mapeamento objeto-relacional), em poucas palavras, é uma abstração das operações de banco de dados. Por exemplo: imagine que eu quero fazer uma contagem de usuários. Em vez de fazer isto:",
      code: `SELECT COUNT(*) FROM users;`,
      language: "sql",
    },
    {
      heading: "Funções Python no lugar do SQL",
      body: "Eu uso algo como o código abaixo (esse é o jeito do ORM do Django; no SQLAlchemy a escrita muda, mas a ideia é a mesma). Ou seja, uso funções Python para interagir com o banco de dados. Por baixo dos panos essas funções viram SQL, mas aí não é com a gente. Brincadeiras à parte, vale a pena sim saber SQL, independentemente de saber ORM ou não.",
      code: `User.objects.count()`,
      language: "python",
    },
    {
      heading: "Benefícios do ORM",
      body: "No geral, podemos citar como benefícios do uso de ORM:",
      table: {
        headers: ["Benefício", "Por quê"],
        rows: [
          ["Proteção contra SQL Injection", "Os valores são enviados ao banco separados do comando SQL, então o que o usuário digita não vira parte da consulta."],
          ["Classes Python tipadas", "Trabalhamos com classes Python tipadas, com autocomplete e erro no editor, em vez de strings SQL."],
        ],
      },
    },
    {
      heading: "SQLAlchemy",
      body: "A biblioteca que usaremos aqui no FastAPI é o SQLAlchemy. Ela consiste basicamente em:",
      table: {
        headers: ["Parte", "O que é"],
        rows: [
          ["Core", "A camada de baixo, que monta e executa SQL em Python sem precisar de classes. O ORM é construído em cima dela. A gente vai acabar usando um pedaço dela de qualquer jeito: o select(), que usamos para fazer consultas, vem do Core."],
          ["ORM", "Usaremos o ORM do SQLAlchemy para interagir com o nosso banco de dados através do Python."],
          ["Engine", "A engine é basicamente o nosso ponto de contato com o banco de dados: é ela quem faz a conexão com o banco."],
          ["Session", "A session, por sua vez, utiliza a engine para realizar as transações. Ela é a intermediária direta entre o banco de dados e o Python."],
        ],
      },
    },
    {
      heading: "Engine × session",
      body: "Na parte prática vamos perceber a diferença entre a engine e a session com mais facilidade do que na teoria.",
    },
    {
      heading: "Models",
      body: "Como o nome sugere, os models são os nossos modelos de dados: neles ditamos a estrutura dos nossos dados. Sei que pode parecer com o nosso schema do Pydantic, mas o Pydantic é para validação (o que entra e o que sai da API), enquanto o model define como uma informação vai ser guardada na tabela.",
    },
    {
      heading: "Criando o nosso primeiro model",
      body: "Agora vamos para a prática. O primeiro passo é a instalação:",
      code: `uv add sqlalchemy`,
      language: "bash",
    },
    {
      heading: "Imports e o registry",
      body: "Criamos o arquivo app/models.py e começamos pelos imports:",
      code: `from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import Mapped, mapped_column, registry

table_registry = registry()`,
      language: "python",
    },
    {
      heading: "O que cada import faz",
      body: "Importamos o datetime para tipar o campo de data e, do ORM do SQLAlchemy, o Mapped, o mapped_column e o registry (explico cada um abaixo). Do SQLAlchemy diretamente importamos o func, que serve para gerar funções SQL a partir do Python: o func.now() gera now() lá no SQL, que devolve a data e a hora atuais.",
    },
    {
      heading: "O registry",
      body: "Em seguida instanciamos o registry. Ele é como se fosse um catálogo dos nossos models: toda classe registrada nele vira o mapeamento de uma tabela. Ele não cria nada sozinho, apenas guarda a lista de todas as tabelas (o metadata). Em breve vamos usá-lo nos testes e no Alembic.",
    },
    {
      heading: "A classe e o nome da tabela",
      body: "Com o registry pronto, criamos a classe:",
      code: `@table_registry.mapped_as_dataclass()
class Mission:
    __tablename__ = 'missions'`,
      language: "python",
    },
    {
      heading: "O decorator mapped_as_dataclass",
      body: "O decorator @table_registry.mapped_as_dataclass() é um método do objeto que criamos acima. Por isso usa o mesmo nome: estamos chamando o método daquele registry. Se a variável se chamasse catalogo, seria @catalogo.mapped_as_dataclass(). Ele faz duas coisas com a classe: registra a classe no catálogo como uma tabela; e transforma a classe em dataclass, que gera o __init__ automaticamente. É isso que permite fazer Mission(title=\"Escarlate\", reward=50.0).",
    },
    {
      heading: "__tablename__",
      body: "Criamos a classe Mission com o __tablename__ indicando o nome da tabela, que será missions: sempre no plural, por convenção.",
    },
    {
      heading: "Mapped e mapped_column",
      body: "Antes dos campos, vale entender as duas peças que aparecem em cada linha:",
      table: {
        headers: ["Peça", "O que faz"],
        rows: [
          ["Mapped[tipo]", "Apenas tipa o campo. É a partir desse tipo Python que o SQLAlchemy escolhe o tipo da coluna no banco (str → VARCHAR, float → FLOAT). Mapped[int] é obrigatório (NOT NULL). Caso o campo possa ser nulo, fica Mapped[int | None]."],
          ["mapped_column(...)", "Define configurações extras da própria coluna, como chave primária, unique, default, init etc. Obs.: se o campo não precisa de nenhuma configuração extra, o Mapped sozinho basta."],
        ],
      },
    },
    {
      heading: "Os campos",
      body: "Dentro da classe, logo abaixo do __tablename__, ficam os campos:",
      code: `id: Mapped[int] = mapped_column(init=False, primary_key=True)
title: Mapped[str] = mapped_column(unique=True)
reward: Mapped[float]
difficulty: Mapped[int] = mapped_column(default=1)
created_at: Mapped[datetime] = mapped_column(init=False, server_default=func.now())`,
      language: "python",
    },
    {
      heading: "O que cada campo faz",
      body: "Campo por campo:",
      table: {
        headers: ["Campo", "Explicação"],
        rows: [
          ["id", "O primary_key=True marca o campo como chave primária e, por ser um inteiro chave primária, o banco gera o número automaticamente a cada INSERT. Já o init=False tira o campo do __init__, para que não seja necessário passá-lo: quem vai fornecer o ID pra gente é o próprio banco."],
          ["title", "O unique=True serve para que um título não se repita: não pode ter 2 missões \"Escarlate\". Se alguém tentar, o banco recusa com um IntegrityError. Lembrando que atualmente não temos uma validação para isso, então apenas quebraria mesmo, com erro 500 (faremos essa validação depois)."],
          ["reward", "Não precisa de configuração extra, então fica só o Mapped[float], sem mapped_column."],
          ["difficulty", "Com o default, na hora de criar o objeto, o Python coloca o valor 1 caso nenhum valor seja passado."],
          ["created_at", "Diferentemente do default, com server_default=func.now() é o próprio banco de dados que insere a hora atual, no momento do INSERT. Por isso também leva init=False: quem preenche é o banco, não eu."],
        ],
      },
    },
    {
      heading: "O app/models.py completo",
      body: "Juntando tudo, o arquivo fica assim:",
      code: `from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import Mapped, mapped_column, registry

table_registry = registry()


@table_registry.mapped_as_dataclass()
class Mission:
    __tablename__ = 'missions'

    id: Mapped[int] = mapped_column(init=False, primary_key=True)
    title: Mapped[str] = mapped_column(unique=True)
    reward: Mapped[float]
    difficulty: Mapped[int] = mapped_column(default=1)
    created_at: Mapped[datetime] = mapped_column(init=False, server_default=func.now())`,
      language: "python",
    },
    {
      heading: "Model × schema: as validações se complementam",
      body: "Vale lembrar que as regras que colocamos no model não descartam as validações dos schemas: elas se complementam. O schema valida o que entra e sai da API (ex.: reward maior que 0). O model descreve como o dado fica guardado na tabela (tipo, obrigatório, único). Por isso o gt=0 continua no schema e não aparece no model.",
    },
    {
      heading: "Observação: a ordem dos campos",
      body: "Os campos com default devem vir por último: sempre primeiro os campos sem default, depois os com default, para não dar erro já na importação do arquivo. Essa é uma regra do dataclass. Campos com init=False não contam, porque nem entram no __init__. Se eu colocar o difficulty antes do title:",
      code: `TypeError: non-default argument 'title' follows default argument 'difficulty'`,
      language: "text",
    },
  ],
  relatedSlugs: [],
};
