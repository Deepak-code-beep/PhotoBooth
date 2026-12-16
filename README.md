# Event Photo Booth

A self-service photo booth for a live event: cinematic kiosk UI, webcam capture,
themed frames, and real delivery by printed hard copy, email or WhatsApp.

```
frontend/   React + TypeScript + Vite kiosk UI (no secrets, ever)
server/     Node + Express local service on http://127.0.0.1:4242
electron/   Optional kiosk wrapper
photos/     Captured photos and metadata
tools/      Frame generator and static project verification
```

The browser talks only to the local service. The local service holds every
credential and is the only thing that talks to printers, email providers and
WhatsApp.

---

## Quick start (Windows)

```powershell
# 1. From the project folder
cd C:\booth\avengers-photo-booth

# 2. Install dependencies for both packages
npm install
npm run install:all

# 3. Configure the service
Copy-Item server\.env.example server\.env
notepad server\.env        # set ADMIN_PIN, and email / WhatsApp / printer values

# 4. Build both packages (this is the compile check)
npm run build

# 5. Start the booth (serves the UI and the API on one port)
npm start

# 6. Open the booth
Start-Process msedge "--kiosk http://127.0.0.1:4242 --edge-kiosk-type=fullscreen"
```

Without any credentials the booth still runs: capture, frames, compositing and
local storage all work, and the delivery screen states plainly which channels
are unavailable rather than faking success.

---

## 1. Requirements

| Item | Version / note |
| --- | --- |
| Windows | 10 or 11 (printing uses Windows PowerShell 5.1) |
| Node.js | 18.17 or newer (20 LTS recommended) |
| Browser | Chrome or Edge, or the Electron wrapper |
| Webcam | any USB or integrated camera; 1920x1080 preferred |
| Printer | any installed Windows printer, 4x6in photo paper |
| Display | 1920x1080 touchscreen (1366x768 and 1280x720 also supported) |

## 2. Installing Node.js

```powershell
winget install OpenJS.NodeJS.LTS
# then open a NEW PowerShell window and confirm:
node -v
npm -v
```

## 3. Installing the project

```powershell
cd C:\booth\avengers-photo-booth
npm install              # root tooling (concurrently)
npm run install:all      # server + frontend dependencies
```

## 4. Development commands

```powershell
npm run dev              # service on :4242 and Vite UI on :5173, together
npm run dev:server       # service only
npm run dev:ui           # UI only
```

During development open `http://127.0.0.1:5173`. The UI calls the service at
`http://127.0.0.1:4242`; CORS is already configured for this.

## 5. Production build

```powershell
npm run build            # compiles server TypeScript and builds frontend/dist
```

Fix any error reported here before the event. `npm run build` runs `tsc` for the
server and `tsc --noEmit && vite build` for the frontend.

## 6. Starting the booth

```powershell
npm start
```

With `SERVE_FRONTEND=true` (the default) the service also serves
`frontend/dist`, so the whole booth is one process on
`http://127.0.0.1:4242`. Useful PowerShell for an unattended booth - restart the
service automatically if it ever exits, including after the admin panel's
**Restart booth** button:

```powershell
# start-booth.ps1
Set-Location C:\booth\avengers-photo-booth
while ($true) {
  node server\dist\server.js
  Write-Host "Booth service stopped. Restarting in 3s..."
  Start-Sleep -Seconds 3
}
```

## 7. Camera permissions

- `http://127.0.0.1` counts as a secure origin, so Chrome and Edge allow the
  camera without HTTPS.
- The first launch shows a permission prompt. Allow it once; the choice is
  remembered for that browser profile.
- Pre-approve it for the kiosk profile in `edge://settings/content/camera` or
  `chrome://settings/content/camera`.
- Close Teams, Zoom and the Windows Camera app - they hold the webcam and the
  booth will report "The camera is already in use."

## 8. Printer configuration

List the exact names Windows knows:

```powershell
Get-Printer | Select-Object Name, DriverName, PrinterStatus
```

Then in `server/.env`:

```
PRINTER_NAME=Canon SELPHY CP1500   # blank = Windows default printer
PRINT_WIDTH=6
PRINT_HEIGHT=4
PRINT_COPIES=1
PRINT_DRY_RUN=false
```

