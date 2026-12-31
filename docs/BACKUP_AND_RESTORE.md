# Backup and restore

## What you should know first

Supabase makes **no backup you can use on the free plan**. If something is deleted, or the project is lost, only your own copy helps. So make one every month, and before every larger change.

| What                                                | Where it is                        | Backup                                             |
| --------------------------------------------------- | ---------------------------------- | -------------------------------------------------- |
| Products, texts, settings, questions, **enquiries** | Supabase database                  | Step 1 below                                       |
| Photos added in the panel                           | Supabase storage, folder `catalog` | Step 2 below. A database backup does not hold them |
| Photos that came with the website, and the code     | GitHub                             | GitHub keeps every version                         |
| Private settings (keys)                             | The host, and `.env.local`         | A password manager. Never in GitHub or an email    |
| Your login                                          | Supabase                           | Not needed. A new one takes two minutes            |

With **Supabase Pro** ($25 a month) there is a backup every day, kept for 7 days, and the project is never paused. It is worth it as soon as losing a month of enquiries would hurt. Photos are not in those backups either.

A free project is also **paused when it is hardly used for 7 days**. Supabase sends an email about a week before. Nothing is lost: open [supabase.com/dashboard](https://supabase.com/dashboard), choose the project and press **Resume project**. This works for 1 year. A website that is online and watched every 5 minutes uses the database enough.

## Every month: make a backup (10 minutes, Windows)

### Once: prepare

1. Install PostgreSQL from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/). Choose version 17 or newer, and in the list of parts tick only **Command Line Tools**.
2. Make a folder `Documents\website-backup`.
3. In Supabase, open the project and press **Connect** at the top. Copy the address under **Session pooler**. It looks like `postgresql://postgres.PROJECT:[YOUR-PASSWORD]@aws-1-ap-south-1.pooler.supabase.com:5432/postgres`. Take `:[YOUR-PASSWORD]` out of it. Then the password is asked for, and is not saved anywhere.
4. The database password is the one from the day the project was made. If it is lost: **Project Settings > Database > Reset database password**. The website does not use it, so nothing breaks.

### Step 1: the database

Open the folder, click the address bar, type `cmd` and press Enter. Paste this on one line, with your own address and today's date in the name:

```
"C:\Program Files\PostgreSQL\17\bin\pg_dump.exe" "YOUR-ADDRESS" --data-only --column-inserts --schema=public --exclude-table=public.admin_users --file=data-2027-01-31.sql
```

It asks for the password (nothing shows while you type). It only reads: it changes nothing on the website.

**Check it:** open the file in Notepad. Press Ctrl+F and look for the name of one of your products and for the name of the last person who sent an enquiry. Both must be there.

### Step 2: the photos

In the same folder, type `powershell` in the address bar and paste this, with the name of today's file. It reads the addresses of the photos from the backup and saves them in a folder `photos`:

```powershell
$file = "data-2027-01-31.sql"
New-Item -ItemType Directory -Force photos | Out-Null
Select-String -Path $file -Pattern 'https://[^"]+/storage/v1/object/public/catalog/uploads/([^"]+)' -AllMatches |
  ForEach-Object { $_.Matches } | Sort-Object Value -Unique |
  ForEach-Object { Invoke-WebRequest $_.Value -UseBasicParsing -OutFile ("photos\" + $_.Groups[1].Value) }
(Get-ChildItem photos).Count
```

**Check it:** the last line is the number of photos. Open two of them.

### Step 3: keep it safe

- Keep it in two places, for example on your computer and on a USB stick or in your own private cloud folder.
- The file holds names and phone numbers of customers. Never send it by email, and never put it in GitHub.
- Keep the last 12. Delete older ones.

## One text is wrong: bring back the old words

This is the usual case, and it needs no restore.

1. Open the last backup in Notepad and look for the name of the product, service or question.
2. Copy the old text.
3. Paste it into the form in the panel, and press **Save changes**.

Right after a change it is even easier: many messages in the panel have **Undo**.

## An item was deleted

1. Look for it in the backup, as above. It is one line that starts with `INSERT INTO public.products` (or `services`, `projects`, `clients`, `faqs`, `blog_posts`, `enquiries`).
2. Copy that whole line. Some texts run over several lines: it ends with `);`.
3. In Supabase, open **SQL Editor**, paste it and press **Run**. It is on the website within 5 minutes, or at once after you save anything in the panel.

If its photos were deleted with it, add them again in the panel from the folder `photos`.

## Everything is lost: a new project (about 1 hour, for a developer)

1. Make a new Supabase project in Mumbai.
2. In its **SQL Editor**, run `supabase/1_schema.sql` and `supabase/2_storage.sql`. **Do not run `3_seed.sql`**: your backup takes its place.
3. Put the data back. The address is the Session pooler address of the **new** project:

   ```
   "C:\Program Files\PostgreSQL\17\bin\psql.exe" "NEW-ADDRESS" --single-transaction --set ON_ERROR_STOP=1 --file=data-2027-01-31.sql
   ```

   It either puts back everything or, after a mistake, nothing at all.

4. In **Storage**, open `catalog`, make a folder `uploads` and add all files from your folder `photos`. Keep their names.
5. The texts still point to the photos of the old project. In the **SQL Editor**, run this with the two project names filled in (the part before `.supabase.co`):

   ```sql
   do $$
   declare
     old_host text := 'https://OLD.supabase.co/';
     new_host text := 'https://NEW.supabase.co/';
     place text[];
   begin
     foreach place slice 1 in array array[
       ['products', 'images'], ['product_models', 'images'], ['services', 'images'], ['projects', 'image'],
       ['clients', 'logo'], ['blog_posts', 'image'], ['blog_posts', 'share_image'],
       ['page_seo', 'share_image'], ['site_settings', 'share_image']
     ] loop
       execute format(
         'update public.%1$I set %2$I = replace(%2$I::text, $1, $2)::jsonb where strpos(%2$I::text, $1) > 0',
         place[1], place[2]
       ) using old_host, new_host;
     end loop;
     -- Photos inside the texts of the blog.
     update public.blog_posts set body = replace(body, old_host, new_host) where strpos(body, old_host) > 0;
   end;
   $$;
   ```

6. Make your login: steps 3, 4 and 5 of section 3 in `README.md`.
7. Put the new `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` at the host and build again.

**Check it:** the homepage, one product with its photos, the number of enquiries in the panel, and one new test enquiry.

## A new version of the website has a mistake

This has nothing to do with the database. See "Going back" in `docs/DEPLOYMENT_CHECKLIST.md`.

## What was tried, and what was not

Tried on 28 December 2026 on a test computer, with PostgreSQL 16 and made-up enquiries: the backup command, putting everything back into an empty database (13 tables, 250 enquiries, every row the same as before), the change of the photo addresses, and putting back one deleted question.

Not tried: the same with the real Supabase project, the commands on a Windows computer, and uploading the photos again. Do the backup once together with your developer before the website goes online, and have it put back into a second, empty Supabase project.
