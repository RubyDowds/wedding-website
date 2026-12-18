# RSVP setup (about 10 minutes)

The popup is already in `index.html`. It needs one thing from you: a private
Google Sheet that receives the replies.

## 1. Create the sheet and script
1. Go to https://sheets.new and name it `Wedding RSVPs`.
2. Menu: **Extensions > Apps Script**.
3. Delete the starter code and paste in everything from `Code.gs`. Click **Save**.

## 2. Deploy it
1. Click **Deploy > New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set **Execute as: Me**.
4. Set **Who has access: Anyone**.
   (This only lets people *send* an RSVP. Nobody can read the sheet.)
5. Click **Deploy** and approve the permission prompts.
   If Google shows "unverified app", choose **Advanced > Go to project**.
   It's your own script.
6. Copy the **Web app URL** (it ends in `/exec`).

## 3. Connect the website
In `index.html`, find this line near the bottom and paste your URL:

    const RSVP_ENDPOINT = 'PASTE_YOUR_APPS_SCRIPT_URL_HERE';

Commit and push as usual.

## 4. Test it
Open the live site, click **RSVP**, submit a test reply, and check the new
`RSVPs` tab in your sheet. Delete the test row afterwards.

## Good to know
- Only you can see the sheet. Don't share it with anyone you don't want reading
  guests' dietary details.
- If you ever edit `Code.gs`, use **Deploy > Manage deployments > Edit > New version**,
  otherwise the live URL keeps running the old code.
- Anyone who views the page source can see the URL, so someone could send fake
  rows. The hidden spam-trap field and length limits cover casual bots.
- Duplicate replies just create extra rows, as you asked.
