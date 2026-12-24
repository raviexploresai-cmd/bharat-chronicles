# Deployment guide

This guide puts Bharat Chronicles on the internet for nothing. You need a web browser, an email address and about half an hour. No payment card is needed at any step. If a page asks for one, you are in the wrong place: go back.

> **Already done.** The site was published on 24 December 2026 at <https://bharat-chronicles.bharat-equity-intelligence.workers.dev>, as a Cloudflare **Worker** with static files. You need this guide only to update it (step 8), to move it, or to start again.

Two free services do the work.

- **GitHub** keeps the files and every earlier version of them.
- **Cloudflare** builds the site from those files and shows it to the world.

The menus were checked against Cloudflare's and GitHub's own help pages in December 2026. Both companies move buttons now and then. If a name differs a little, choose the nearest one.

## Before you start: is the project already on GitHub?

Open <https://github.com> and look for a repository named `bharat-chronicles` in your account. If it is there and full of folders such as `content`, `data` and `src`, skip to step 3.

## 1. Create a free GitHub repository

1. Go to <https://github.com/signup> and make an account, or sign in at <https://github.com/login>.
2. Open <https://github.com/new>.
3. Under **Repository name**, type `bharat-chronicles`.
4. Choose **Private** or **Public**. Both are free, and both work with Cloudflare.
5. Do not tick any box that adds a README, a `.gitignore` or a licence. The repository must start empty.
6. Press **Create repository**.

## 2. Put the project into the repository

The project has more than 2,500 files, and GitHub's web page takes only 100 at a time. Use GitHub Desktop, a free program for Windows and Mac.

