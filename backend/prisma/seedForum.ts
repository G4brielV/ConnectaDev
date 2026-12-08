import "dotenv/config";
import { createHash } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import {
  FORUM_CONTENT_STATUS,
  FORUM_TOPICS,
} from "../src/modules/forum/constants/forumTopics";
import {
  commentIdParamsSchema,
  postIdParamsSchema,
} from "../src/modules/forum/schemas/forum.schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

// Namespace fixo (RFC 4122) para gerar UUIDs v5 determinísticos e idempotentes no seed
const SEED_UUID_NAMESPACE = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";

function toDeterministicUuid(seedKey: string): string {
  const namespaceBytes = Buffer.from(SEED_UUID_NAMESPACE.replace(/-/g, ""), "hex");
  const hash = createHash("sha1")
    .update(namespaceBytes)
    .update(`connectadev:${seedKey}`)
    .digest();

  // RFC 4122: versão 5 (0101) e variante 1 (10xx)
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;

  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

interface SeedMember {
  id: string;
  name: string;
  email: string;
}

interface SeedComment {
  id: string;
  authorId: string;
  content: string;
  hoursAfterPost: number;
}

interface SeedPost {
  id: string;
  topicSlug: (typeof FORUM_TOPICS)[number]["slug"];
  authorId: string;
  title: string;
  content: string;
  tags: string[];
  viewsCount: number;
  hoursAgo: number;
  upvoterIds: string[];
  comments: SeedComment[];
}

const COMMUNITY_MEMBERS: readonly SeedMember[] = [
  { id: "community-member-01", name: "Mariana Cavalcanti", email: "mariana.cavalcanti@connectadev.community" },
  { id: "community-member-02", name: "Lucas Medeiros", email: "lucas.medeiros@connectadev.community" },
  { id: "community-member-03", name: "Beatriz Vasconcelos", email: "beatriz.vasconcelos@connectadev.community" },
  { id: "community-member-04", name: "Gabriel Nogueira", email: "gabriel.nogueira@connectadev.community" },
  { id: "community-member-05", name: "Camila Alencar", email: "camila.alencar@connectadev.community" },
  { id: "community-member-06", name: "Rafael Santana", email: "rafael.santana@connectadev.community" },
  { id: "community-member-07", name: "Larissa Borba", email: "larissa.borba@connectadev.community" },
  { id: "community-member-08", name: "Matheus Farias", email: "matheus.farias@connectadev.community" },
  { id: "community-member-09", name: "Fernanda Lyra", email: "fernanda.lyra@connectadev.community" },
  { id: "community-member-10", name: "João Pedro Lins", email: "joao.lins@connectadev.community" },
];

const SEED_POSTS: readonly SeedPost[] = [
  // =========================================================================
  // 1. DESENVOLVIMENTO DE SISTEMAS
  // =========================================================================
  {
    id: "seed-forum-post-01",
    topicSlug: "desenvolvimento-de-sistemas",
    authorId: "community-member-07",
    title: "Começando em TypeScript: vale pular JavaScript puro ou estudar os dois?",
    content:
      "Estou concluindo a primeira unidade da trilha de Desenvolvimento de Software e notei que quase todas as vagas de estágio aqui no Recife pedem TypeScript. Faz sentido já começar direto nele ou é melhor dominar JavaScript puro antes?",
    tags: ["TypeScript", "JavaScript", "Iniciantes"],
    viewsCount: 74,
    hoursAgo: 18,
    upvoterIds: [
      "community-member-01",
      "community-member-02",
      "community-member-06",
      "community-member-10",
      "community-member-03",
      "community-member-04",
      "community-member-08",
    ],
    comments: [
      {
        id: "seed-forum-comment-01",
        authorId: "community-member-06",
        content:
          "Foca primeiro em entender bem a base do JavaScript: funções, arrays (map/filter/reduce), objetos e async/await. Assim que isso estiver confortável, migrar para TypeScript fica super natural — ele basicamente adiciona contratos em cima do que você já sabe.",
        hoursAfterPost: 2,
      },
      {
        id: "seed-forum-comment-02",
        authorId: "community-member-10",
        content:
          "Concordo demais! Uma dica boa é não usar `any` quando começar com TS. Definir interfaces para os retornos da API já evita metade dos bugs em React e React Native.",
        hoursAfterPost: 5,
      },
      {
        id: "seed-forum-comment-03",
        authorId: "community-member-01",
        content:
          "No meu primeiro projeto eu comecei em JS e depois converti os arquivos para `.ts` um por um. Foi o jeito mais leve de entender os erros de tipo sem travar.",
        hoursAfterPost: 8,
      },
    ],
  },
  {
    id: "seed-forum-post-02",
    topicSlug: "desenvolvimento-de-sistemas",
    authorId: "community-member-01",
    title: "Como estruturar o primeiro projeto Full Stack para portfólio sem complicar demais?",
    content:
      "Quero montar um projeto completo (API Node + PostgreSQL + app/web) para colocar no GitHub antes das seleções de estágio do próximo semestre. O que vocês consideram essencial ter sem cair em overengineering?",
    tags: ["Full Stack", "Node.js", "Portfólio"],
    viewsCount: 96,
    hoursAgo: 52,
    upvoterIds: [
      "community-member-02",
      "community-member-06",
      "community-member-08",
      "community-member-10",
      "community-member-03",
      "community-member-05",
      "community-member-07",
      "community-member-09",
    ],
    comments: [
      {
        id: "seed-forum-comment-04",
        authorId: "community-member-02",
        content:
          "Autenticação funcionando, validação de entrada (Zod ajuda muito), testes nos fluxos principais e um README claro com prints e instruções para rodar. Recrutador técnico repara muito mais na clareza do código do que em microserviços complexos.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-05",
        authorId: "community-member-08",
        content:
          "Colocar o projeto no ar conta muitos pontos! Dá para subir a API no Render e o Postgres no Neon gratuitamente, assim quem avaliar já testa funcionando de verdade.",
        hoursAfterPost: 7,
      },
      {
        id: "seed-forum-comment-06",
        authorId: "community-member-06",
        content:
          "E escolha um problema real que você conheça — pode ser algo da faculdade, do bairro ou da sua rotina. Na entrevista fica muito mais fácil explicar as decisões técnicas quando o projeto faz sentido pra você.",
        hoursAfterPost: 11,
      },
    ],
  },
  {
    id: "seed-forum-post-03",
    topicSlug: "desenvolvimento-de-sistemas",
    authorId: "community-member-02",
    title: "O que realmente me destravou em Lógica de Programação no início",
    content:
      "No começo eu assistia horas de vídeo e travava na hora de escrever 10 linhas sozinho. O que mudou o jogo foi fazer o teste de mesa no papel antes de codar e praticar 15 minutos todo dia com exercícios curtos. Mais alguém passou por isso?",
    tags: ["Lógica", "Rotina", "Estudos"],
    viewsCount: 58,
    hoursAgo: 120,
    upvoterIds: [
      "community-member-07",
      "community-member-01",
      "community-member-04",
      "community-member-03",
      "community-member-06",
      "community-member-10",
    ],
    comments: [
      {
        id: "seed-forum-comment-07",
        authorId: "community-member-07",
        content:
          "Passei exatamente por isso! A prática diária aqui no app me ajudou a sair do modo 'só assistir aula' e começar a pensar no passo a passo.",
        hoursAfterPost: 4,
      },
      {
        id: "seed-forum-comment-08",
        authorId: "community-member-04",
        content:
          "Escrever o algoritmo em português estruturado antes de abrir o editor ainda me salva até hoje quando o problema tem muitas condições.",
        hoursAfterPost: 9,
      },
    ],
  },

  // =========================================================================
  // 2. IA E DADOS
  // =========================================================================
  {
    id: "seed-forum-post-04",
    topicSlug: "ia-e-dados",
    authorId: "community-member-03",
    title: "SQL ou Python primeiro para conseguir estágio em Dados na RMR?",
    content:
      "Estou em transição de carreira para a área de Dados e fico dividida sobre onde investir mais energia primeiro. Nas vagas daqui de Pernambuco vejo sempre SQL, Python e Power BI juntos. Por onde vocês começariam?",
    tags: ["SQL", "Python", "Dados", "Estágio"],
    viewsCount: 89,
    hoursAgo: 14,
    upvoterIds: [
      "community-member-09",
      "community-member-06",
      "community-member-02",
      "community-member-01",
      "community-member-05",
      "community-member-07",
      "community-member-08",
      "community-member-10",
    ],
    comments: [
      {
        id: "seed-forum-comment-09",
        authorId: "community-member-09",
        content:
          "SQL sem dúvida! Quase todo teste técnico de estágio em dados cobra SELECT, JOIN, GROUP BY e CTEs. Com 3 semanas focadas em SQL você já consegue responder perguntas reais de negócio, e aí entra com Python + Pandas para análises mais ricas.",
        hoursAfterPost: 2,
      },
      {
        id: "seed-forum-comment-10",
        authorId: "community-member-06",
        content:
          "Complementando o que a Fernanda falou: saber modelar bem as tabelas e entender chaves primárias/estrangeiras te ajuda tanto em Dados quanto em Backend se um dia quiser transitar.",
        hoursAfterPost: 4,
      },
      {
        id: "seed-forum-comment-11",
        authorId: "community-member-03",
        content:
          "Faz total sentido! Vou focar no curso gratuito de SQL daqui do app essa semana e montar consultas em cima de um dataset público.",
        hoursAfterPost: 6,
      },
    ],
  },
  {
    id: "seed-forum-post-05",
    topicSlug: "ia-e-dados",
    authorId: "community-member-09",
    title: "Ideia de portfólio: análises usando Dados Abertos do Recife e de Pernambuco",
    content:
      "Em vez de repetir os mesmos projetos do Titanic ou Iris no portfólio, experimentem explorar o Portal de Dados Abertos da Prefeitura do Recife (mobilidade, ciclofaixas, educação, saúde). No meu processo seletivo, apresentar uma análise local chamou muita atenção!",
    tags: ["Dados Abertos", "Recife", "Portfólio", "Analytics"],
    viewsCount: 118,
    hoursAgo: 44,
    upvoterIds: [
      "community-member-03",
      "community-member-05",
      "community-member-01",
      "community-member-02",
      "community-member-04",
      "community-member-06",
      "community-member-07",
      "community-member-08",
      "community-member-10",
    ],
    comments: [
      {
        id: "seed-forum-comment-12",
        authorId: "community-member-03",
        content:
          "Que dica sensacional! Vou olhar os dados de transporte e mobilidade urbana da RMR para fazer meu primeiro notebook em Python.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-13",
        authorId: "community-member-05",
        content:
          "Se quiser transformar os insights em um painel visual bem limpo depois, focar em hierarquia e pouco ruído gráfico faz o projeto saltar aos olhos de quem não é técnico.",
        hoursAfterPost: 6,
      },
      {
        id: "seed-forum-comment-14",
        authorId: "community-member-10",
        content:
          "Isso dá até pauta legal para postar no LinkedIn contando os achados com gráficos claros. Recrutadores do Porto Digital adoram esse tipo de iniciativa.",
        hoursAfterPost: 10,
      },
    ],
  },
  {
    id: "seed-forum-post-06",
    topicSlug: "ia-e-dados",
    authorId: "community-member-10",
    title: "Integrando LLMs em apps: como evitar respostas quebradas da IA?",
    content:
      "Para quem está testando APIs de IA generativa (Gemini, Groq, etc.) em projetos próprios: uma prática que mudou tudo pra mim foi sempre exigir JSON estruturado, validar o retorno com Zod no backend e ter fallback caso um provedor fique fora do ar.",
    tags: ["IA Generativa", "LLMs", "Backend", "Boas Práticas"],
    viewsCount: 67,
    hoursAgo: 98,
    upvoterIds: [
      "community-member-09",
      "community-member-02",
      "community-member-06",
      "community-member-08",
      "community-member-03",
      "community-member-01",
    ],
    comments: [
      {
        id: "seed-forum-comment-15",
        authorId: "community-member-09",
        content:
          "Perfeito! Tratar saída de LLM como dado não confiável (igual input de usuário) e validar o schema evita aqueles crashes aleatórios em demonstração ao vivo.",
        hoursAfterPost: 5,
      },
      {
        id: "seed-forum-comment-16",
        authorId: "community-member-02",
        content:
          "E colocar timeout curto + mensagem amigável pro usuário caso o modelo demore faz toda diferença na experiência mobile.",
        hoursAfterPost: 12,
      },
    ],
  },

  // =========================================================================
  // 3. SEGURANÇA CIBERNÉTICA
  // =========================================================================
  {
    id: "seed-forum-post-07",
    topicSlug: "seguranca-cibernetica",
    authorId: "community-member-04",
    title: "Roadmap realista para começar em Cibersegurança do zero sem gastar nada",
    content:
      "Muita gente acha que Cibersegurança é começar direto rodando ferramenta de invasão, mas a base faz toda diferença. Meu roteiro gratuito que funcionou bem: 1) Redes (TCP/IP, DNS, HTTP/HTTPS); 2) Linux no terminal; 3) OWASP Top 10; 4) Laboratórios práticos na PortSwigger Web Security Academy.",
    tags: ["Cibersegurança", "Roadmap", "Linux", "OWASP"],
    viewsCount: 109,
    hoursAgo: 22,
    upvoterIds: [
      "community-member-08",
      "community-member-06",
      "community-member-02",
      "community-member-01",
      "community-member-07",
      "community-member-09",
      "community-member-10",
      "community-member-03",
    ],
    comments: [
      {
        id: "seed-forum-comment-17",
        authorId: "community-member-08",
        content:
          "A PortSwigger Academy é ouro puro e 100% gratuita! Entender como funciona SQL Injection e XSS na prática muda completamente o jeito que você escreve código também.",
        hoursAfterPost: 2,
      },
      {
        id: "seed-forum-comment-18",
        authorId: "community-member-07",
        content:
          "Salvei esse roteiro! Meu quiz vocacional deu Cibersegurança como área principal e eu estava bem perdida sobre por onde começar.",
        hoursAfterPost: 6,
      },
      {
        id: "seed-forum-comment-19",
        authorId: "community-member-06",
        content:
          "Aprender bem HTTP (headers, cookies, CORS, JWT) já coloca qualquer iniciante muito na frente em entrevistas de AppSec e Backend.",
        hoursAfterPost: 9,
      },
    ],
  },
  {
    id: "seed-forum-post-08",
    topicSlug: "seguranca-cibernetica",
    authorId: "community-member-06",
    title: "Checklist rápido de segurança antes de subir sua API para produção",
    content:
      "Pessoal, antes de publicar qualquer MVP na nuvem, vale conferir 5 itens básicos: 1) `.env` fora do Git; 2) senhas e tokens de recuperação sempre com hash; 3) validação estrita no backend (nunca só no front); 4) sanitização contra XSS; 5) segredos novos para produção separados dos de dev.",
    tags: ["AppSec", "API", "Produção", "Boas Práticas"],
    viewsCount: 91,
    hoursAgo: 64,
    upvoterIds: [
      "community-member-04",
      "community-member-02",
      "community-member-08",
      "community-member-01",
      "community-member-09",
      "community-member-10",
      "community-member-05",
    ],
    comments: [
      {
        id: "seed-forum-comment-20",
        authorId: "community-member-04",
        content:
          "Item 6 bônus: revisar se nenhuma rota administrativa ou de sincronização ficou exposta sem token em produção, e sempre usar HTTPS.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-21",
        authorId: "community-member-02",
        content:
          "Já quase subi uma chave de API sem querer no meu primeiro repo. Hoje sempre checo `git status` e `.gitignore` antes de qualquer commit!",
        hoursAfterPost: 8,
      },
    ],
  },
  {
    id: "seed-forum-post-09",
    topicSlug: "seguranca-cibernetica",
    authorId: "community-member-04",
    title: "Alguém de Recife/RMR afim de montar grupo para CTFs iniciantes?",
    content:
      "Estou resolvendo desafios de Capture The Flag focados em Web e Linux aos sábados de manhã. Se tiver mais gente aqui de Pernambuco começando em segurança e quiser trocar ideia sobre os desafios, comenta aqui!",
    tags: ["CTF", "Comunidade", "Recife", "Networking"],
    viewsCount: 53,
    hoursAgo: 140,
    upvoterIds: [
      "community-member-08",
      "community-member-10",
      "community-member-07",
      "community-member-02",
      "community-member-06",
    ],
    comments: [
      {
        id: "seed-forum-comment-22",
        authorId: "community-member-08",
        content:
          "Eu topo demais! Trabalho com infra/cloud mas quero reforçar muito a parte de segurança de aplicações e containers.",
        hoursAfterPost: 5,
      },
      {
        id: "seed-forum-comment-23",
        authorId: "community-member-10",
        content:
          "Bora! Mesmo atuando mais em mobile, resolver CTF de web ajuda muito a pensar em proteção de endpoints e tokens.",
        hoursAfterPost: 14,
      },
    ],
  },

  // =========================================================================
  // 4. DEVOPS E CLOUD
  // =========================================================================
  {
    id: "seed-forum-post-10",
    topicSlug: "devops-e-cloud",
    authorId: "community-member-08",
    title: "Por que aprender o básico de Docker economiza horas no seu projeto",
    content:
      "Antes eu perdia metade do fim de semana configurando PostgreSQL na máquina de cada colega do grupo. Com um `docker-compose.yml` de 15 linhas e um `Dockerfile` limpo com `.dockerignore`, o time inteiro sobe o mesmo ambiente em segundos e o deploy fica previsível.",
    tags: ["Docker", "PostgreSQL", "DevOps"],
    viewsCount: 79,
    hoursAgo: 28,
    upvoterIds: [
      "community-member-02",
      "community-member-06",
      "community-member-01",
      "community-member-04",
      "community-member-09",
      "community-member-10",
      "community-member-03",
    ],
    comments: [
      {
        id: "seed-forum-comment-24",
        authorId: "community-member-02",
        content:
          "E lembrar de colocar `node_modules` e `.env` no `.dockerignore`! Só isso deixou meu último build Docker mais de 10x menor e super rápido.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-25",
        authorId: "community-member-06",
        content:
          "Outra dica importante: copiar `package.json` e rodar `npm ci` antes de copiar a pasta `src/` aproveita o cache de camadas do Docker toda vez que você altera só código.",
        hoursAfterPost: 6,
      },
      {
        id: "seed-forum-comment-26",
        authorId: "community-member-01",
        content:
          "No começo eu tinha medo de Docker, mas só para subir o Postgres local com `docker compose up -d` já valeu muito aprender.",
        hoursAfterPost: 10,
      },
    ],
  },
  {
    id: "seed-forum-post-11",
    topicSlug: "devops-e-cloud",
    authorId: "community-member-02",
    title: "Stack gratuita para colocar seu MVP no ar: Render + Neon + Expo",
    content:
      "Muita gente pergunta como demonstrar projeto mobile + backend sem pagar servidor caro. Testei subir a API Node/Fastify no Render, o banco PostgreSQL no Neon e o app via Expo/EAS — funciona muito bem para MVPs e apresentações! Só fiquem atentos ao cold start do plano gratuito.",
    tags: ["Deploy", "Render", "Neon", "Cloud"],
    viewsCount: 124,
    hoursAgo: 70,
    upvoterIds: [
      "community-member-08",
      "community-member-01",
      "community-member-06",
      "community-member-10",
      "community-member-09",
      "community-member-03",
      "community-member-04",
      "community-member-05",
      "community-member-07",
    ],
    comments: [
      {
        id: "seed-forum-comment-27",
        authorId: "community-member-08",
        content:
          "Dica de ouro para dia de apresentação: dar um GET no `/health` 2 minutos antes de começar para já acordar o container do plano gratuito!",
        hoursAfterPost: 2,
      },
      {
        id: "seed-forum-comment-28",
        authorId: "community-member-10",
        content:
          "E no Expo, separar `.env.production` com a URL do Render evita esquecer o app apontando para `localhost` na hora de gerar o APK.",
        hoursAfterPost: 7,
      },
    ],
  },
  {
    id: "seed-forum-post-12",
    topicSlug: "devops-e-cloud",
    authorId: "community-member-08",
    title: "Certificação AWS Cloud Practitioner vale a pena para estágio ou melhor focar em prática?",
    content:
      "Vi que algumas empresas do ecossistema de Recife mencionam AWS/Azure como diferencial para estágio. Vocês acham que compensa investir na prova de entrada logo no início ou primeiro construir experiência prática em Linux, redes e CI/CD?",
    tags: ["AWS", "Azure", "Certificação", "Cloud"],
    viewsCount: 62,
    hoursAgo: 156,
    upvoterIds: [
      "community-member-06",
      "community-member-04",
      "community-member-02",
      "community-member-09",
      "community-member-03",
    ],
    comments: [
      {
        id: "seed-forum-comment-29",
        authorId: "community-member-06",
        content:
          "Se você tiver tempo ou voucher gratuito (como o AWS Educate / eventos da comunidade), estudar o conteúdo da certificação organiza muito bem os conceitos. Mas na entrevista técnica, saber explicar um deploy real que você fez pesa ainda mais.",
        hoursAfterPost: 4,
      },
      {
        id: "seed-forum-comment-30",
        authorId: "community-member-04",
        content:
          "Concordo! Usar a trilha de Infraestrutura e Redes + configurar GitHub Actions rodando testes em cada PR já te dá muito assunto prático pra entrevista.",
        hoursAfterPost: 11,
      },
    ],
  },

  // =========================================================================
  // 5. UX/UI E PRODUTO
  // =========================================================================
  {
    id: "seed-forum-post-13",
    topicSlug: "ux-ui-e-produto",
    authorId: "community-member-05",
    title: "Como montar um case de UX/UI forte mesmo sem ter trabalhado na área ainda?",
    content:
      "Muita gente que está começando em UX acha que precisa de cliente pago para ter portfólio. Na verdade, escolher um problema real (como melhorar a busca de vagas ou transporte público na RMR), conversar com 5 usuários reais, prototipar no Figma e mostrar o antes e depois já gera um ótimo case!",
    tags: ["UX/UI", "Portfólio", "Figma", "Produto"],
    viewsCount: 87,
    hoursAgo: 20,
    upvoterIds: [
      "community-member-01",
      "community-member-03",
      "community-member-07",
      "community-member-10",
      "community-member-06",
      "community-member-09",
      "community-member-02",
    ],
    comments: [
      {
        id: "seed-forum-comment-31",
        authorId: "community-member-01",
        content:
          "Mostrar o porquê das decisões (e até o que você testou e descartou) impressiona muito mais do que só jogar 15 telas sem contexto.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-32",
        authorId: "community-member-07",
        content:
          "Adorei essa dica! Vou pegar um fluxo simples de estudo mobile para praticar pesquisa com meus colegas de turma e montar meu primeiro estudo de caso.",
        hoursAfterPost: 6,
      },
      {
        id: "seed-forum-comment-33",
        authorId: "community-member-03",
        content:
          "Para quem vem de outra área, contar como você mapeou a dor do usuário também valoriza muito sua bagagem anterior.",
        hoursAfterPost: 9,
      },
    ],
  },
  {
    id: "seed-forum-post-14",
    topicSlug: "ux-ui-e-produto",
    authorId: "community-member-05",
    title: "Acessibilidade no mobile: pequenos detalhes que elevam muito o nível do app",
    content:
      "Três ajustes simples que sempre reviso com devs antes de publicar um app: contraste mínimo AA em texto sobre fundo claro, área de toque de pelo menos 44px nos botões e `accessibilityLabel` bem escrito em ícones clicáveis. Custa pouco tempo e melhora o app para todo mundo!",
    tags: ["Acessibilidade", "Mobile", "Design System"],
    viewsCount: 69,
    hoursAgo: 78,
    upvoterIds: [
      "community-member-10",
      "community-member-01",
      "community-member-06",
      "community-member-02",
      "community-member-09",
      "community-member-04",
    ],
    comments: [
      {
        id: "seed-forum-comment-34",
        authorId: "community-member-10",
        content:
          "No React Native, usar `hitSlop={8}` em ícones pequenos (como voltar ou favoritar) salva muito a usabilidade em telas menores!",
        hoursAfterPost: 4,
      },
      {
        id: "seed-forum-comment-35",
        authorId: "community-member-01",
        content:
          "E padronizar o formato de botões e cabeçalhos em componentes reutilizáveis evita que cada tela fique com uma cara diferente.",
        hoursAfterPost: 8,
      },
    ],
  },
  {
    id: "seed-forum-post-15",
    topicSlug: "ux-ui-e-produto",
    authorId: "community-member-01",
    title: "Design System enxuto para MVP: o mínimo que vale definir antes de codar",
    content:
      "Quando o prazo é curto, não precisa criar 80 componentes no Figma. Definir 5 cores principais, 2 fontes (UI + mono), escala de raios de borda e 3 variantes de botão já deixa o app com cara profissional do começo ao fim.",
    tags: ["Design Tokens", "MVP", "UI"],
    viewsCount: 56,
    hoursAgo: 132,
    upvoterIds: [
      "community-member-05",
      "community-member-10",
      "community-member-06",
      "community-member-02",
      "community-member-07",
    ],
    comments: [
      {
        id: "seed-forum-comment-36",
        authorId: "community-member-05",
        content:
          "Exato! Documentar os tokens em um arquivo `theme.ts` único garante que design e código falem a mesma língua desde o primeiro dia.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-37",
        authorId: "community-member-06",
        content:
          "Reduz muito o tempo de review também — em vez de ficar chutando hex de cor, todo mundo puxa direto do tema.",
        hoursAfterPost: 10,
      },
    ],
  },

  // =========================================================================
  // 6. CARREIRA E ESTUDOS
  // =========================================================================
  {
    id: "seed-forum-post-16",
    topicSlug: "carreira-e-estudos",
    authorId: "community-member-02",
    title: "Consegui meu primeiro estágio no Porto Digital — o que realmente fez diferença!",
    content:
      "Queria compartilhar uma conquista com vocês: passei no processo de estágio em desenvolvimento no Bairro do Recife! Não tinha experiência prévia, mas o que mais ajudou foi: estudar um pouco todo dia com consistência, ter 2 projetos bem documentados no GitHub, praticar explicando meu código em voz alta e ir a eventos presenciais da comunidade.",
    tags: ["Porto Digital", "Estágio", "Carreira", "Recife"],
    viewsCount: 152,
    hoursAgo: 10,
    upvoterIds: [
      "community-member-01",
      "community-member-03",
      "community-member-04",
      "community-member-05",
      "community-member-06",
      "community-member-07",
      "community-member-08",
      "community-member-09",
      "community-member-10",
    ],
    comments: [
      {
        id: "seed-forum-comment-38",
        authorId: "community-member-07",
        content:
          "Parabéns demais, Lucas!! Isso dá muito ânimo para quem está começando agora. Na entrevista técnica eles cobraram algoritmo difícil ou mais sobre seus projetos?",
        hoursAfterPost: 1,
      },
      {
        id: "seed-forum-comment-39",
        authorId: "community-member-02",
        content:
          "Valeu, Larissa! Foi bem equilibrado: um exercício simples de lógica com arrays e bastante conversa sobre como eu organizei o backend e o banco de dados no meu projeto do GitHub.",
        hoursAfterPost: 2,
      },
      {
        id: "seed-forum-comment-40",
        authorId: "community-member-03",
        content:
          "Que notícia boa! Participar dos encontros presenciais no Recife realmente abre muitas conexões, vou ficar de olho na aba de Eventos daqui.",
        hoursAfterPost: 4,
      },
      {
        id: "seed-forum-comment-41",
        authorId: "community-member-06",
        content:
          "Muito merecido! Constância diária + projetos reais é a combinação que mais gera resultado na entrada no mercado.",
        hoursAfterPost: 6,
      },
    ],
  },
  {
    id: "seed-forum-post-17",
    topicSlug: "carreira-e-estudos",
    authorId: "community-member-07",
    title: "Melhores locais gratuitos com Wi-Fi para estudar tecnologia no Recife e RMR",
    content:
      "Usei a tela de Pontos de Apoio do ConnectaDev essa semana e fui estudar no Compaz Ariano Suassuna — ambiente super tranquilo e Wi-Fi estável! Quais outros lugares gratuitos vocês recomendam pela RMR (bibliotecas, Compaz, polos) para estudar programação?",
    tags: ["Pontos de Apoio", "RMR", "Compaz", "Estudos"],
    viewsCount: 131,
    hoursAgo: 34,
    upvoterIds: [
      "community-member-03",
      "community-member-04",
      "community-member-05",
      "community-member-01",
      "community-member-02",
      "community-member-06",
      "community-member-08",
      "community-member-09",
      "community-member-10",
    ],
    comments: [
      {
        id: "seed-forum-comment-42",
        authorId: "community-member-04",
        content:
          "O Compaz Eduardo Campos (Alto Santa Terezinha) e a Biblioteca Pública do Estado (Santo Amaro) são ótimos também! Na biblioteca pública o silêncio ajuda muito na hora de fazer provas e revisões.",
        hoursAfterPost: 2,
      },
      {
        id: "seed-forum-comment-43",
        authorId: "community-member-05",
        content:
          "Quando estou pelo centro, o espaço público do Bairro do Recife / Cais do Apolo também é super agradável, principalmente no turno da manhã.",
        hoursAfterPost: 5,
      },
      {
        id: "seed-forum-comment-44",
        authorId: "community-member-03",
        content:
          "Adorei saber que o Compaz Ariano Suassuna tem computadores livres e mesas boas — vou testar nesse sábado!",
        hoursAfterPost: 9,
      },
    ],
  },
  {
    id: "seed-forum-post-18",
    topicSlug: "carreira-e-estudos",
    authorId: "community-member-03",
    title: "Transição de carreira trabalhando o dia todo: como manter o ritmo sem burnout?",
    content:
      "Trabalho em horário comercial e só consigo estudar à noite e nos fins de semana. Às vezes bate a ansiedade de ver gente estudando 6h por dia. Como vocês organizam uma rotina sustentável para evoluir de verdade?",
    tags: ["Transição de Carreira", "Rotina", "Saúde Mental"],
    viewsCount: 104,
    hoursAgo: 84,
    upvoterIds: [
      "community-member-09",
      "community-member-05",
      "community-member-06",
      "community-member-01",
      "community-member-02",
      "community-member-07",
      "community-member-08",
      "community-member-10",
    ],
    comments: [
      {
        id: "seed-forum-comment-45",
        authorId: "community-member-09",
        content:
          "Fiz minha transição trabalhando 8h/dia também! O segredo foi definir uma meta mínima bem pé no chão: 30 minutos nos dias corridos (só para manter a ofensiva e não perder o fio) e 2h no sábado. Em 6 meses isso acumula muito mais do que maratonas que te esgotam em duas semanas.",
        hoursAfterPost: 3,
      },
      {
        id: "seed-forum-comment-46",
        authorId: "community-member-05",
        content:
          "Ter uma trilha já estruturada tira metade do cansaço mental porque você não perde 40 minutos decidindo 'o que estudar hoje'.",
        hoursAfterPost: 7,
      },
      {
        id: "seed-forum-comment-47",
        authorId: "community-member-06",
        content:
          "Exatamente! Cada pessoa tem seu ritmo — consistência vence intensidade toda vez. E usar o escudo de ofensiva naqueles dias imprevistos ajuda a não desanimar.",
        hoursAfterPost: 11,
      },
    ],
  },
];

async function main() {
  const nowMs = Date.now();

  // 1. Garante que os 6 tópicos oficiais existem
  const topicIdBySlug = new Map<string, string>();
  for (let index = 0; index < FORUM_TOPICS.length; index++) {
    const topic = FORUM_TOPICS[index];
    const savedTopic = await prisma.forumTopic.upsert({
      where: { slug: topic.slug },
      update: { title: topic.title, sequence: index + 1, isActive: true },
      create: {
        slug: topic.slug,
        title: topic.title,
        sequence: index + 1,
        isActive: true,
      },
    });
    topicIdBySlug.set(topic.slug, savedTopic.id);
  }

  // 2. Cria/atualiza perfis dos membros da comunidade
  for (const member of COMMUNITY_MEMBERS) {
    await prisma.user.upsert({
      where: { id: member.id },
      update: { name: member.name },
      create: {
        id: member.id,
        name: member.name,
        email: member.email,
        emailVerified: true,
        image: null,
        createdAt: new Date(nowMs - 30 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(nowMs - 30 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // 3. Remove registros legados inseridos com IDs fora do formato UUID (cascade remove comentários/votos ligados)
  const { count: removedLegacyPosts } = await prisma.forumPost.deleteMany({
    where: { id: { startsWith: "seed-forum-post-" } },
  });
  await prisma.forumComment.deleteMany({
    where: { id: { startsWith: "seed-forum-comment-" } },
  });
  if (removedLegacyPosts > 0) {
    console.log(`Removed ${removedLegacyPosts} legacy non-UUID forum seed posts.`);
  }

  let postsCount = 0;
  let commentsCount = 0;
  let votesCount = 0;

  // 4. Cria/atualiza posts, comentários e upvotes com UUIDs v5 determinísticos
  for (const post of SEED_POSTS) {
    const topicId = topicIdBySlug.get(post.topicSlug);
    if (!topicId) {
      throw new Error(`Tópico não encontrado: ${post.topicSlug}`);
    }

    const postId = toDeterministicUuid(post.id);
    postIdParamsSchema.parse({ postId });
    const postCreatedAt = new Date(nowMs - post.hoursAgo * 60 * 60 * 1000);

    await prisma.forumPost.upsert({
      where: { id: postId },
      update: {
        topicId,
        topicSlug: post.topicSlug,
        title: post.title,
        content: post.content,
        tags: post.tags,
        status: FORUM_CONTENT_STATUS.PUBLISHED,
      },
      create: {
        id: postId,
        authorId: post.authorId,
        topicId,
        topicSlug: post.topicSlug,
        title: post.title,
        content: post.content,
        tags: post.tags,
        viewsCount: post.viewsCount,
        status: FORUM_CONTENT_STATUS.PUBLISHED,
        createdAt: postCreatedAt,
        updatedAt: postCreatedAt,
      },
    });
    postsCount += 1;

    for (const comment of post.comments) {
      const commentId = toDeterministicUuid(comment.id);
      commentIdParamsSchema.parse({ commentId });
      const commentCreatedAt = new Date(
        Math.min(
          nowMs - 15 * 60 * 1000,
          postCreatedAt.getTime() + comment.hoursAfterPost * 60 * 60 * 1000,
        ),
      );

      await prisma.forumComment.upsert({
        where: { id: commentId },
        update: {
          content: comment.content,
          status: FORUM_CONTENT_STATUS.PUBLISHED,
        },
        create: {
          id: commentId,
          postId,
          authorId: comment.authorId,
          content: comment.content,
          status: FORUM_CONTENT_STATUS.PUBLISHED,
          createdAt: commentCreatedAt,
          updatedAt: commentCreatedAt,
        },
      });
      commentsCount += 1;
    }

    for (const userId of post.upvoterIds) {
      await prisma.forumPostVote.upsert({
        where: { postId_userId: { postId, userId } },
        update: { voteType: "UPVOTE" },
        create: {
          postId,
          userId,
          voteType: "UPVOTE",
        },
      });
      votesCount += 1;
    }
  }

  console.log(
    `Seeded forum community: ${COMMUNITY_MEMBERS.length} members, ${postsCount} posts across ${FORUM_TOPICS.length} topics, ${commentsCount} comments, and ${votesCount} upvotes.`,
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed forum:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
