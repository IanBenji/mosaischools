# MOSAI school office

Open `/admin` on the school website. Each staff member needs a staff username, a randomly generated access key and a six-digit authenticator code. Only the offline provisioning tool manages accounts. Everyone on the access list can edit all office updates for both campuses.

## Using the dashboard

1. Open your private authenticator file on your computer. Scan the QR code with a time-based authenticator app on your phone, or enter the setup key manually. Do this once. Save your access key in a password manager.
2. Enter your assigned username with the original capitalization, your access key and the current six-digit code. Choose **Sign in**. A code works once. If you just signed out, wait for the next code. After testing, remove the private handoff files and keep the two factors separate.
3. Select a category from the left, or use the menu above the list on a phone. Use the plus button to create an item or the pencil to edit. Search by title and filter by status or campus.
4. Choose a campus and preview the text. **Save draft** keeps it private. **Publish** makes it visible immediately. A future start date changes the action to **Schedule**. **Unpublish to draft** takes it offline. Saving changes to a published item replaces the live version. Keep private learner information out of the office, including drafts.
5. Sign out on shared devices. A session ends after 30 minutes without a successful authenticated request or after eight hours total. Save drafts before taking a break. Typing in the editor alone does not extend a session.

## Where updates appear

| Category | Public destination |
| --- | --- |
| News & Announcements | News, the homepage news strip and the three most recent homepage notices. Pin a notice to prioritise it. |
| Term Dates | Calendar cards and automatic opening, closing and holiday entries. |
| Events | Calendar, calendar downloads and upcoming dates on News. |
| Forms & Downloads | Enter a name and upload a PDF or DOCX up to 5 MB. Published immediately for both campuses in Downloads. New forms also appear in the Nalugala Admissions list. Edit a named document to replace its file or rename it. |
| Scholarships | Scholarship opportunities, eligibility and application deadlines. |
| School Articles | News, individual story pages, related stories and the sitemap. The first title determines the permanent address. Choose a school photo or upload a JPG, PNG or WebP up to 5 MB. |
| Homepage Updates | The scrolling strip on each selected campus homepage. |

**Dates use Uganda time.** Items remain visible through the last day, then move to Archive at midnight. Leave dates blank for standing information. Events expire after the last event day. Terms stay available through the associated holiday. An earlier last visible day takes priority. Documents stay online until archived. Open pages refresh on focus and at least once a minute while connected.

**Archive** hides an item, including its uploaded files. Restore ordinary items as drafts and review their dates before publishing. Restoring a document puts it back online immediately. Permanent deletion from Archive removes the record and any uploaded file. **Activity** shows the latest 100 staff changes with username and time. The database retains up to 500 activity entries, including titles of deleted items.

The office supports 200 records including drafts and archives. The initial migration imports existing notices, term dates, forms, headlines, articles and scholarship information just once. Back up current content before changing the database. Original bundled PDFs remain in source control. Only publish public documents and authorised photos. File checks cover type, signature and size. Scan documents before upload.

## Developer setup

Use Node 22.15 or newer on a trusted machine. The Worker and public site must share an origin. Keep production and local access lists separate. Exclude keys, authenticator files and access lists from source control, browser bundles, logs, screenshots and messages.

### Local testing

```sh
npm run admin:access -- create staffExample --local
npm run dev:admin
```

The provisioning tool writes the local list to the ignored `.dev.vars` file and prints a private folder path under `~/.mosai-office`. The folder contains `access-key.txt` and `authenticator.html`. Open the latter in a browser locally. Each file is sensitive. Keep them private and distribute the two credentials through separate verified channels.

The second command starts the local Cloudflare Worker. Visit [the local office](http://localhost:8788/admin). Restart the Worker after local access changes. Vite can proxy requests to this Worker while it runs.

### Production on Cloudflare

1. Run `npm run admin:access -- create yourName --first` once for a new installation. Choose 3–40 ASCII letters, digits, periods, underscores or hyphens starting with a letter. Usernames are case-sensitive. Use a different key and authenticator secret for each account and environment.
2. Keep a protected backup of `~/.mosai-office/access.json`. This is the complete production access list. Set the Cloudflare Worker secret **ADMIN_ACCESS** to its JSON contents. It contains the digest of each generated 256-bit access key and the corresponding private authenticator seed. Anyone who can read the list can generate authenticator codes. Limit administrative access, protect the workstation and use multi-factor authentication on Cloudflare.
3. Deploy the built site with the Worker and the `office-v1` Durable Object migration in `wrangler.jsonc`. Use HTTPS on `https://www.mosaischools.com`. Static hosting alone cannot serve the API. A missing or empty access list disables office access.
4. Verify sign-in, sign-out and draft privacy. If upgrading an earlier passkey preview, rotate each existing username before using it. Legacy invitations cannot sign in.

### Adding, removing and recovering accounts

Use the workstation holding the current access list. For local changes append `--local`. For production changes, replace the entire Worker secret after each change.

- Add a staff member with `npm run admin:access -- create newName`.
- For a lost device or exposed credential, verify the owner's identity outside the site. Run `npm run admin:access -- rotate yourName`. This issues a fresh key and authenticator seed. Replace the old authenticator entry on the device.
- Remove access with `npm run admin:access -- revoke yourName`. Rotation and revocation invalidate previous sessions on subsequent requests once the updated list is active.
- Keep the private files out of the project and remove them after successful transfer. Never restore a superseded access list.
- Review sharing permissions on the retired workbook separately. Its contents are no longer fetched by the site.

## Verification

Run `npm run lint`, `npm run build`, `npm run check:seo`, `node scripts/check-worker.mjs` and `node scripts/check-office.mjs`. The office script uses an in-memory database and synthetic credentials to exercise account restrictions, one-time codes, replay prevention, request origin, session expiry, revocation, rate limits, publication and draft privacy.

The Worker uses [otplib](https://otplib.yeojz.dev/api/%40otplib/totp/classes/TOTP.html) and [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/get-started/). Review the [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) when changing cookie handling.
