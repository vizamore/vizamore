# GitHub and the team review site

This guide covers four jobs:

1. Put the code in a repository owned by the **Vizamore** GitHub account (the one on the Vizamore Gmail address).
2. Commit and push from your **shinelabsinnovations** GitHub profile.
3. Publish a **static review site** on GitHub Pages for the team.
4. Run the **staff portal** locally.

The review site is the public website only, with a pretend backend that runs in each reviewer's browser. Nothing is sent anywhere.

---

## 1. Create the repository (Vizamore account)

Sign in to GitHub as the Vizamore account.

1. **New repository** → name it `vizamore` → choose **Private** or **Public** (see the note on Pages below) → leave "Add a README" **unticked** (this folder already has one) → **Create repository**.
2. **Settings → Collaborators → Add people** → `shinelabsinnovations` → role **Write** (or **Admin** if that profile should manage settings too).
3. Sign in as shinelabsinnovations and accept the invitation (it is also emailed to that profile).

> **GitHub Pages and private repositories.** On a free Vizamore account, Pages only works on **public** repositories. To keep the code private, either upgrade the Vizamore account to **GitHub Pro**, or put the code in a private repository and publish the review site from a second, public repository (step 3, option B). The site itself is public either way: anyone with the link can open it.

## 2. Commit as shinelabsinnovations

Your commits should show **shinelabsinnovations** as the author, even though the repository belongs to Vizamore. Two things decide that:

- **Author name and email** on each commit. These come from your local git settings.
- **The account that pushes.** That is whichever GitHub login your git uses.

### 2a. Set the author for this folder only

Use the email of the shinelabsinnovations profile. Its private `noreply` address works best: GitHub → *Settings → Emails* shows it, as `ID+shinelabsinnovations@users.noreply.github.com`.

```powershell
git config user.name "Shine Labs Innovations"
```

```powershell
git config user.email "ID+shinelabsinnovations@users.noreply.github.com"
```

These settings live in this folder's `.git/config` only. Your other projects keep their own.

### 2b. Push as shinelabsinnovations (SSH, recommended on Windows)

Windows' Git Credential Manager often remembers a different GitHub login. An SSH key tied to the shinelabsinnovations profile avoids that confusion.

```powershell
ssh-keygen -t ed25519 -C "shinelabsinnovations" -f "$env:USERPROFILE\.ssh\id_ed25519_shinelabs"
```

Add the **public** key (`id_ed25519_shinelabs.pub`) to the shinelabsinnovations profile: *Settings → SSH and GPG keys → New SSH key*.