Printing is silent and unattended: `server/src/printer.ts` invokes
`server/scripts/print-photo.ps1`, which uses `System.Drawing.Printing` to send
the image straight to the spooler with zero margins and a centre-crop fill, so a
6x4 photo reaches the paper edges. Nothing opens a browser print dialog.

Test it end to end from the admin panel's **Test printer** button, which renders
a real colour-bar card on the canvas and prints it through the same path a guest
photo takes.

Notes:
- The script must run under `powershell.exe` (Windows PowerShell 5.1), not
  `pwsh.exe`. The service already invokes it that way.
- If the driver does not expose a 6x4 paper size, the script creates a custom
  one. Some drivers ignore custom sizes - set the correct paper in the printer's
  own preferences if the output is cropped oddly.
- `PRINT_DRY_RUN=true` lets you exercise the whole flow on any machine. The UI
  says "Dry run: nothing reaches the printer" so it is never mistaken for a real
  print.

## 9. Email configuration

Pick one provider in `server/.env`:

```
# Resend
EMAIL_PROVIDER=resend
RESEND_API_KEY=re_xxxxxxxx
FROM_EMAIL=photos@yourdomain.com
FROM_NAME=Event Photo Booth

# or SendGrid
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=SG.xxxxxxxx

# or plain SMTP
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.yourhost.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=booth@yourdomain.com
SMTP_PASS=********
```

`FROM_EMAIL` must be on a domain you have verified with the provider, or the
send will be rejected. Verify with the admin panel's **Test email** button.

## 10. WhatsApp configuration

Automatic WhatsApp image delivery requires the Meta WhatsApp Business Cloud
API. A phone number alone cannot send anything.

```
WHATSAPP_TOKEN=EAAG...
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_API_VERSION=v21.0
WHATSAPP_DEFAULT_COUNTRY_CODE=91
WHATSAPP_TEMPLATE_NAME=
WHATSAPP_TEMPLATE_LANGUAGE=en_US
```

How delivery works: the service uploads the JPEG to `/{PHONE_NUMBER_ID}/media`,
then sends a message referencing the returned media id.

**The 24-hour window matters for an event.** Meta only permits a free-form image
message if the guest messaged your business number within the last 24 hours. For
guests who have not, you need an approved message template with an **image
header** - put its name in `WHATSAPP_TEMPLATE_NAME` and the service sends the
photo as that template's header instead. Without a template, expect error
131047 for most guests, which the booth reports honestly as "WhatsApp will not
deliver to this number right now".

Practical options at an event: display a QR code that opens a chat with your
number so guests message you first, or get a template approved in advance.

`WHATSAPP_DEV_FALLBACK=true` is for testing only. It generates a `wa.me` link,
records the delivery as **failed**, and the success screen says the photo was
not sent. Never enable it at a live event.

## 11. Replacing the frames

Frames are plain image files plus one data file - no code changes.

1. Export each frame as **1800 x 1200** with a transparent middle (6x4in at
   300 DPI). PNG or SVG both work.
2. Drop them into `frontend/public/borders/`.
3. Point at them in `frontend/src/data/borders.ts`:

```ts
{ id: 'doom', name: 'DOOM', description: 'Dark metallic multiverse',
  src: 'borders/doom.png', accent: '#3ad07a' }
```

4. Rebuild: `npm run build`.

Keep titles and logos in the top and bottom bands so nothing lands on a guest's
face. Keep `id` values stable - they are written into every photo's metadata.

The eight frames shipped here are **original placeholder artwork** generated by
`tools/generate-borders.mjs` (`npm run borders` regenerates them). Replace them
with the event's licensed artwork before going live.

## 12. Admin panel

- Tap the **top-left corner** of the welcome screen five times within three
  seconds.
- Enter `ADMIN_PIN` from `server/.env`. The PIN is verified on the server with a
  constant-time comparison and is never present in the frontend bundle. Five
  wrong attempts lock the keypad for a minute.
- Shows photos taken, soft copies, hard copies, WhatsApp and email deliveries,
  successful and failed prints, detected printers, and service uptime.
- Buttons: test camera, test printer, test email, test WhatsApp, clear queue,
  refresh status, restart booth.

**Restart booth** exits the service; your start script (section 6) or Electron
relaunches it. Set `ADMIN_ALLOW_RESTART=false` to disable the button.

