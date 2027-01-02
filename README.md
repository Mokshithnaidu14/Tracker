# Sweety — Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application built with **React**, **Express**, **PostgreSQL**, and **JWT** authentication. Users can log up to four daily readings by time slot, view colour-coded glucose ranges (Low, Medium, High), browse paginated history, and review daily, month-to-date, and previous-month reports in light or dark mode.

---

## Contents

- [How to run](#how-to-run)
  - [Method 1: GitHub Pages (live, no install)](#method-1-github-pages-live-no-install)
  - [Method 2: Docker](#method-2-docker)
  - [Method 3: Normal local setup](#method-3-normal-local-setup)
- [Features](#features)
- [Architecture](#architecture)
- [Screenshots & Demo Recording](#screenshots--demo-recording)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Notes](#notes)

---

## How to run

| Method | Best for | Approximate time |
| --- | --- | --- |
| [1. GitHub Pages](#method-1-github-pages-live-no-install) | Trying the app right now, with nothing to install | 1–2 minutes |
| [2. Docker](#method-2-docker) | Running a private copy on your computer with the least setup | 10–20 minutes the first time |
| [3. Normal local setup](#method-3-normal-local-setup) | Learning or changing the code | 20–40 minutes the first time |

These times are estimates and depend on your internet connection.

**Live app:** [Open Sweety on GitHub Pages](https://mokshithnaidu14.github.io/Tracker/)

**Demo account:** email `demo@sweety.app`, password `Demo@123`. The live demo has 127 sample readings across Dec 2026 – Jan 2027.

### Method 1: GitHub Pages (live, no install)

**What it is:** Sweety is already set up on the internet. **GitHub Pages** hosts the pages you see in your browser (the **frontend**). **Render** runs the **server**, which handles sign-ins and saves your data. A **database** is where the app stores users and glucose readings; the live site uses an online **Neon PostgreSQL** database.

**Pick this if:** you just want to try Sweety. **Time:** about 1–2 minutes.

1. **Open the website.** Click https://mokshithnaidu14.github.io/Tracker/ or paste that address into your browser.
   - **When it works:** you see the Sweety welcome page.
2. **Go to sign in.** Click **Get Started**, or open https://mokshithnaidu14.github.io/Tracker/#/login directly.
   - **When it works:** you see the **Sign In** form.
3. **Sign in with the demo account.** This ready-made account lets you explore without creating your own.
   - Email: `demo@sweety.app`
   - Password: `Demo@123`
   - Click **Sign In**. You can also create a new account for yourself.
   - **When it works:** the Readings page opens with saved glucose readings.
4. **Explore the app.** Use **Readings** to add, edit, or delete glucose values. Use **Reports** to see summaries and a chart.
   - **When it works:** the Reports page shows highest, lowest, and average values for the selected date.

> **Cold-start note:** The free server on Render goes to sleep after 15 minutes without visitors. Waking it up is called a **cold start**. The first request can take **about 50 seconds**. Later requests are faster.

<details>
<summary><strong>If something goes wrong</strong></summary>

- **The sign-in seems stuck or fails the first time (cold start):** Wait about a minute without closing the page, then click **Sign In** again. You can also open https://sweety-api-qg7e.onrender.com/api/health. If it shows `{"status":"ok"}`, the server is awake.
- **"Invalid email or password":** Copy and paste the demo email and password again. Make sure there are no extra spaces.
- **The page doesn't load:** Check your internet connection, then refresh the page.

</details>

#### Updating the live website (optional, for the project owner)

**Deploying** means publishing a new version of the app to the internet. You only need this part if you own the project or have permission to change it. If you are new to terminals, read the **Before you run commands** section in Method 2 first.

1. **Get the project and its building blocks.** Install [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/) if you haven't already. The first two commands download the project and open its folder. `npm install` downloads the ready-made code packages the app needs.

   ```bat
   git clone https://github.com/Mokshithnaidu14/Tracker.git
   cd Tracker
   npm install
   ```

   If you already downloaded the project, open its folder and run `git pull origin main` to get the latest version, then `npm install`.
   - **When it works:** the commands finish, and you can type another command.

2. **Tell the website where its server is, then build it.** An **environment variable** is a setting the app reads when it starts or is built. `REACT_APP_API_URL` stores the server's web address. Building prepares the website files for publishing. Run these in the main project folder:

   ```bat
   set "REACT_APP_API_URL=https://sweety-api-qg7e.onrender.com"
   npm run build
   ```

   **PowerShell** (another type of Windows terminal):

   ```powershell
   $env:REACT_APP_API_URL = "https://sweety-api-qg7e.onrender.com"
   npm run build
   ```

   **macOS/Linux (bash):**

   ```bash
   REACT_APP_API_URL=https://sweety-api-qg7e.onrender.com npm run build
   ```

   - **When it works:** you see `Compiled successfully.` and a new `build` folder is created.

3. **Publish the website.** This uploads the contents of `build` to the `gh-pages` branch. A **branch** is a separate line of versions in a Git project.

   ```bat
   npm run deploy
   ```

   This runs `gh-pages -d build`. You can also use `npx gh-pages -d build`. It publishes the existing build, so always rebuild first. If asked to sign in, use your GitHub account.
   - **When it works:** you see `Published`. After a minute or two, refresh https://mokshithnaidu14.github.io/Tracker/ to see the new version.

4. **Remove the live server setting before working locally.** Otherwise, your local copy may still send data to the live server. Closing the terminal also clears this setting.

   ```bat
   set "REACT_APP_API_URL="
   ```

   PowerShell: `Remove-Item Env:REACT_APP_API_URL`. Bash: `unset REACT_APP_API_URL` (not needed if you used the single-line bash command above).
   - **When it works:** in Command Prompt, `set REACT_APP_API_URL` reports that the environment variable is not defined.

5. **Update the server by sending your changes to GitHub.** When you push committed changes to the `main` branch with `git push origin main`, Render automatically rebuilds and restarts the `sweety-api` server. Pushing to `main` does **not** update GitHub Pages; repeat steps 2 and 3 for changes to the website itself.
   - **When it works:** the deployment shows as **Live** in the Render dashboard, and https://sweety-api-qg7e.onrender.com/api/health shows `{"status":"ok"}`.

<details>
<summary><strong>Server setup details (only needed to create your own hosted copy)</strong></summary>

- **Database:** Create a Neon PostgreSQL database and apply `server/schema.sql`. Optionally, run `npm run seed:demo` inside `server` with `DATABASE_URL` pointing to that database.
- **Render web service:** Root Directory `server`; Build Command `npm install`; Start Command `npm start`; Health Check Path `/api/health`.
- **Render environment variables** (keep secrets here, not in GitHub):
  - `DATABASE_URL`: pooled PostgreSQL connection string.
  - `JWT_SECRET`: a long random secret used to protect sign-ins.
  - `CORS_ORIGIN`: `https://mokshithnaidu14.github.io,http://localhost:3000`. This lists the websites allowed to use the server.
  - `NODE_ENV`: `production`.
- **GitHub Pages settings:** **Settings → Pages → Deploy from a branch → `gh-pages` → `/(root)`**.

</details>

<details>
<summary><strong>If something goes wrong while updating the live website</strong></summary>

- **The live website still shows the old version:** Wait two minutes and refresh with **Ctrl+F5** (Mac: **Cmd+Shift+R**). Make sure you rebuilt before deploying.
- **The site opens but cannot sign in:** Check that you built with the correct `REACT_APP_API_URL`, and check whether the server is waking up from a cold start.
- **Deployment is rejected:** Check that you are signed in to a GitHub account that can push to this repository. `npx gh-pages -d build` is an alternative if the installed `gh-pages` package is missing.

</details>

### Method 2: Docker

**What it is:** **Docker** runs the app inside **containers**. A container is like a ready-packed box that contains everything a program needs. Sweety uses two containers: one for the app and one for its database.

**Pick this if:** you want to run Sweety on your own computer without installing the database and programming tools separately. **Time:** about 10–20 minutes the first time, mostly for downloads.

#### Before you run commands

A **terminal** is a window where you type instructions to your computer instead of clicking buttons. On Windows, press the **Windows** key, type **cmd**, and open **Command Prompt**. The commands below are for Command Prompt.

- On a Mac, open **Terminal** from Spotlight (**Cmd+Space**). Linux terminals are usually found by searching for "Terminal". Both commonly use **bash**.
- Copy a command, paste it into the terminal, and press **Enter**. If a box contains several commands, you can run them one line at a time.
- After installing a new program, close the terminal and open a new one so it recognises that program.
- To stop a command that keeps running, click the terminal and press **Ctrl+C**.

#### Start Sweety with Docker

1. **Install and open the required programs.**
   - [Download Git](https://git-scm.com/downloads): Git downloads the project's code and tracks changes to it.
   - [Download Docker Desktop](https://www.docker.com/products/docker-desktop/): Docker Desktop runs the containers. Open it after installing and leave it running. On Windows, use **Linux containers**, which is the usual default. Linux users can install [Docker Engine](https://docs.docker.com/engine/install/) with Docker Compose instead.

   Open a new terminal and check both programs:

   ```bat
   git --version
   docker --version
   docker compose version
   ```

   - **When it works:** each command prints a version number.

2. **Download a copy of the project.** The code is stored in a GitHub **repository**, which is an online folder for a project. To **clone** a repository means to download your own copy of it.

   ```bat
   git clone https://github.com/Mokshithnaidu14/Tracker.git
   cd Tracker
   ```

   `cd Tracker` moves the terminal into the downloaded folder. Run the remaining Docker commands in this folder. If you already cloned the project, just move into its existing folder.
   - **When it works:** the terminal prompt ends with `\Tracker>` in Command Prompt, and `dir` (or `ls` on Mac/Linux) lists `docker-compose.yml`.

3. **Check that port 5000 is free.** A **port** is a numbered doorway that lets programs receive connections on your computer. Only one program can use a port at a time. Sweety uses **5000** for the app and **5433** for the database.

   ```bat
   netstat -ano | findstr :5000
   ```

   On macOS/Linux: `lsof -i :5000`. If a local copy of Sweety is running in another terminal, stop it there with **Ctrl+C**.
   - **When it works:** no program is listed as `LISTENING` on local port 5000. If nothing is shown, that is fine. The search can also match other ports containing "5000", such as 50001; check the address after the colon.

4. **Optional: choose your own settings.** A beginner's first run can skip this step, because Docker has default settings for local use. A `.env` file stores settings for the app. Create one only if you want to change those defaults:

   ```bat
   copy .env.example .env
   notepad .env
   ```

   PowerShell: `Copy-Item .env.example .env`. Bash: `cp .env.example .env` (then edit it with any text editor).

   Change `JWT_SECRET` to a long, random mix of letters and numbers. This secret protects your sign-in sessions. Save the file and close Notepad.
   - Keep `PORT=5000`, because the website expects the server on that port.
   - If you change `POSTGRES_PASSWORD`, do it before the first start. The database only sets its password when it is first created.
   - `DEMO_PASSWORD` changes the password of your local demo account.
   - Never upload `.env` to GitHub.
   - **When it works:** Docker uses your new settings the next time it starts.

5. **Build and start the containers.** Docker downloads what it needs, prepares the app, and starts both containers. `-d` means they run in the background, so you can keep using the terminal.

   ```bat
   docker compose up -d --build
   ```

   The first time may take several minutes. When it finishes, check the containers:

   ```bat
   docker compose ps
   ```

   - **When it works:** the `app` and `db` containers are listed as running (`Up`), and `db` shows `(healthy)` after a short wait. The first start automatically creates the database tables from `server/schema.sql`.

6. **Add the demo account and sample readings.** **Seeding** fills an otherwise empty database with example data so there is something to look at.

   ```bat
   docker compose exec -T app npm run seed:demo
   ```

   It creates readings from the start of the previous month through today. You can run it again to reset the demo account; it does not change other accounts.
   - **When it works:** you see `Created demo user: demo@sweety.app` (or `Reusing demo user: demo@sweety.app` if you ran it before) and `Inserted ... demo readings`.

7. **Open Sweety.** Go to http://localhost:5000. **localhost** means "this computer". Sign in with `demo@sweety.app` and `Demo@123`, or with the demo password you chose.
   - **When it works:** you see the Sweety page, and after signing in you see the sample readings.

8. **Read the logs if you want to check on the app.** **Logs** are messages the app writes while it runs. They help explain problems.

   ```bat
   docker compose logs -f
   ```

   To see only the app's messages, use `docker compose logs -f app`. Press **Ctrl+C** to stop reading; the containers keep running.
   - **When it works:** you see lines from the containers, including `API running on http://localhost:5000`.

9. **Stop the app when you're done.** This removes the running containers but keeps your saved data.

   ```bat
   docker compose down
   ```

   - **When it works:** Docker says the containers were stopped or removed, and http://localhost:5000 no longer opens. To start again later, run `docker compose up -d` in the same folder.

10. **Optional: erase everything and start fresh.** A **volume** is the storage where Docker keeps the database. This command **permanently deletes** all local Docker data for Sweety:

    ```bat
    docker compose down -v
    ```

    - **When it works:** Docker also reports that the database volume was removed. Start the app and add the demo data again if you want to reuse it.

<details>
<summary><strong>If something goes wrong with Docker</strong></summary>

- **"Cannot connect to the Docker daemon" or a message about `docker_engine`:** Docker is not running. Open Docker Desktop, wait until it says the engine is running, and try again.
- **Port 5000 or 5433 is already in use:** Stop the other program using that port. For another local Sweety server, press **Ctrl+C** in its terminal. To free this project's Docker ports, run `docker compose down`. Then try again.
- **The page doesn't open right away:** Wait 10–20 seconds and refresh. Run `docker compose ps` and `docker compose logs -f app` to see what happened.
- **The seed command says the container is not running:** Start the app with `docker compose up -d --build`, wait for the database to become healthy, and retry.
- **Database password error after changing `.env`:** Restore the original database password in `.env`, then run `docker compose up -d`. Only use `docker compose down -v` if you are willing to delete all local data.
- **"The system cannot find the path" or no configuration file found:** You are probably in the wrong folder. Run `cd Tracker`, or open the Tracker folder first.

</details>

### Method 3: Normal local setup

**What it is:** You install each tool directly on your computer and start the app yourself. One terminal runs the server, which saves and retrieves data. Another runs the website you see in the browser.

**Pick this if:** you want to learn how Sweety works or change its code and see the changes immediately. **Time:** about 20–40 minutes the first time.

1. **Install the tools you need.**
   - [Download Git](https://git-scm.com/downloads) to download the project.
   - [Download Node.js](https://nodejs.org/): choose the **LTS** (recommended) version. Node.js runs JavaScript on your computer. It includes **npm**, the tool that downloads code packages. Sweety supports Node.js 18+, but **Node.js 20 or later is recommended** because the installed React Router package requires Node 20.
   - [Download PostgreSQL](https://www.postgresql.org/download/): this is the database program. On Windows and macOS, you can use the interactive installers listed there. During installation, create a password for the `postgres` user and **write it down**. Keep the default port, `5432`, and include **Command Line Tools** so you get `psql`, a text-based tool for talking to PostgreSQL.

   Close and reopen your terminal after installing. Then check:

   ```bat
   git --version
   node --version
   npm --version
   psql --version
   ```

   - **When it works:** each command prints a version number. If `psql` is not recognised on Windows, see the troubleshooting list at the end of this method.

2. **Download the project.** Skip this if you already have the `Tracker` folder; just move into that folder with `cd`.

   ```bat
   git clone https://github.com/Mokshithnaidu14/Tracker.git
   cd Tracker
   ```

   - **When it works:** you are inside the `Tracker` folder, which contains `README.md` and the `server` folder.

3. **Download the app's building blocks.** `npm install` downloads the code packages the app needs, so you don't have to write everything from scratch. The website and the server each have their own packages.

   ```bat
   npm install
   cd server
   npm install
   cd ..
   ```

   `cd ..` takes you back up to the main `Tracker` folder.
   - **When it works:** both installs finish without an error, and `node_modules` folders appear in `Tracker` and `Tracker\server`. Yellow warnings about funding or auditing are usually safe to ignore.

4. **Create an empty database, then add its tables.** PostgreSQL can hold many databases. The first command creates one named `sweety`. A **table** stores information in rows, like a spreadsheet. The second command runs `server/schema.sql`, which creates the tables for users and readings. Run these from the main `Tracker` folder:

   ```bat
   psql -U postgres -h localhost -d postgres -W -c "CREATE DATABASE sweety;"
   psql -U postgres -h localhost -d sweety -W -v ON_ERROR_STOP=1 -f server/schema.sql
   ```

   Each command asks for the PostgreSQL password you wrote down. The password won't appear on screen as you type; type it and press **Enter**. If your PostgreSQL user isn't `postgres`, replace the name after `-U`.
   - **When it works:** the first command prints `CREATE DATABASE`, and the second prints several `CREATE TABLE` and `ALTER TABLE` lines without an error. Create these tables only once.

5. **Create the server's settings file.** The example file shows which settings are needed. Copy it into a private file called `server/.env`, then open it:

   ```bat
   copy server\.env.example server\.env
   notepad server\.env
   ```

   PowerShell: `Copy-Item server\.env.example server\.env`. Bash: `cp server/.env.example server/.env`, then edit the file with a text editor.

   The file contains:

   ```ini
   PORT=5000
   DATABASE_URL=postgres://postgres:your_postgres_password@localhost:5432/sweety
   JWT_SECRET=replace-with-a-long-random-secret
   DEMO_PASSWORD=Demo@123
   CORS_ORIGIN=https://mokshithnaidu14.github.io,http://localhost:3000
   ```

   - In `DATABASE_URL`, replace only `your_postgres_password` with your PostgreSQL password. This line tells the server how to connect to the database. If your password contains characters such as `@`, `:`, `/`, or `#`, they must be [URL-encoded](https://developer.mozilla.org/en-US/docs/Glossary/Percent-encoding); for example, `@` becomes `%40`.
   - For `JWT_SECRET`, replace the placeholder with a long random value. You can generate one with the command below.
   - `PORT`, `DEMO_PASSWORD`, and `CORS_ORIGIN` can stay as they are. `DEMO_PASSWORD` sets your local demo password, and `CORS_ORIGIN` lists the websites allowed to contact the server.

   Generate a random secret with:

   ```bat
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Copy the printed value into Notepad, after `JWT_SECRET=`, replacing the placeholder. Save `server/.env`. Never upload this file to GitHub.
   - **When it works:** `server/.env` exists and contains your own database password and secret.

6. **Add the demo account and sample readings.** Seeding gives you example data to explore.

   ```bat
   cd server
   npm run seed:demo
   ```

   Running it again resets only the demo account's readings and password.
   - **When it works:** you see `Inserted ... demo readings`. The first time, you also see `Created demo user: demo@sweety.app`.

7. **Terminal 1: start the server.** The server handles sign-ins and reads and writes data. Still inside the `server` folder, run:

   ```bat
   npm start
   ```

   This runs `node index.js`, as defined in `server/package.json`. **Leave this terminal open.**
   - **When it works:** the terminal shows `API running on http://localhost:5000`. Opening http://localhost:5000/api/health in your browser shows `{"status":"ok"}`. An **API** is the set of web addresses the website uses to ask the server for information.

8. **Terminal 2: start the website.** Open a **second** Command Prompt window and move into the main `Tracker` folder. For example, if your project is on the desktop:

   ```bat
   cd /d "%USERPROFILE%\Desktop\Tracker"
   ```

   Adjust that path to wherever you cloned the project. In Command Prompt, `/d` also allows switching drives, such as from C: to D:. In PowerShell or bash, use `cd /path/to/Tracker`. If your first terminal started in your default home folder, the project is in `%USERPROFILE%\Tracker`.

   Then, in the main `Tracker` folder, run:

   ```bat
   npm start
   ```

   - **When it works:** your browser opens http://localhost:3000, or the terminal says the app is available there. Sign in with `demo@sweety.app` and `Demo@123`. Keep both terminals open while using the app.

   The website connects to `http://localhost:5000` by default. **Only if your server uses a different address**, set `REACT_APP_API_URL` in Terminal 2 before starting the website. Replace the example address as needed:

   ```bat
   set "REACT_APP_API_URL=http://localhost:5000"
   npm start
   ```

   PowerShell:

   ```powershell
   $env:REACT_APP_API_URL = "http://localhost:5000"
   npm start
   ```

   Bash:

   ```bash
   REACT_APP_API_URL=http://localhost:5000 npm start
   ```

   If the website is already running, stop it with **Ctrl+C** first, because it reads this setting when it starts.

9. **Optional: run the finished version of the website on one port.** The two-terminal setup is best while editing code. A **production build** creates a faster, packaged version that a single server can show.

   First, stop both the website and the server with **Ctrl+C** in their terminals. Then, from the main `Tracker` folder:

   ```bat
   set "REACT_APP_API_URL="
   npm run build
   cd server
   npm start
   ```

   The first line clears any saved live-server address so the app uses your local server. In PowerShell, replace that line with `Remove-Item Env:REACT_APP_API_URL -ErrorAction SilentlyContinue`. In bash, replace it with `unset REACT_APP_API_URL`.
   - **When it works:** the build says `Compiled successfully.`, and you can use the whole app at http://localhost:5000.

10. **Run the tests.** Tests are automatic checks that make sure parts of the app still behave as expected. Open a terminal in the main `Tracker` folder and run:

    ```bat
    npm test -- --watchAll=false
    ```

    - **When it works:** the summary shows `PASS` and all tests passed. Use `npm test` if you want tests to rerun automatically whenever you change a file.

    To also fail when there are code warnings, run `set CI=true` first in Command Prompt, or `$env:CI = "true"` in PowerShell. In bash:

    ```bash
    CI=true npm test -- --watchAll=false
    ```

    The server does not currently have its own automated test suite.

11. **Stop the app when you're done.** Press **Ctrl+C** in each terminal running the website or server. Command Prompt may ask `Terminate batch job (Y/N)?`; type `Y` and press **Enter**.
    - **When it works:** each terminal lets you type a new command. Your readings stay saved in PostgreSQL.

<details>
<summary><strong>If something goes wrong with the normal local setup</strong></summary>

- **Port already in use (`EADDRINUSE` or "port 5000 is in use"):** Another program, such as an earlier copy of Sweety, is using that port. Press **Ctrl+C** in the other terminal. If Docker is running Sweety, run `docker compose down` in the project folder. If the website asks to use a different port instead of 3000, close the existing website first, because the server allows port 3000 by default.
- **Wrong database password (`password authentication failed`):** Check that `DATABASE_URL` in `server/.env` contains the same password you chose when installing PostgreSQL. Encode special characters, save the file, and restart the server or seed command.
- **Could not connect to the database (`ECONNREFUSED`):** Make sure PostgreSQL is running and that the address uses `localhost:5432`. Check that the database is named `sweety` and that you created it in step 4.
- **`psql` is "not recognized":** In the current Command Prompt, add PostgreSQL to **PATH**, the list of folders where the terminal looks for programs:

  ```bat
  set "PATH=C:\Program Files\PostgreSQL\16\bin;%PATH%"
  ```

  Change `16` to your installed version. PowerShell: `$env:Path = "C:\Program Files\PostgreSQL\16\bin;" + $env:Path`. On macOS/Linux, run `psql` again after reopening Terminal, or check the PostgreSQL installation guide for your system.
- **`invalid command \restrict`:** Your `psql` is older than the database file. Install a current PostgreSQL release, such as 16.10 or later in the 16 series, or 17.6 or later in the 17 series.
- **Database or table already exists:** You have probably already run step 4. Continue with step 5 using the existing database, or choose a different database name and update `DATABASE_URL`.
- **`git`, `node`, or `npm` is not recognized:** Install the missing tool, then close and reopen the terminal.
- **`ENOENT` or missing `package.json`:** You are in the wrong folder. Website commands and tests run in `Tracker`. Server commands and seeding run in `Tracker\server`. Run `cd` with no arguments in Command Prompt to show your current folder (`pwd` in PowerShell or bash).
- **The website opens but signing in fails:** Make sure the server in Terminal 1 is still running. Clear any `REACT_APP_API_URL` that points to another server, then restart the website.
- **Changed server settings don't take effect:** Stop the server and start it again. Server code changes need a restart; website code changes usually reload automatically.

</details>

---

## Features

- **JWT Authentication:** Register and sign in with bcrypt-hashed passwords; each user only sees and manages their own readings.
- **Readings CRUD (4 Daily Slots):** Add, edit, and delete readings for *Morning (fasting)*, *After breakfast*, *After lunch*, and *After dinner*, with one reading per slot per day and values validated between 40 and 600 mg/dL.
- **Server-Side Pagination:** Browse reading history page by page (`GET /api/readings?page=1&limit=10`) while summary cards reflect all saved readings.
- **Glucose Range Categorisation:** Readings, summary numbers, and chart bars are colour-coded into **Low** (<70 mg/dL, amber), **Medium** (70–180 mg/dL, green), and **High** (>180 mg/dL, red) with a visible legend on both Readings and Reports pages.
- **Reports & Bar Chart:** Daily, Month-to-date, and Monthly (previous month) highest, lowest, average, and count summaries, plus a daily CSS bar chart with 70 and 180 mg/dL reference bands.
- **Light & Dark Themes:** Persistent theme toggle stored in `localStorage` (`sweety-theme`).
- **Docker Support:** Multi-stage `Dockerfile` and `docker-compose.yml` for one-command containerised startup.

### Completed optional features

- **Docker:** Multi-stage build and Docker Compose setup that runs the app together with PostgreSQL.
- **Server-side pagination:** Reading history is loaded page by page, with page controls in the frontend.
- **Glucose range colours and themes:** Readings and reports are colour-coded, and users can switch between light and dark mode.
- **Daily bar chart:** The Reports page shows a CSS bar chart of the selected day's readings.
- **Frontend and utility tests:** React Testing Library tests cover the landing and sign-in pages, and Jest tests cover glucose range categorisation.
- **Demo data:** A seed script creates a demo user with sample readings.
- **Live deployment:** The frontend is published on GitHub Pages, and the backend runs on Render with a Neon PostgreSQL database.

## Tech Stack

- **Frontend:** React 19 (Create React App), React Router v7, CSS custom properties, Jest + React Testing Library
- **Backend:** Node.js, Express 5, `pg` (PostgreSQL), `bcrypt`, `jsonwebtoken`, `cors`, `dotenv`
- **Database:** PostgreSQL 16+
- **Containers:** Docker & Docker Compose

---

## Architecture

![Sweety Architecture Diagram](docs/architecture.png)

---

## Screenshots & Demo Recording

- **Demo walkthrough video (~1m 44s):** [`docs/demo.mp4`](docs/demo.mp4) — shows the landing page, theme toggle, sign in with the demo account, adding and editing readings with range badges, pagination, reports, and logout.

| Landing (Dark) | Landing (Light) |
| --- | --- |
| ![Landing Dark](docs/screenshots/01-landing-dark.png) | ![Landing Light](docs/screenshots/02-landing-light.png) |

| Sign In (Dark) | Create Account (Light) |
| --- | --- |
| ![Sign In Dark](docs/screenshots/03-login-dark.png) | ![Create Account Light](docs/screenshots/04-signup-light.png) |

| Readings (Dark) | Readings (Light) |
| --- | --- |
| ![Readings Dark](docs/screenshots/05-readings-dark.png) | ![Readings Light](docs/screenshots/06-readings-light.png) |

| Edit Reading & Range Badges | Reports (Dark) | Reports (Light) |
| --- | --- | --- |
| ![Edit Reading](docs/screenshots/07-readings-edit-dark.png) | ![Reports Dark](docs/screenshots/08-reports-dark.png) | ![Reports Light](docs/screenshots/09-reports-light.png) |

---

## API Endpoints

All `/api/readings` and `/api/reports` routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check that the server is running |
| `POST` | `/api/auth/register` | Create a new user account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Authenticate and receive a 1-day JWT (`email`, `password`) |
| `GET` | `/api/readings` | List all readings for the signed-in user, or paginated via `?page=1&limit=10` |
| `POST` | `/api/readings` | Add a reading (`reading_date`, `slot`, `value`) |
| `PUT` | `/api/readings/:id` | Update one of the signed-in user's readings |
| `DELETE` | `/api/readings/:id` | Delete one of the signed-in user's readings |
| `GET` | `/api/reports?date=YYYY-MM-DD` | Get daily, month-to-date, and previous-month stats plus the day's readings |

---

## Project Structure

```text
.
├── docs/
│   ├── architecture.png        # Rendered architecture diagram
│   ├── demo.mp4                # End-to-end walkthrough recording
│   └── screenshots/            # Application screenshots (light & dark themes)
├── public/                     # Static HTML, icons, and web manifest
├── server/
│   ├── middleware/auth.js      # Bearer JWT verification middleware
│   ├── routes/
│   │   ├── readings.js         # CRUD & pagination routes for readings
│   │   └── reports.js          # Daily, month-to-date & monthly aggregation routes
│   ├── .env.example            # Required server environment variables
│   ├── db.js                   # PostgreSQL connection pool & DATE parser
│   ├── index.js                # Express app, auth routes & static SPA serving
│   ├── schema.sql              # PostgreSQL tables & constraints
│   └── seed-demo.js            # Demo user & sample readings seeder
├── src/
│   ├── components/             # AppHeader, Pagination, RangeLegend, ThemeToggle
│   ├── pages/                  # LandingPage, LoginPage, SignupPage, ReadingsPage, ReportsPage
│   ├── utils/                  # glucoseRange.js helper & unit tests
│   ├── App.js                  # Client-side routes
│   ├── App.test.js             # Frontend component tests
│   └── theme.js                # Light/dark theme persistence
├── .env.example                # Optional Docker Compose environment overrides
├── Dockerfile                  # Multi-stage React build + Express runtime image
└── docker-compose.yml          # App + PostgreSQL 16 local container stack
```

---

## Notes

### Assumptions

- **Daily structure:** A user logs at most one reading per time slot per day (4 slots maximum per day: Morning (fasting), After breakfast, After lunch, After dinner).
- **Value bounds:** Glucose readings are integers between `40` and `600` mg/dL, enforced in both the React form and PostgreSQL `CHECK` constraints.
- **Glucose range thresholds:** Low (`<70` mg/dL), Medium (`70–180` mg/dL), and High (`>180` mg/dL) follow common American Diabetes Association (ADA) guidance for tracking awareness only and are not medical advice.
- **User isolation:** Every reading query is scoped by `req.userId` extracted from the verified JWT `sub` claim.
- **Local dates:** Both the client and `pg`'s DATE type parser treat `reading_date` as plain `YYYY-MM-DD` strings so dates do not shift across time zones (e.g., UTC+5:30).
- **API base URL:** The frontend uses `REACT_APP_API_URL` when set at build or start time, and otherwise calls `http://localhost:5000`.

### What I'd Improve With More Time

- **Monthly line chart:** Add a Recharts line chart showing readings over the selected month, plotting each reading by date and time slot.
- **Reading form tests:** Add React Testing Library tests for the reading form to check valid submissions, invalid values, duplicate time slots, editing, and error messages using a mocked API.
- **Redis report caching:** Cache report results in Redis under a key per user and date (for example, `reports:<userId>:<date>`), and clear that user's cached reports after every POST, PUT, or DELETE that changes a reading.
- **Daily reminder job:** Use BullMQ (with Redis) to run a repeatable job every day at 9 PM that logs a reminder for each user with fewer than 4 readings that day.
- **Doctor / caregiver role:** Add a `doctor_patients` table to store doctor-to-patient assignments, and a `requireDoctor` middleware that allows doctors to view only the reports of patients assigned to them.
- **Export:** Add one-click CSV/PDF export of readings and reports for doctor visits.
- **Expanded testing & CI:** Add Supertest API integration tests, Playwright end-to-end tests, and a GitHub Actions workflow.
- **Auth & security hardening:** Use `httpOnly` cookies with short-lived access tokens and refresh tokens, and add rate-limiting on auth routes.
- **Accessibility:** Run a full WCAG contrast and screen-reader audit.
