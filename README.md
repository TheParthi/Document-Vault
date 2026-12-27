# Document Vault

**Live demo: https://theparthi.github.io/Document-Vault/**

A student project for storing, finding, downloading and deleting documents, with a different dashboard and menu for each of 12 roles. The front end is React and the back end is Spring Boot.

## What the live demo does

The whole app runs in your browser. There is no server behind it, so **everything stays in that one browser and is not shared with your other devices or with other people.**

- **Accounts:** create your own with any of 12 roles, sign in, change the password, delete the account. Or use a sample account with one click.
- **Documents:** upload PDF, DOCX, TXT, JPG or PNG up to 10 MB, view, download, edit, search, filter and delete. Share with one person or with everyone, stop sharing, and see the history.
- **Vault owner:** create vaults, choose members, lock them, export them as a ZIP.
- **Collaborator:** create projects, invite people, share files inside a project.
- **Compliance officer:** house rules with review dates, planned reviews with reminders, audits with findings, a report as CSV.
- **External auditor:** audits, checks and the same report.
- **Security manager:** real sign-in counts, limits on wrong passwords, checks, the full log as CSV.
- **System administrator and admin:** users, storage, requests from other roles.
- **Business manager:** totals and charts, without seeing private titles.
- **Viewer and guest:** open what is shared, and ask for access to more.
- Dark and light mode, English and Tamil. The newer screens are in English only.

### How files are protected

- Each file has its own AES-GCM key. That key is locked with the RSA public key of each person allowed to open it.
- Your private key is locked with a key made from your password (PBKDF2, 600,000 rounds). The password is not stored, so a forgotten one cannot be reset.
- Roles are checked in the storage code (`reactapp/src/demo/vault.js`), not only by hiding buttons. Even an admin cannot open a file that was not shared with them.

### What it cannot do

- Titles, categories, names and the activity log are not encrypted.
- Someone with the browser's developer tools can change or delete the records. They cannot read a private file without a password that opens it.
- Sample accounts have published passwords, so do not share anything private with them.
- Staying signed in keeps the vault open in that browser until you log out.
- Clearing the browser's data deletes everything.
- It is a student project and has had no security review. Use test files.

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
- Files are not encrypted there. Encryption, sharing, vaults, projects and audits exist only in the live demo: in the original API those buttons only returned a success message.
- Several of the original role dashboards show fixed sample figures, not real data. The live demo uses its own dashboards with real counts instead.
