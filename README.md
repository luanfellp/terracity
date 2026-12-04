# 🏙️ TerraCity 004

A pixel-art game for studying the **HashiCorp Terraform Associate (004)** certification.
You build an isometric city by running `terraform init`, `plan` and `apply` in a simulated terminal. Every resource becomes a building, and an Engineer character explains each concept.

> The game itself (UI and Engineer dialogue) is in Brazilian Portuguese. Exam-style questions are in English, like the real exam.

![TerraCity](docs/screenshot.png)

**Play online:** https://terracity.luanmoura.com/

## Features

- **🎓 Engineer's School (optional):** 8 short chapters with mini-games for Terraform beginners: what it is, why IaC, declarative vs imperative and idempotency, Write → Plan → Apply, HCL anatomy, state and drift, Terraform vs other tools, essential commands and a final challenge. Earns XP and achievements without changing district levels.
- **Guided tutorial:** the Engineer walks you through `init` → first practical lab → `plan` → `apply` → first quiz, step by step (can be skipped).
- **8 districts**, one for each official domain of the 004 exam, with a lesson for every objective and a link to the HashiCorp docs.
- **Resource → building:** `aws_instance` (t3.micro = house, m5.large = tower, c5.4xlarge = skyscraper), `aws_s3_bucket` = silo, `aws_db_instance` = dome, `aws_lb` = plaza. Provider = power plant, state = registry office.
- **Practical labs:** complete HCL, order commands, predict the `plan` output and fix real errors.
- **Exam-style questions** with explanations, spaced repetition (1, 3, 7, 16 and 35 days) and a timed **mock exam**.
- **Achievements** and an **evolution chart**.
- **Optional login** (Supabase): progress, achievements and history saved in the cloud. Without configuration the game runs offline and saves to the browser.

## Project structure

```
index.html                  game engine (city, terminal, quiz, mock exam, tutorial)
js/content.js               lessons and questions per official objective
js/labs.js                  Engineer dialogue and practical labs
js/basics.js                Engineer's School: fundamentals chapters, mini-games and questions
js/achievements.js          achievements
js/cloud.js                 login, sync and event log (Supabase)
js/config.example.js        config template (the real js/config.js is git-ignored)
supabase/migrations/        database schema with Row Level Security
.github/workflows/          GitHub Pages deploy and secret scanning (gitleaks)
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
# http://localhost:8080
```

Without `js/config.js` the game works in **offline mode**.

## Enable login and database (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run `supabase/migrations/0001_init.sql`. It creates:
   - `profiles`, `progress` (game snapshot), `events` (append-only evolution log) and `achievements`;
   - RLS policies: each user can only read and write their own data;
   - the `daily_stats` view with per-day evolution.
3. In **Authentication → Providers**, keep **Email** enabled. In **URL Configuration**, set your site URL as the *Site URL* so confirmation links work.
4. In **Project Settings → API Keys**, copy the **Project URL** and the **anon / publishable** key.
5. **Local:** `cp js/config.example.js js/config.js` and fill it in. That file is in `.gitignore`.
6. **GitHub Pages:** in *Settings → Secrets and variables → Actions*, create the repository secrets `SUPABASE_URL` and `SUPABASE_ANON_KEY`. In *Settings → Pages*, choose **GitHub Actions** as the source. The workflow generates `js/config.js` at deploy time.

### Security

- **Never** use the `service_role` / secret key in the front end or in the repository. Only the public key (anon / publishable).
- The public key is visible in the browser by design. Your data is protected by the **Row Level Security** policies in the migration.
- Passwords live in **Supabase Auth** (hashed). The game never stores or logs passwords.
- The `secret-scan.yml` workflow runs **gitleaks** on every push and pull request.

## Exam content

Based on the [official Terraform Associate 004 objectives](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004) (Terraform 1.12). Questions are original, not exam dumps.

## License

[MIT](LICENSE)
