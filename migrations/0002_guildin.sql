create table if not exists heroes (
  id serial primary key,
  handle text not null unique,
  name text not null,
  title text not null,
  class_name text not null,
  level int not null,
  xp int not null,
  xp_next int not null,
  location text not null,
  headline text not null,
  lore text not null,
  sigil text not null,
  tone text not null check (tone in ('primary', 'ether', 'gold')),
  open_to text not null
);

create table if not exists posts (
  id serial primary key,
  hero_id int not null references heroes (id),
  body text not null,
  relic text,
  created_at timestamptz not null default now(),
  honrar int not null default 0,
  magia int not null default 0,
  epico int not null default 0,
  apoiar int not null default 0
);

create table if not exists comments (
  id serial primary key,
  post_id int not null references posts (id),
  hero_id int not null references heroes (id),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists reaction_marks (
  post_id int not null references posts (id),
  kind text not null check (kind in ('honrar', 'magia', 'epico', 'apoiar')),
  primary key (post_id, kind)
);

create table if not exists quests (
  id serial primary key,
  title text not null,
  guild text not null,
  area text not null,
  level_min int not null,
  modality text not null,
  reward text not null,
  location text not null,
  summary text not null,
  tags text not null
);

create table if not exists applications (
  id serial primary key,
  quest_id int not null unique references quests (id),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists skills (
  id serial primary key,
  hero_id int not null references heroes (id),
  name text not null,
  branch text not null,
  tier text not null,
  endorsements int not null default 0,
  parent_id int references skills (id)
);

create table if not exists skill_endorsements (
  skill_id int primary key references skills (id)
);

create table if not exists experiences (
  id serial primary key,
  hero_id int not null references heroes (id),
  role text not null,
  guild text not null,
  period text not null,
  summary text not null
);

create table if not exists projects (
  id serial primary key,
  hero_id int not null references heroes (id),
  name text not null,
  blurb text not null,
  stack text not null,
  rarity text not null
);

create table if not exists alliances (
  hero_id int primary key references heroes (id),
  created_at timestamptz not null default now()
);

create table if not exists chronicles (
  id serial primary key,
  kicker text not null,
  title text not null,
  body text not null
);

create table if not exists whispers (
  id serial primary key,
  hero_id int not null references heroes (id),
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists posts_created_idx on posts (created_at desc);
create index if not exists comments_post_idx on comments (post_id);
create index if not exists skills_hero_idx on skills (hero_id);

insert into heroes (id, handle, name, title, class_name, level, xp, xp_next, location, headline, lore, sigil, tone, open_to) values
(1, 'lyra', 'Lyra Voss', 'Tecelã de interfaces', 'Arquimaga', 27, 1840, 2500, 'Costa de Âmbar',
 'Arquimaga de interface. Sistemas que cabem na palma.',
 'Lyra aprendeu interface em mapas de campanha, não em slides. Na Costa de Âmbar ela desenha o caminho entre o que o jogador sente e o que o sistema permite. Coleciona contratos curtos, endossos sinceros e a teimosia de fazer caber em qualquer tela.',
 'LV', 'primary', 'HUD, design de sistemas e front arcano'),
(2, 'kael', 'Kael Brom', 'Forjador de performance', 'Engenheiro de Runas', 34, 2100, 2800, 'Forja de Ouro Preto',
 'Shaders, orçamento de GPU e ferramentas que não mentem.',
 'Kael trata frame como recurso sagrado. Se uma runa brilha demais, ele apaga. A forja dele entrega jogos que seguram 60 mesmo no ato do dragão.',
 'KB', 'gold', 'Shaders, performance e ferramentas'),
(3, 'nyx', 'Nyx Calder', 'Contadora de finais', 'Ladina de Narrativa', 22, 900, 1800, 'Véu de Recife',
 'Roteiro, quests e diálogo com consequência.',
 'Nyx escreve finais que o jogador talvez nunca veja. Para ela, narrativa também é persistência: cada escolha fica no grimório.',
 'NC', 'ether', 'Roteiro, quests e diálogo'),
(4, 'bram', 'Bram Holt', 'Exorcista de bugs', 'Paladino de QA', 41, 3200, 4000, 'Bastião de Curitiba',
 'Qualidade, regressão e combate que não cura o inimigo.',
 'Bram caça inteiros que trocam de sinal. O bastião dele trata QA como exorcismo com log, não como fase final apressada.',
 'BH', 'gold', 'QA, regressão e combate'),
(5, 'sera', 'Sera Lun', 'Arauto da taverna', 'Barda de Comunidade', 19, 640, 1400, 'Porto de Salvador',
 'Eventos, voz de jogador e rituais de guilda.',
 'Sera enche salas sem transformar gente em número. Presença, para ela, ainda vence algoritmo.',
 'SL', 'ether', 'Eventos e voz de jogador'),
(6, 'orin', 'Orin Tek', 'Iluminador de tiles', 'Artífice de Pixels', 30, 1600, 2400, 'Ateliê de Belém',
 'Pixel art, tiles e animação que respeita colisão.',
 'Orin acredita que se o pixel promete chão, o pé não pode afundar. O ateliê entrega tilesets pequenos e honestos.',
 'OT', 'primary', 'Pixel art, tiles e animação'),
(7, 'mira', 'Mira Sol', 'Vidente de retenção', 'Oráculo de Dados', 36, 2500, 3200, 'Torre de Campinas',
 'Telemetria, economia e os primeiros 40 segundos.',
 'Mira lê abandono sem culpar o jogador. Clareza, para a torre, é feature lendária.',
 'MS', 'ether', 'Telemetria, economia e retenção'),
(8, 'dagan', 'Dagan Rhee', 'Duelista de sistemas', 'Mestre de Combate', 45, 3800, 4500, 'Arena de Brasília',
 'Game design de luta, arenas e leitura de golpe.',
 'Dagan desenha combate que se aprende com o corpo. A arena chama quem trata hitbox como contrato.',
 'DR', 'gold', 'Combate, arenas e game design');

insert into posts (id, hero_id, body, relic, created_at, honrar, magia, epico, apoiar) values
(1, 1, 'Passei a manhã reduzindo um HUD de raid para 320px. O erro não era o layout. Era a vaidade de querer três colunas num pergaminho de bolso. Na taverna, a crônica precisa caber na mão.', null, now() - interval '5 hours', 18, 7, 4, 9),
(2, 2, 'A runa de bloom estourou o orçamento de GPU no ato do dragão. Troquei o brilho por uma borda de 1px e o frame subiu de 28 para 60. Às vezes a magia é o que você apaga.', $relic$float cost = bloom * 2.4;
if (budget < cost) bloom = 0.0;$relic$, now() - interval '8 hours', 11, 22, 6, 5),
(3, 3, 'Escrevi quatro finais para a quest do farol. O jogador só vê um. Os outros três ficam no grimório, esperando quem voltar com outra escolha. Narrativa também é persistência.', null, now() - interval '1 day', 9, 14, 8, 6),
(4, 4, 'Bug do século: o paladino curava o inimigo quando o FPS caía. Não era milagre. Era um inteiro estourando e virando sinal negativo. QA é exorcismo com log.', null, now() - interval '30 hours', 15, 4, 3, 12),
(5, 5, 'A guilda de Salvador encheu a taverna ontem. Oitenta heróis, zero drama, um contrato de comunidade fechado no meio da música. Presença ainda vence algoritmo.', null, now() - interval '2 days', 20, 2, 11, 16),
(6, 6, 'Fechei o tileset do pântano: 32px, quatro variações de água, uma ponte que não mente sobre colisão. Se o pixel promete chão, o pé não afunda.', null, now() - interval '3 days', 8, 6, 13, 7),
(7, 7, 'O oráculo de retenção mostrou uma coisa incômoda: quem abandona no tutorial não odeia a luta. Odeia não saber o que fazer nos primeiros 40 segundos. Clareza é feature lendária.', null, now() - interval '4 days', 6, 19, 5, 10);

insert into comments (id, post_id, hero_id, body, created_at) values
(1, 1, 2, 'Manda o frame. A forja testa em tela estreita toda sexta.', now() - interval '4 hours'),
(2, 1, 5, 'Isso merece crônica fixa. Metade da guilda desenha só no monitor largo.', now() - interval '3 hours'),
(3, 4, 1, 'Sinal negativo curando o chefe é quase poesia. Quase. O log salvou o ato.', now() - interval '20 hours'),
(4, 7, 3, 'Vou reescrever as primeiras falas do farol com isso em mente. Quarenta segundos, uma ordem clara.', now() - interval '3 days');

insert into quests (id, title, guild, area, level_min, modality, reward, location, summary, tags) values
(1, 'Tecelão de HUD para raid mobile', 'Estúdio Véu Negro', 'Gameplay', 20, 'Remoto', '1.400 moedas + sigilo de interface', 'Qualquer reino',
 'Redesenhar o HUD de raid para caber a partir de 320px sem esconder vida, habilidade e alvo.', 'HUD,Mobile,Sistemas'),
(2, 'Narradora de ramificações do farol', 'Casa do Véu', 'Narrativa', 18, 'Híbrido', '1.100 moedas + crédito no grimório', 'Recife',
 'Quatro finais já existem. Falta a voz do primeiro minuto, quando o jogador ainda não confia no farol.', 'Diálogo,Quest,Onboarding'),
(3, 'Artífice do pântano em 32px', 'Ateliê Lume', 'Arte', 15, 'Remoto', '900 moedas + tiles de autoria', 'Remoto',
 'Variações de água, ponte e margem. Colisão legível. Nada de pixel que promete chão e entrega poça.', 'Pixel,Tiles,Ambiente'),
(4, 'Engenheiro de áudio adaptativo', 'Coro de Sal', 'Áudio', 25, 'Presencial', '1.600 moedas + câmara na guilda', 'Salvador',
 'Camadas que reagem ao perigo sem gritar por cima do diálogo. O coro precisa de alguém que corte, não que empilhe.', 'Áudio,Mix,Foley'),
(5, 'Operador da temporada do solstício', 'Conselho Solar', 'Live-Ops', 28, 'Remoto', '1.800 moedas + anel de temporada', 'Remoto',
 'Calendário, recompensas e um evento que não pune quem entrou atrasado. Live-ops com piedade.', 'Evento,Economia,Calendário'),
(6, 'Arauto dos rituais de sexta', 'Taverna Dourada', 'Comunidade', 12, 'Híbrido', '700 moedas + mesa cativa', 'Salvador',
 'Cuidar dos encontros semanais, acolher novatos e transformar presença em contrato, não em barulho.', 'Eventos,Novatos,Voz'),
(7, 'Caçador de maldições de combate', 'Bastião Holt', 'QA', 22, 'Remoto', '1.300 moedas + grimório de regressão', 'Remoto',
 'Reproduzir bugs de sinal, hitbox e cura invertida. Escrever o exorcismo de um jeito que o time consiga repetir.', 'QA,Combate,Regressão'),
(8, 'Guardião da API de contratos', 'Torre de Campinas', 'Backend', 30, 'Remoto', '2.000 moedas + chave da torre', 'Campinas',
 'Rotas para publicar crônicas, reagir, comentar e selar candidaturas sem perder contador no caminho.', 'API,Dados,Contratos');

insert into applications (quest_id, note) values
(6, 'Quero cuidar dos rituais de sexta e da voz dos novatos.');

insert into skills (id, hero_id, name, branch, tier, endorsements, parent_id) values
(1, 1, 'React Arcano', 'Sistemas', 'Épico', 18, null),
(6, 1, 'Vue Fragmentado', 'Forma', 'Épico', 8, null),
(7, 1, 'SQL de Grimório', 'Ofício', 'Raro', 7, null);

insert into skills (id, hero_id, name, branch, tier, endorsements, parent_id) values
(2, 1, 'TypeScript Rúnico', 'Sistemas', 'Raro', 14, 1),
(4, 1, 'CSS Etéreo', 'Forma', 'Raro', 11, 1),
(8, 1, 'APIs de Contrato', 'Ofício', 'Épico', 12, 7);

insert into skills (id, hero_id, name, branch, tier, endorsements, parent_id) values
(3, 1, 'Componentes Vivos', 'Sistemas', 'Raro', 9, 2),
(5, 1, 'Motion Ritual', 'Forma', 'Comum', 6, 4);

insert into experiences (hero_id, role, guild, period, summary) values
(1, 'Tecelã de interface', 'Estúdio Véu Negro', '2024 — agora', 'HUDs de raid, sistemas de feedback e telas que sobrevivem a 320px.'),
(1, 'Aprendiz de HUD', 'Guilda Lumen', '2022 — 2024', 'Inventário, tooltips e a primeira barra de vida que não cobria o inimigo.'),
(1, 'Cartógrafa júnior', 'Porto Pixel', '2020 — 2022', 'Mapas de campanha e ícones que ainda fazem sentido no bolso.');

insert into projects (hero_id, name, blurb, stack, rarity) values
(1, 'Grimório 320', 'HUD de raid reescrito para caber na mão sem esconder o essencial.', 'React, CSS', 'Épico'),
(1, 'Ponte de Sigilos', 'Reações da taverna com contador persistido e toque de 44px.', 'TypeScript, API', 'Raro'),
(1, 'Farol Interior', 'Protótipo de diálogo do primeiro minuto, com a Nyx.', 'Vue, narrativa', 'Lendário');

insert into alliances (hero_id) values (4), (5);

insert into chronicles (id, kicker, title, body) values
(1, 'Conselho', 'Contratos de Live-Ops abrem antes do solstício',
 'O Conselho Solar publica a temporada com uma regra nova: quem chega atrasado não perde o arco inteiro. Guildas de operação têm até o fim da lua para se candidatar.'),
(2, 'Ofício', 'A paleta de raridade foi unificada',
 'Comum, raro, épico e lendário deixam de mudar de cor entre estúdios. O ouro fica para o que é conquista. O ciano, para o que é caminho.'),
(3, 'Arena', 'Brasília convoca mestres de combate',
 'Dagan Rhee abre três cadeiras na arena. O teste não é um formulário: é ler um golpe em silêncio e explicar por que a hitbox mente.'),
(4, 'Torre', 'O grimório de métricas saiu da Câmara',
 'A Torre de Campinas liberou o relato dos primeiros 40 segundos. O número que importa não é o abandono. É o instante em que o jogador deixa de saber o que fazer.');

insert into whispers (id, hero_id, body, created_at) values
(1, 2, 'Vi teu HUD na taverna. A forja tem um contrato curto, se você ainda couber tela estreita.', now() - interval '2 hours'),
(2, 3, 'Preciso de uma interface para a escolha moral do ato III. Pode ser feia, não pode ser ambígua.', now() - interval '6 hours'),
(3, 5, 'A festa da guilda é sexta. Leva teu sigilo. Tem novato achando que nível alto dispensa educação.', now() - interval '1 day');

select setval('heroes_id_seq', (select max(id) from heroes));
select setval('posts_id_seq', (select max(id) from posts));
select setval('comments_id_seq', (select max(id) from comments));
select setval('quests_id_seq', (select max(id) from quests));
select setval('skills_id_seq', (select max(id) from skills));
select setval('chronicles_id_seq', (select max(id) from chronicles));
select setval('whispers_id_seq', (select max(id) from whispers));
