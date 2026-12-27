# Document Vault

**Live demo: https://theparthi.github.io/Document-Vault/**

A student project for storing, finding, downloading and deleting documents, with a different dashboard and menu for each of 12 roles. The front end is React and the back end is Spring Boot.

## What the live demo does

The demo runs only in your browser. There is no server behind it.

- Pick any of the 12 roles. No password is needed.
- Upload PDF, DOCX, TXT, JPG or PNG files up to 10 MB, then search, filter, download and delete them.
- Admin can also list and remove the 12 demo users, delete several documents at once and see activity.
- Switch between dark and light mode, and between English and Tamil. Some labels are English in both.

Files, users and activity are kept in this browser's own storage. **They are not encrypted, and roles only change what the screens show.** Use test files, not real documents. The three sample files and the 12 users are made up for the demo.

## What is in this repository

| Folder | What it is |
|---|---|
| `reactapp/` | The React front end |
| `springapp/` | The Spring Boot API (Java 11, H2 database) |
| `demo/`, `vite.config.mjs` | Builds the browser-only demo from `reactapp/` |
| `docs/` | The built demo that GitHub Pages serves |

The source was unpacked from the zip in this repository. Uploaded files, the database file, settings files and older copies of the app were left out.

## Build the demo

```bash
npm ci
npm run build   # writes docs/
npm run dev     # or run it locally
```

## Run the full app

```bash
cd springapp && mvn spring-boot:run   # API on http://localhost:8080
cd reactapp && npm install && npm start
```

The full app was not run when the demo was made, so treat these steps as untested. The API creates sample accounts with simple passwords when it starts; change them before using it anywhere but your own computer. Set `H2_CONSOLE=true` to turn on the database console and `DB_PASSWORD` to give the database a password.

## Known limits of the full app

- The API is not safe to put online as it is. `SecurityConfig` allows every request, and the JWT filter is never added to it, so the document endpoints work without signing in.
- For the same reason, endpoints marked for one role are likely to refuse everyone.
- Files are not encrypted.
- Several of the original role dashboards show fixed sample figures, not real data. The live demo uses its own dashboard with real counts instead.
