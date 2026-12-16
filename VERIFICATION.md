# Verification status

Read this before the event. It says plainly what was checked when this project
was built and what you still need to run yourself.

## Checked before handover

`node tools/verify-project.mjs` passed:

- **36 TypeScript files parsed** with the TypeScript compiler's parser. No
  syntax errors, unbalanced braces or malformed JSX.
- **98 relative imports resolved** against the real file tree. Every
  `./…` import points at a file that exists.
- **8 frame files present** and referenced correctly from
  `frontend/src/data/borders.ts`. All eight validated as well-formed XML and
  rendered over a test image to confirm the transparent centre and the edge
  framing.
- **No secret names in the frontend.** `RESEND_API_KEY`, `SENDGRID_API_KEY`,
  `SMTP_PASS`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` and `ADMIN_PIN`
  appear nowhere under `frontend/`.
- **41 environment variables** in `.env.example` are all actually read by
  `server/src/config.ts` — no dead settings, no undocumented ones.
- **All JSON files parse**; all required files exist.
- **`electron/main.js` and `electron/preload.js`** pass `node --check`.

## NOT checked — run these on the booth machine

The machine this project was built on had **no network access**, so
`npm install` could not run. Without `@types/react`, `@types/express` and the
other type packages, a real type check was impossible. That means:

- **`npm install` was never executed.** Package versions are standard and
  compatible, but the install itself is unverified.
- **`npm run build` was never executed.** Syntax is verified; *types* are not.
  If something fails, expect it to be a type mismatch in a React prop or an
  Express handler, not a missing file or a broken path.
- **Nothing was run in a browser.** Camera, canvas compositing and the screen
  flow are written against the documented APIs but have not been executed.
- **Nothing was printed.** The PowerShell print path needs a real Windows
  printer.

Do this first, on the booth machine:

```powershell
cd C:\booth\avengers-photo-booth
npm install
npm run install:all
node tools\verify-project.mjs
npm run build            # <- the real compile check
npm start
```

Then walk the flow once end to end with `PRINT_DRY_RUN=true`, and once more
with it `false` on the actual printer.

## Deliberate design decisions worth knowing

- **The frames are original artwork, not Marvel.** Eight generated placeholder
  frames ship with neutral names. Drop your licensed event artwork into
  `frontend/public/borders/` at 1800x1200 and edit `borders.ts` — see README
  section 11.
- **WhatsApp free-form images only work inside Meta's 24-hour window.** Without
  an approved image-header template most guests will get error 131047. This is
  a platform rule, not a limitation of this code. See README section 10.
- **`noUnusedLocals` is off** in `frontend/tsconfig.json` so an unused import
  never blocks a build on event day. `strict` is on.
- **Nothing reports success it did not perform.** Missing credentials produce
  "not configured" on the delivery screen; the WhatsApp dev fallback records the
  delivery as failed and says so on the success screen; a dry-run print is
  labelled as such.
