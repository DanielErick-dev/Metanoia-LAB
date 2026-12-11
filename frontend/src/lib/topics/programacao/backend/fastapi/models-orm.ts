import { TopicData } from "@/lib/types/topic";

export const fastapiModelsOrm: TopicData = {
  slug: "models-orm-banco-de-dados",
  title: "Capítulo 7 — Conectando o FastAPI ao banco de dados",
  subtitle: "Saindo da lista em memória: o que é um ORM, as partes do SQLAlchemy (Core, ORM, engine e session), a diferença entre model e schema, o nosso primeiro model de missões, o primeiro teste gravando e lendo direto do banco e a configuração do Alembic com a primeira migração",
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
      "Entender o caminho do model até o banco com a analogia do restaurante",
      "Criar a fixture session com um banco SQLite em memória",
      "Testar a criação e a busca de uma missão direto no banco",
      "Criar o Settings com a URL do banco",
      "Entender o que é o Alembic e para que servem as migrações",
      "Inicializar o Alembic e conhecer os arquivos gerados",
      "Ligar o env.py ao table_registry e ao Settings",
      "Gerar a primeira migração com o autogenerate",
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
          ["Engine", "É o nosso ponto de contato com o banco de dados: é ela quem faz a conexão."],
          ["Session", "Utiliza a engine para realizar as transações. É a intermediária direta entre o banco de dados e o Python. Mais abaixo, quando formos testar o model, a analogia do restaurante deixa a diferença entre as duas bem mais clara."],
        ],
      },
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
      body: "Os campos com default devem vir por último: sempre primeiro os campos sem default, depois os com default, para não dar erro já na importação do arquivo. Essa é uma regra do dataclass. Campos com init=False não contam, porque nem entram no __init__. Se eu colocar o difficulty antes do title, o SQLAlchemy embrulha o TypeError do dataclass num erro dele:",
      code: `sqlalchemy.exc.InvalidRequestError: Python dataclasses error encountered when creating dataclass for 'Mission': TypeError("non-default argument 'title' follows default argument 'difficulty'").`,
      language: "text",
    },
    {
      heading: "Testando o model direto no banco",
      body: "Antes de ligarmos a API no banco, queremos provar que uma missão consegue ser gravada e lida. Por isso o teste fala direto com o banco, sem rota e sem TestClient. Se algo der errado aqui, sabemos que o problema é o model ou o banco, e não a API.",
    },
    {
      heading: "Analogia: o restaurante",
      body: "Para fazermos uma analogia que ajude nos próximos passos, imagine um restaurante:",
      table: {
        headers: ["Peça", "No restaurante", "O que é de verdade"],
        rows: [
          ["Banco de dados", "A despensa do nosso restaurante, onde ficam todas as comidas.", "Onde ficam os nossos dados."],
          ["Tabela", "Uma prateleira etiquetada dentro dessa despensa.", "A tabela missions."],
          ["Model", "A etiqueta da prateleira, que descreve a categoria de alimentos que entra nela.", "Descreve que dados entram nessa tabela."],
          ["table_registry", "O caderno do gerente, onde cada etiqueta nova é anotada.", "Registra os nossos models."],
          [".metadata", "A planta da despensa que sai do caderno do gerente, com todas as prateleiras e o que vai em cada uma.", "A lista de tabelas e colunas."],
          ["engine", "A porta entre o salão e a despensa. É através dela que conseguimos nos comunicar com a despensa.", "A conexão com o banco de dados."],
          ["create_all()", "O marceneiro. Ele pega a planta com as informações, passa pela porta e monta todas as prateleiras da despensa.", "Cria as tabelas."],
          ["session", "O garçom que nos atende.", "Estabelece a conversa com o banco de dados utilizando a engine."],
          ["session.add()", "O garçom anotando na comanda o que você quer pedir. A cozinha não sabe de nada nesse momento.", "O banco de dados ainda não recebeu nada."],
          ["session.commit()", "O garçom entrega a comanda e tudo é feito de uma só vez.", "Grava todas as informações no banco de dados."],
          ["select + scalar", "Você pedindo ao garçom uma comida específica da prateleira da despensa.", "Busca no banco."],
          ["drop_all()", "O marceneiro desmontando as prateleiras.", "Apaga as tabelas."],
          ["engine.dispose()", "Trancar a porta entre o salão e a despensa.", "Fecha a conexão."],
          ["sqlite:///:memory:", "Uma barraca temporária: é montada apenas durante um determinado tempo e desmontada assim que o evento acaba.", "Banco temporário, sempre limpo."],
        ],
      },
    },
    {
      heading: "Diagrama: do model até o banco",
      body: "Juntando tudo, este é o caminho que uma missão percorre, do models.py até virar uma linha na tabela:",
      flow: [
        {
          file: "app/models.py",
          code: "@table_registry.mapped_as_dataclass()",
          label: "A Mission é registrada no table_registry.",
          analogy: "caderno do gerente",
        },
        {
          code: "table_registry.metadata",
          label: "A planta: tabela \"missions\".",
          analogy: "a planta",
        },
        {
          code: "engine",
          label: "A ligação com o banco.",
          analogy: "a porta",
          action: { code: "create_all()", result: "Cria as tabelas no banco." },
        },
        {
          code: "Session(engine)",
          label: "A conversa.",
          analogy: "o garçom",
          action: { code: "add · commit · scalar", result: "Lê e grava linhas nas tabelas." },
        },
      ],
    },
    {
      heading: "A fixture session",
      body: "No nosso conftest.py, junto do client e do reset_missions, vamos criar uma fixture chamada session para estabelecermos a comunicação com um banco de dados em memória e reutilizá-la nos testes. Os imports novos vão lá em cima, com os outros. Clique nos números ao lado das linhas para ver o que cada uma faz:",
      code: `import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.models import table_registry


@pytest.fixture
def session():
    engine = create_engine('sqlite:///:memory:')
    table_registry.metadata.create_all(engine)

    with Session(engine) as session:
        yield session

    table_registry.metadata.drop_all(engine)
    engine.dispose()`,
      language: "python",
      notes: [
        { line: 10, text: "Montamos a nossa barraca temporária e abrimos a porta para a despensa: cria a engine apontando para um SQLite que vive só na memória." },
        { line: 11, text: "O marceneiro (create_all) lê a planta (metadata) do caderno do gerente (table_registry) e monta as prateleiras (cria a tabela missions)." },
        { line: 13, text: "Chama o garçom: abre uma session usando a engine. O with garante que ela é fechada no final, mesmo se o teste quebrar." },
        { line: 14, text: "Entrega o garçom para o teste. O teste roda aqui e, quando termina, a fixture continua da linha seguinte (o mesmo padrão with/yield da fixture client)." },
        { line: 16, text: "O marceneiro desmonta as prateleiras (apaga as tabelas)." },
        { line: 17, text: "Tranca a porta (fecha a conexão)." },
      ],
    },
    {
      heading: "Resumindo a fixture",
      body: "Montar banco → abrir conversa → [teste roda] → fechar conversa → desmontar banco. Assim sempre garantimos um ambiente rápido para os testes (banco temporário em memória, e não no disco) e um ambiente limpo, sem resquícios de testes anteriores.",
    },
    {
      heading: "O primeiro teste do model",
      body: "Agora podemos criar o arquivo tests/test_models.py e testar a criação de uma missão no nosso banco de dados, buscando-a em seguida para ver se realmente está salvando e retornando (executando o fluxo completo do diagrama):",
      code: `from sqlalchemy import select

from app.models import Mission


def test_create_mission(session):
    new_mission = Mission(title='Missão Nova 01', reward=4.5, difficulty=2)
    session.add(new_mission)
    session.commit()
    mission = session.scalar(
        select(Mission).where(Mission.title == 'Missão Nova 01')
    )
    assert mission.title == 'Missão Nova 01'`,
      language: "python",
      notes: [
        { line: 6, text: "Pedimos session no parâmetro da função para que o pytest rode a fixture e nos entregue o garçom (a comunicação com o banco) já pronto." },
        { line: 7, text: "Criamos um objeto Python comum. O banco ainda não sabe dele, btw." },
        { line: 8, text: "O nosso garçom anota na comanda. O nome técnico desse estado é pending: está na session, mas ainda não foi para o banco." },
        { line: 9, text: "O garçom entrega a comanda: o INSERT é enviado e gravado. Agora o banco gera o id e o created_at. Esse \"acumula e manda tudo junto\" se chama Unidade de Trabalho (Unit of Work)." },
        { line: 10, text: "Usamos o scalar para buscar um dado no banco de dados; caso não encontre, ele retorna None." },
        { line: 11, text: "O select(...).where(...) monta a consulta. Equivale a SELECT * FROM missions WHERE title = 'Missão Nova 01'." },
        { line: 13, text: "Confere que a missão voltou do banco com o título certo." },
      ],
    },
    {
      heading: "Rodando os testes",
      body: "Rodamos os testes como de costume. O resultado final é que os 9 testes passam: os 8 da API que já tínhamos mais esse novo teste do model.",
      code: `uv run pytest -v`,
      language: "bash",
    },
    {
      heading: "Configurando o banco com o Alembic",
      body: "Agora que validamos que os testes rodam, vamos iniciar as configurações do ambiente do banco de dados juntamente com o Alembic (explico já já o que ele é). Primeiro criamos, dentro do nosso diretório principal (app), um arquivo de configuração settings.py:",
      code: `from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = 'sqlite:///database.db'`,
      language: "python",
    },
    {
      heading: "A URL do banco",
      body: "Definimos aqui a URL do nosso banco de dados. O certo é colocá-la em um .env, mas para fins didáticos faremos assim APENAS por enquanto.",
    },
    {
      heading: "O banco fora do Git",
      body: "Em seguida, dentro do nosso .gitignore, colocamos o arquivo do banco. Isso porque o banco não pode ser rastreado pelo Git: ele não deve ir para o GitHub, apenas ficar no seu próprio ambiente (seja local, seja produção).",
      code: `database.db`,
      language: "text",
    },
    {
      heading: "Instalando o Alembic",
      body: "Em seguida instalamos o Alembic:",
      code: `uv add alembic`,
      language: "bash",
    },
    {
      heading: "O que é o Alembic",
      body: "O Alembic é a ferramenta oficial de migração de banco de dados do ecossistema SQLAlchemy. Em termos mais simples, ele é como se fosse um Git para a estrutura (schema) do nosso banco de dados. Dentro da nossa analogia, ele seria um engenheiro de reforma: imagine que eu já tenha o banco de dados com vários dados reais cadastrados (uma despensa com várias prateleiras cheias de comida) e preciso adicionar uma nova divisão em uma das prateleiras sem apagar nenhuma das outras. É aqui que entra o Alembic: ele monta a divisão na prateleira sem estragar as comidas que já estão lá e deixa anotado como fazer o rollback (o caminho de volta, desmontar a divisão da prateleira). Em termos técnicos, ele é responsável por versionar as mudanças estruturais no banco de dados.\n\nObs.: se você já usou Django, ele é como o manage.py makemigrations e o manage.py migrate na gestão das migrações.",
    },
    {
      heading: "Inicializando o Alembic",
      body: "Agora que temos ele instalado, precisamos rodar o seu comando de inicialização:",
      code: `uv run alembic init migrations`,
      language: "bash",
    },
    {
      heading: "A estrutura gerada",
      body: "Isso vai gerar a estrutura abaixo. Clique no + ao lado de cada arquivo para ver para que ele serve:",
      code: `migrations/
├── env.py
├── README
├── script.py.mako
└── versions/
alembic.ini`,
      language: "text",
      noteMarker: "plus",
      notes: [
        { line: 2, text: "O motor de execução que o Alembic roda sempre que executamos um comando. É aqui também que fazemos as conexões, como por exemplo com os nossos models." },
        { line: 3, text: "Apenas uma descrição padrão que vem junto dentro da pasta. Pode ignorar." },
        { line: 4, text: "O template das nossas migrações: toda vez que rodarmos alembic revision, o Alembic usa esse arquivo para gerar o novo arquivo Python de migração com todas as informações (veremos mais sobre isso depois)." },
        { line: 5, text: "Guarda o histórico dos arquivos de migração .py (o histórico das reformas do engenheiro)." },
        { line: 6, text: "Um arquivo de configuração bem geral." },
      ],
    },
    {
      heading: "Ajustando o migrations/env.py",
      body: "Agora precisamos ajustar algumas configurações no nosso migrations/env.py. Com as alterações, o começo dele fica assim (o restante do arquivo, com as funções run_migrations_offline e run_migrations_online, continua como veio). Eu tenho o costume de remover os comentários também, mas fica a seu critério:",
      code: `from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

from app.models import table_registry
from app.settings import Settings

config = context.config
config.set_main_option('sqlalchemy.url', Settings().DATABASE_URL)

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = table_registry.metadata`,
      language: "python",
      notes: [
        { line: 8, text: "Importamos o table_registry, o caderno do gerente onde a Mission está registrada." },
        { line: 9, text: "Importamos o Settings que acabamos de criar." },
        { line: 12, text: "Sobrescrevemos a URL do banco para apontar para o nosso banco de dados, vinda do Settings." },
        { line: 17, text: "Entregamos o estado desejado das tabelas do banco: a planta da despensa na mão do engenheiro (o Alembic)." },
      ],
    },
    {
      heading: "Por que não mudar direto no alembic.ini?",
      body: "Possível questionamento: por que não alterar diretamente a variável sqlalchemy.url = driver://user:pass@localhost/dbname do alembic.ini? A resposta é que sobrescrevê-la no env.py nos permite utilizar variáveis de ambiente, evitando a exposição de URLs. Ganhamos também uma única fonte de verdade, que é o Settings: tanto o Alembic quanto a API do FastAPI utilizarão o mesmo Settings.",
    },
    {
      heading: "A primeira migração",
      body: "A partir desse momento temos o nosso Alembic configurado e pronto para gerar a primeira migração:",
      code: `uv run alembic revision --autogenerate -m "create missions table"`,
      language: "bash",
    },
    {
      heading: "O arquivo de migração",
      body: "Com esse comando, o Alembic gera um arquivo de migração dentro da pasta versions, algo como:",
      code: `"""create missions table

Revision ID: c05d5d3d7129
Revises:
Create Date: 2026-12-10 19:07:13.528908

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'c05d5d3d7129'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # ### commands auto generated by Alembic - please adjust! ###
    op.create_table('missions',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('title', sa.String(), nullable=False),
    sa.Column('reward', sa.Double(), nullable=False),
    sa.Column('difficulty', sa.Integer(), nullable=False),
    sa.Column('created_at', sa.DateTime(), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('title')
    )
    # ### end Alembic commands ###


def downgrade() -> None:
    """Downgrade schema."""
    # ### commands auto generated by Alembic - please adjust! ###
    op.drop_table('missions')
    # ### end Alembic commands ###`,
      language: "python",
      notes: [
        { line: 20, text: "upgrade: os comandos que serão executados, de forma organizada." },
        { line: 23, text: "Cria a tabela missions com todas as suas colunas." },
        { line: 35, text: "downgrade: o caminho de volta, que retrocede o que o upgrade fez." },
        { line: 38, text: "Nesse caso, apaga a tabela missions inteira." },
      ],
    },
    {
      heading: "Revisão, não execução",
      body: "Observe que o Alembic descreve exatamente o que ele capturou e o que pretende fazer nessa migração. Essa migração ainda não altera nada no banco de dados, apenas prepara: é uma revisão geral, por isso o comando revision.",
    },
    {
      heading: "O database.db",
      body: "Observe que agora também foi criado o arquivo database.db: ao rodar o comando e verificar que o arquivo não existe, o SQLite já o cria automaticamente, colocando dentro do banco a tabela alembic_version (ainda vazia) para os próximos passos.",
    },
  ],
  relatedSlugs: [],
};
