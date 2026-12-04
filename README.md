# 🏙️ TerraCity 004

Jogo em pixel art para estudar para a certificação **HashiCorp Terraform Associate (004)**.
Você constrói uma cidade isométrica rodando `terraform init`, `plan` e `apply` num terminal simulado. Cada recurso vira um prédio, e um Engenheiro explica cada conceito.

![TerraCity](docs/screenshot.png)

## O que tem

- **8 distritos**, um para cada domínio oficial da prova 004, com lição de cada objetivo e link para a documentação da HashiCorp.
- **Recurso → prédio:** `aws_instance` (t3.micro = casa, m5.large = torre, c5.4xlarge = arranha-céu), `aws_s3_bucket` = silo, `aws_db_instance` = cúpula, `aws_lb` = praça. Provider = usina, state = cartório.
- **Obras práticas:** completar HCL, ordenar comandos, prever o resultado do `plan` e corrigir erros reais.
- **Questões no estilo da prova** (em inglês, com explicação em português), revisão espaçada (1, 3, 7, 16 e 35 dias) e **simulado** com cronômetro.
- **Conquistas** e **gráfico de evolução**.
- **Login opcional** (Supabase): progresso, conquistas e histórico salvos na nuvem. Sem configuração, o jogo roda offline e salva no navegador.

## Estrutura

```
index.html                  motor do jogo (cidade, terminal, quiz, simulado)
js/content.js               lições e questões por objetivo oficial
js/labs.js                  falas do Engenheiro e obras práticas
js/achievements.js          conquistas
js/cloud.js                 login, sincronização e log de eventos (Supabase)
js/config.example.js        modelo de configuração (o js/config.js real é ignorado pelo Git)
supabase/migrations/        schema do banco com Row Level Security
.github/workflows/          deploy no GitHub Pages e varredura de segredos (gitleaks)
```

## Rodar localmente

Abra o `index.html` no navegador, ou sirva a pasta:

```bash
python3 -m http.server 8080
# http://localhost:8080
```

Sem `js/config.js`, o jogo funciona em **modo offline**.

## Ativar login e banco (Supabase)

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode `supabase/migrations/0001_init.sql`. Ele cria:
   - `profiles`, `progress` (snapshot do jogo), `events` (log de evolução, só inclusão) e `achievements`;
   - políticas RLS: cada usuário só lê e grava os próprios dados;
   - a view `daily_stats`, com a evolução por dia.
3. Em **Authentication → Providers**, deixe o **Email** ativo. Em **URL Configuration**, coloque a URL do site como *Site URL*, para o link de confirmação funcionar.
4. Em **Project Settings → API**, copie a **Project URL** e a chave **anon / publishable**.
5. **Local:** `cp js/config.example.js js/config.js` e preencha. Esse arquivo está no `.gitignore`.
6. **GitHub Pages:** em *Settings → Secrets and variables → Actions*, crie os secrets `SUPABASE_URL` e `SUPABASE_ANON_KEY`. Em *Settings → Pages*, escolha **GitHub Actions** como fonte. O workflow gera o `js/config.js` no deploy.

### Segurança

- **Nunca** use a chave `service_role` / secret no front-end nem no repositório. Só a chave pública (anon / publishable).
- A chave pública é visível no navegador por design. Quem protege os dados é o **Row Level Security** da migration.
- Senhas ficam no **Supabase Auth** (com hash). O jogo não guarda nem registra senha.
- O workflow `secret-scan.yml` roda o **gitleaks** em todo push e pull request.

## Conteúdo da prova

Baseado nos [objetivos oficiais da Terraform Associate 004](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004) (Terraform 1.12). As questões são originais, não são dumps.
