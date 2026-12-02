# Adding photos to the school website

A guide for Universal High School Kisaasi staff. No technical knowledge needed.

## What you need

- A computer or phone with internet
- The school's **GitHub** login (ask the website developer to create it and give it access, once)
- The website address: `https://ignatiusari.github.io/universal-high-kisaasi-website/`

## 1. Make the photo smaller first

Big phone photos (3 to 8 MB) make the website slow on mobile data. Keep each photo **under 500 KB**:

- **Easiest:** send the photo to yourself on WhatsApp (as a normal photo, not as a document), then save the received copy. WhatsApp shrinks it for you.
- **Or:** open [squoosh.app](https://squoosh.app), drop the photo in, set width to **1600**, download.

Use landscape (sideways) photos where you can. They fill the gallery best.

## 2. Log in

1. Go to the website address followed by **admin/**: `https://ignatiusari.github.io/universal-high-kisaasi-website/admin/` (the developer must switch this page on first; until then use "Without /admin" below)
2. Click **Login with GitHub** and sign in with the school's GitHub account.

## 3. Add a photo

1. Click **Gallery**, then **Gallery photos**.
2. Click **Add photo**. A new empty photo appears at the top.
3. **Photo:** click **Choose an image → Upload**, pick your photo, then **Choose selected**.
4. **Caption:** a short title shown on the photo, for example *Sports day 2026*.
5. **Description:** one sentence saying what is in the photo, for example *Students running a relay race on the school field*. Blind visitors' phones read this aloud, and Google uses it.
6. **Show in section:** where it appears on the Gallery page. *Latest photos* puts it at the top.
7. Click **Publish → Publish now** at the top of the page.

The photo appears on the website within **1 to 2 minutes**. Refresh the Gallery page to see it.

## Without /admin (works today)

1. Sign in at [github.com](https://github.com) with the school's GitHub account and open the website repository.
2. Open the **images** folder, then **uploads**. Click **Add file → Upload files**, drop in your (smaller) photo, and click **Commit changes**. Use a simple file name without spaces, for example `sports-day-2026.jpg`.
3. Go back to the repository, open **data → gallery.json** and click the ✏️ pencil (Edit).
4. Add your photo inside the square brackets `[ ]`, exactly like this (put a comma between photos):

```json
{
  "photos": [
    {
      "image": "images/uploads/sports-day-2026.jpg",
      "caption": "Sports day 2026",
      "alt": "Students running a relay race on the school field",
      "section": "latest"
    }
  ]
}
```

5. Click **Commit changes**. The photo appears on the Gallery page within 1 to 2 minutes.

`section` can be `latest`, `campus`, `classrooms` or `activities`.

## Remove or change a photo

In /admin: open **Gallery photos**, click a photo in the list to open it, change the fields or click the **🗑 / Delete** button next to it, then **Publish**. Without /admin: edit or delete its entry in `data/gallery.json` on github.com.

## Please

- Only upload photos the school has permission to use. Ask before posting clear photos of individual students' faces.
- Do not upload documents, fee slips or anything private.
- If something goes wrong, nothing is lost: every change is saved in the website's history. Contact the website developer.

School contacts on the website: **0779 638 544** (main office) and **0706 136 528** (admin), both for calls and WhatsApp.
