# MOSAI school office

Open `/admin` on the school website. Each staff member needs an approved username and a passkey. Email and the old demo portal have no role in sign-in. Everyone on the access list can edit all office updates for both campuses.

## Using the dashboard

1. For the first sign-in, choose **Set up a passkey**. Paste the one-time code from the site owner and enter your assigned username. Approve the prompt on a personal device or compatible security key. Keep the code private. It can register one passkey within 24 hours.
2. On later visits, enter your username and choose **Sign in with passkey**. Select the passkey matching that username and use your device's own verification prompt. Never enter your device PIN in the web page.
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

Use a recent Node 22 or newer with npm. The Worker and the public site must share an origin. Keep the production and local lists separate. Never put a setup code, access list or private key in a Vite variable, source file, screenshot, URL, ticket or chat.

### Local testing

From the project folder, run the following commands. Choose a separate test username for each person.

```sh
npm run admin:access -- invite developer --local
npm run dev:admin
```

The first command prints a code once and writes the local access list to the ignored `.dev.vars`. Keep it on this machine. The second command builds the site and starts the local Cloudflare Worker. Visit [the local office](http://localhost:8788/admin) using the literal hostname `localhost`. Use the same hostname on future visits. A localhost passkey cannot sign in to the live domain. Restart the Worker after local access changes. Vite can also proxy office requests to this local Worker while it runs.

Use `npm run admin:access -- revoke developer --local` to revoke the test account. Issuing a new invitation for the same username replaces the previous grant.

### Production on Cloudflare

Use a trusted administrator workstation with restricted access. The first installation requires the following steps.

1. Run `npm run admin:access -- invite yourname --first` once, replacing `yourname` with the first staff username. Use 3–40 lowercase letters, numbers, periods, underscores or hyphens. Start with a letter. The script generates a random one-use code and records its digest in `~/.mosai-office/access.json`. Share the code privately with the intended user after verifying their identity.
2. Keep a protected backup of that file. It is the complete authorization list. Set the Cloudflare Worker secret **ADMIN_ACCESS** to its JSON contents. The secret contains invitation digests, never raw codes. The Worker refuses office access when the list is missing or empty. Use a separate access list for any staging environment.
3. Deploy the built site with the project's Cloudflare Worker and the `office-v1` Durable Object migration in `wrangler.jsonc`. Static hosting alone cannot serve this API. The production origin is fixed to `https://www.mosaischools.com`. The login page must use HTTPS.
4. Register the first passkey at the production URL, sign out and sign in again. Confirm a saved draft stays private. Use only clearly approved school content for publishing.

### Adding, removing and recovering accounts

- To add someone, run `npm run admin:access -- invite newname` on the workstation holding the current access list. Update the **entire** Worker secret from the updated file.
- For a lost device or exposed invitation, verify the owner's identity outside the site and reissue an invitation for the same username. Apply the new secret promptly. The replacement grant invalidates previous sessions and credentials on subsequent requests. The user must set up a new passkey. Delete obsolete passkeys from the device's passkey manager.
- To remove access immediately, run `npm run admin:access -- revoke username` and replace the Worker secret. Keep any other users in that same list. Never restore a superseded grant from backup.
- The invitation expiry limits initial enrollment. An already registered passkey keeps working until its grant changes or is removed. A developer controlling the access list should remain available for recovery. Protect the Cloudflare account and the workstation with multi-factor authentication.
- Review sharing permissions on the retired workbook separately. Its contents are no longer fetched by the site.

## Verification

Run `npm run lint`, `npm run build`, `npm run check:seo`, `node scripts/check-worker.mjs` and `node scripts/check-office.mjs`. The office script uses an in-memory database. It checks authorization, request origin, invitation handling, session expiry, revocation, rate limits, publication and draft privacy. Exercise passkey registration and sign-in separately in a supported browser.

The implementation uses [SimpleWebAuthn](https://simplewebauthn.dev/docs/packages/server) and [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/get-started/). Review the [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [request forgery prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) when changing cookie or origin handling.