Then add this block to `%USERPROFILE%\.ssh\config` (create the file if it doesn't exist):

```
Host github-shinelabs
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_shinelabs
  IdentitiesOnly yes
```

Check it. GitHub should greet shinelabsinnovations:

```powershell
ssh -T git@github-shinelabs
```

*(Alternative: `gh auth login` with the GitHub CLI, signed in as shinelabsinnovations.)*

### 2c. First commit and push

```powershell
git branch -M main
```

```powershell
git remote add origin git@github-shinelabs:<VIZAMORE-ACCOUNT>/vizamore.git
```

Before the first commit, look at what will be included:

```powershell
git add -A; git status
```

Make sure `.env` and `.claude/settings.local.json` are **not** listed. Both are git-ignored; `.env` holds the database URL, SMTP password and push keys. Then:

```powershell
git commit -m "Vizamore website, staff portal and webmail kit"
```

```powershell
git push -u origin main
```

On GitHub the commit shows shinelabsinnovations as author, in the Vizamore repository.

## 3. Publish the review site on GitHub Pages

**Option A: same repository** (public repository, or Vizamore on GitHub Pro)

1. In the repository, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main`, or run **Actions → Review site → Run workflow**.
3. After about 3 minutes the site is at `https://<VIZAMORE-ACCOUNT>.github.io/vizamore/`. The workflow page shows the link.

The workflow is `.github/workflows/review-site.yml`. It installs dependencies and runs `npm run build:demo` with the right sub-path, then publishes `apps/web/out`. No database, mail server or secrets are involved.

**Option B: code private, site in a separate public repository**

1. Create a public repository, for example `vizamore-review`, under the Vizamore account. Then set **Settings → Pages → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
2. Build locally with that repository's name as the sub-path. In PowerShell:

   ```powershell
   $env:BASE_PATH="/vizamore-review"; npm run build:demo; Remove-Item Env:BASE_PATH
   ```

3. Copy everything inside `apps/web/out` (including the hidden `.nojekyll` file) into the `vizamore-review` repository, then commit and push. The site appears at `https://<VIZAMORE-ACCOUNT>.github.io/vizamore-review/`.

**Custom domain** (for example `review.vizamore.com`): set it under *Settings → Pages* and build with no sub-path (`npm run build:demo` on its own).

### What reviewers can do on the review site

| Works (in their own browser) | Not in the review build |
|---|---|
| Every public page, at desktop and phone sizes, in English (`/en/`) and Arabic (`/ar/`), light or dark | Real emails and calls: nothing leaves the browser |
| Enquiry forms, with validation | The staff portal (run it locally, section 4) |
| The thank-you dialog, then sign-up with code **123456** | Real file sharing: attached files are listed by name only |
| Their account, with enquiries, messages and a simulated consultant reply | Push notifications (the prompt shows; nothing is sent) |
| Tracking by reference and phone number | Tours or careers added after the last snapshot |
| Careers application form (accepts, sends nothing) | |

A small dark tag in the corner (bottom right on desktop, under the header on phones) reminds reviewers that nothing is sent and gives the sign-in code. It fades out as soon as the page scrolls and comes back at the top.

Everything a reviewer does is kept in their browser (localStorage). To start fresh, clear site data for the review site.

**Updating the tours and careers shown.** The review build reads a snapshot of the seeded database (`apps/web/src/demo/snapshot.json`). After changing tours or postings locally, refresh it:

```powershell
npm run demo:snapshot
```

Then commit the snapshot and push.

**Preview the review build locally before pushing:**

```powershell
npm run build:demo; py -3 -m http.server 4000 -d apps/web/out
```

Then open http://localhost:4000 (it forwards to `/en/`; the Arabic site is at `/ar/`).

## 4. Test the staff portal locally

1. Start the database and keep it running:

   ```powershell
   npm run db:start
   ```

2. In a second terminal, apply migrations and load the demo data. This creates 11 staff accounts plus demo leads, contact details, tracking links, conversations with sample files, a customer profile thread and job applications (safe to run again: it only fills what is missing):

   ```powershell
   npm run db:migrate; $env:SEED_DEMO="1"; npm run db:seed; Remove-Item Env:SEED_DEMO
   ```

3. Run the portal:

   ```powershell
   npm run dev:team
   ```

4. Open http://localhost:3001 and sign in.

**Demo staff accounts** (local only; they are created only when `SEED_DEMO=1`). Every account uses the same password, which is `DEMO_PASSWORD` near the top of `packages/db/prisma/seed.ts`.

| Email | Role | What it shows |
|---|---|---|
| superadmin@vizamore.com | Superadmin | Everything, including roles and settings |
| admin@vizamore.com | Admin | Everything except the roles matrix |
| saleshead@vizamore.com | Sales head | All leads, assigning, CSV export |
| lead.visa@vizamore.com | Team lead | Visa desk leads only |
| aisha@vizamore.com | Sales | Only leads assigned to Aisha |
| ops@vizamore.com | Operations | Processing work |
| hr@vizamore.com | HR | People and careers, no leads |
| marketing@vizamore.com | Marketing | Tour packages |

To see a whole lead end to end:

1. Run the website too: `npm run dev:web`, at http://localhost:3000.
2. Send an enquiry on the website.
3. As a sales account in the portal, open the lead. Fill in the customer's email under **Contact details**, then use **Copy link** or **Email it** for the tracking link.
4. Write a message or attach a file. Each email appears as a file in `.dev-mail/`, and http://localhost:3000/dev/mailbox lists them.

Never use these accounts or that password on the live server. In production, create the first superadmin with `npm run admin:create` (see `deploy/GO-LIVE.md`).