## 13. Kiosk mode

**Option A - browser kiosk (simplest, recommended):**

```powershell
Start-Process msedge "--kiosk http://127.0.0.1:4242 --edge-kiosk-type=fullscreen --no-first-run"
# or
Start-Process chrome "--kiosk http://127.0.0.1:4242 --noerrdialogs --disable-session-crashed-bubble"
```

**Option B - Electron wrapper:**

```powershell
npm install --prefix electron
npm run build
$env:BOOTH_START_SERVER="true"; npm run start --prefix electron
```

Electron gives fullscreen kiosk, no address bar, blocked navigation, webcam-only
permissions, automatic reload if the renderer crashes, and it can start the
service for you. Admin exit is `Ctrl+Shift+Q` (override with
`BOOTH_EXIT_ACCELERATOR`).

**Auto-start at logon:**

```powershell
$action  = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-WindowStyle Hidden -File C:\booth\start-booth.ps1"
$trigger = New-ScheduledTaskTrigger -AtLogOn
Register-ScheduledTask -TaskName "PhotoBooth" -Action $action -Trigger $trigger -RunLevel Highest
```

## 14. Storage and retention

Every photo gets an id like `TW-20260921-205431-A82F` and is written to:

```
photos/originals/    untouched capture
photos/processed/    final composed photo (this is what gets printed and sent)
photos/thumbnails/   small preview
photos/metadata/     JSON: id, timestamp, frame, delivery method/status, print status
```

Files are written with an exclusive-create flag, so a photo is never
overwritten. Phone numbers and email addresses are **not** kept after delivery
unless you set `STORE_CONTACT_DETAILS=true`.

Set `PHOTO_RETENTION_DAYS=30` to delete anything older than 30 days; cleanup
runs at startup and every six hours. `0` disables it.

## 15. Troubleshooting

| Symptom | What to do |
| --- | --- |
| "The booth service is not responding" | The service is not running or is on another port. `npm start`, then check `http://127.0.0.1:4242/api/health`. |
| Port 4242 already in use | `Get-NetTCPConnection -LocalPort 4242 \| Select-Object OwningProcess` then `Stop-Process -Id <pid>`. |
| Camera permission denied | Allow the camera for `127.0.0.1` in the browser's site settings, then tap Try again. |
| "The camera is already in use" | Close Teams, Zoom, OBS or the Windows Camera app. |
| Camera unplugged mid-event | Plug it back in - the booth detects the device and recovers; otherwise tap Try again. |
| "Printer not available" | `Get-Printer` and copy the exact name into `PRINTER_NAME`. |
| Print job silently missing | Check the queue: `Get-PrintJob -PrinterName "<name>"`. Use the admin panel's Clear queue. |
| Photo prints cropped or with white edges | Set the correct paper size and borderless mode in the printer's Windows preferences; the booth already prints edge to edge. |
| Email rejected | `FROM_EMAIL` must be on a domain verified with your provider. Use Test email to see the provider's exact error in the console. |
| WhatsApp error 131047 | The guest's 24-hour window is closed - configure `WHATSAPP_TEMPLATE_NAME`. See section 10. |
| WhatsApp error 190 | The access token expired. Generate a permanent system-user token. |
| Blank screen after build | Check the browser console. `base: './'` is required in `vite.config.ts`; rebuild with `npm run build`. |
| Booth stuck on a screen | It resets itself after `IDLE_RESET_SECONDS`. A render crash shows a recovery screen with Start again. |

Technical detail for every failure goes to the service console; guests only see
a plain-language message.

## 16. Security

- All credentials live in `server/.env`, which is git-ignored.
- The frontend bundle contains no API keys, SMTP passwords, WhatsApp tokens or
  the admin PIN. `node tools/verify-project.mjs` checks this.
- The admin PIN is verified server-side; the browser only ever receives a
  short-lived session token.
- The service binds to `127.0.0.1`, so it is not reachable from the venue
  network.

## 17. Verifying the project

```powershell
node tools\verify-project.mjs   # syntax, import graph, assets, env wiring, secret scan
npm run build                   # full TypeScript + Vite compile
```

Run both before the event. See `VERIFICATION.md` for exactly what was and was
not checked before this project was handed over.
