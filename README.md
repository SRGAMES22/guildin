# GuildIn

Rede profissional no tom de uma taverna dark fantasy: heróis publicam crônicas, fecham contratos e endossam habilidades. Feita para caber num celular de 320px e abrir em três colunas no desktop.

## Paleta

| Papel | Cor |
| --- | --- |
| Fundo | `#0A0A0F` |
| Cards | `#12121A` |
| Bordas | `#2A1E3D` |
| Primária | `#8B5CF6` |
| Éter (XP, links) | `#22D3EE` |
| Ouro (raridade, ação) | `#FACC15` |

## O que dá para fazer

- **Taverna:** publicar crônica, buscar, reagir (Honrar, Magia, Épico, Apoiar) e comentar. Tudo persiste.
- **Quests:** painel reativo em Vue. Filtros de área, modalidade e nível batem na API. Candidatura fica selada.
- **Perfil:** lore editável, projetos, experiência e árvore de habilidades em Vue com endosso +1.
- **Guilda e Oráculo:** alianças e crônicas do reino. Sussurros no ícone de mensagens.

No celular a barra inferior leva a Taverna, Guilda, Quests, Oráculo e Perfil. Reações são botões de toque, não menus de hover.

## API

| Método | Rota | Uso |
| --- | --- | --- |
| GET | `/api/posts?q=` | Listar e filtrar crônicas |
| POST | `/api/posts` | Criar crônica |
| POST | `/api/posts/:id/reactions` | Alternar reação |
| POST | `/api/posts/:id/comments` | Comentar |
| GET | `/api/quests?area&modality&level` | Filtrar contratos |
| POST | `/api/quests/:id/apply` | Candidatar-se |
| GET / PATCH | `/api/profile` | Ler e atualizar o herói |
| POST | `/api/skills/:id/endorse` | Endosso +1 |
| GET | `/api/guild` | Lista da guilda |
| POST | `/api/alliances` | Selar ou desfazer aliança |

Os dados fictícios nascem em `migrations/0002_guildin.sql`. No preview o banco é Postgres embutido (sem serviço externo). Publicado, usa o Postgres provisionado do app.

A interface é React com rotas por arquivo. O quadro de quests e a árvore de habilidades são aplicativos Vue 3 montados nessas seções.
