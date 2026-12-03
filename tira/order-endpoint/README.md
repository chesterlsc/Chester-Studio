# Send website orders to a Google Sheet

1. Create a Google Sheet named **TIRA Orders**.
2. In the sheet: **Extensions → Apps Script**. Delete the sample code, paste `Code.gs`, save.
3. Optional email alert: **Project Settings → Script properties → Add** `NOTIFY_EMAIL` = your email.
4. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and allow access.
5. Copy the web app URL (ends in `/exec`) into `orderEndpoint` in `../js/config.js`.

Each order lands as a new row with status `NEW`. Change it to `CONFIRMED`, `SHIPPED`, `DELIVERED` as you go.

If `orderEndpoint` is empty, the checkout opens Messenger with the order typed out instead (set `messengerPage`).