1. Install it from <https://desktop.github.com> and sign in with your GitHub account.
2. You received the project as one file, `bharat-chronicles.bundle`. It holds all the files and their history. Open a terminal in the folder where you saved it (on Windows, install [Git](https://git-scm.com/downloads) first and use "Git Bash"), and type:

   ```bash
   git clone bharat-chronicles.bundle bharat-chronicles
   cd bharat-chronicles
   git remote remove origin
   ```

3. In GitHub Desktop choose **File → Add local repository**, pick the new `bharat-chronicles` folder, and press **Add repository**.
4. Press **Publish repository**. Keep the name `bharat-chronicles`.
   If you already made the empty repository in step 1, publishing will say that the name is taken. In that case type this in the terminal instead, with your own GitHub name in place of `YOUR-NAME`:

   ```bash
   git remote add origin https://github.com/YOUR-NAME/bharat-chronicles.git
   git push -u origin main
   ```

5. Wait. There are about 130 MB of pictures. Then open your repository on github.com and check that the folders are there.

## 3. Connect the repository to Cloudflare Pages

1. Make a free account at <https://dash.cloudflare.com/sign-up>, or sign in. Confirm your email address when the message comes.
2. In the menu on the left choose **Workers & Pages**.
3. Press **Create application** if you see it.
4. At the bottom of the page, follow the link to continue to **Pages** (it says **Get started** or **Continue to Pages**). This matters: the top of that page makes a "Worker", which is a different product.
5. Choose **Import an existing Git repository**, then **Connect to GitHub**.
6. GitHub asks which repositories Cloudflare may read. Choose **Only select repositories**, pick `bharat-chronicles`, and press **Install & Authorize**.
7. Back at Cloudflare, select `bharat-chronicles` and press **Begin setup**.

## 4. Configure the build

Fill in the form like this. Leave everything else as it is.

| Field | Value |
| --- | --- |
| Project name | `bharat-chronicles` |
| Production branch | `main` |
| Framework preset | `Astro` (or `None`) |
| Build command | `npm run build` |

The **project name** becomes the address: `https://bharat-chronicles.pages.dev`. If someone else already has that name, choose another, and see "If your address is different" below.

There is nothing to add under **Environment variables**. The project needs no keys and no passwords. The version of Node.js is read from the file `.nvmrc`.

## 5. Configure the output folder

| Field | Value |
| --- | --- |
| Build output directory | `dist` |
| Root directory | leave empty |

If you chose the Astro preset, `dist` is already filled in.

## 6. Deploy

Press **Save and Deploy**. Cloudflare copies the project, installs the libraries, checks every article, builds about 600 pages and publishes them. Allow a few minutes. You can watch the log. Near the end it should say something like:

```
search index: 599 pages
site: 3,112 files, 149.0 MB
```

When it says **Success**, press **Continue to project**, then the link that ends in `.pages.dev`.

### If the build fails

Open the failed build and read the last lines of its log.

| The log says | What to do |
| --- | --- |
| `Missing entry-point` | Cloudflare made a **Worker** instead of a Pages project, and the file `wrangler.jsonc` is missing. It is in the repository since 24 December 2026, so start the build again. |
| `Output directory "dist" not found` | The build command is empty. Set it to `npm run build` under **Settings → Build**. |
| `The name in your Wrangler configuration file must match the name of your Worker` | Write the name of your Worker after `"name":` in `wrangler.jsonc`. |
| A list of `problem(s)` with file names | An article has a mistake. The line names it. |

### A Worker instead of Pages

Cloudflare now leads new visitors to **Workers**. That works for this site too, and it is just as free: requests for ordinary files are free and unlimited, and `wrangler.jsonc` holds the settings. Use the build command `npm run build` and the deploy command `npx wrangler deploy`. The address then ends in `.workers.dev`, and it has to be entered in `site.config.mjs` as described below.

## 7. Check the live site

Go through this list once, on a computer and on a phone.

- [ ] The front page opens, with pictures.
- [ ] **Atlas**: move the slider. The map changes.
- [ ] **Search** (the magnifying glass): type `Ashoka`. Results appear with small pictures.
- [ ] Open an article and tap a picture. It opens large, with its credit.
- [ ] Switch between the light and dark page with the moon.
- [ ] Type a wrong address, such as `/nothing-here/`. You should see the site's own "not found" page.
- [ ] Open `/sitemap-index.xml`. It should show addresses that begin with your own address.

### If your address is different

The project expects `https://bharat-chronicles.bharat-equity-intelligence.workers.dev`. If Cloudflare gave you another address, or if you later add a domain of your own, tell the project, or search engines will be sent to the wrong place:

1. Open `site.config.mjs` in your repository on github.com and press the pencil.
2. Change the line that begins with `url:` to your address, without a slash at the end.
3. Press **Commit changes**. Cloudflare rebuilds the site by itself.

## 8. Update the site later

Every change you commit to the `main` branch is published by Cloudflare in a few minutes. Nothing else needs doing. For half a minute around the moment of publishing, a visitor may meet a mixture of the old and the new files. Loading the page again puts that right.

**A small change, in the browser.** Open the file on github.com, press the pencil, edit, press **Commit changes**. Articles are in `content/en/`. [CONTENT_SCHEMA.md](CONTENT_SCHEMA.md) explains their form.

**A larger change, on your computer.** Edit the files in the folder that GitHub Desktop manages. Write a line about the change, press **Commit to main**, then **Push origin**.

**If a change has a mistake in it**, the build stops and the old site stays online. In Cloudflare, open the project, choose the failed deployment and read the end of its log. It names the file and the problem.

**To go back to an earlier version**, open the project in Cloudflare, go to **Deployments**, find the last good one, and choose **Rollback to this deployment** from its menu.

## The free limits

These were read in Cloudflare's documentation in December 2026.

| Limit of the free plan | This site |
| --- | --- |
| 500 builds a month | one for each change you publish |
| 20,000 files | about 3,100 |
| 25 MiB for one file | the largest is 1.2 MB |
| 20 minutes for a build | well under one minute of work on a 4-core machine, plus the installation of the libraries |
| Visits and traffic to static files | not limited |

The build checks the two file limits and stops with a clear message if the site ever outgrows them.

## Another way, without connecting GitHub

If you have Node.js on your computer you can also send the finished site directly:

```bash
npm ci
npm run build
npx wrangler pages deploy dist
```

The tool opens a browser window to sign in to Cloudflare. Dragging the `dist` folder into the dashboard does not work for this site, because that route accepts only 1,000 files. A project made this way cannot be connected to GitHub afterwards, so prefer the steps above.
