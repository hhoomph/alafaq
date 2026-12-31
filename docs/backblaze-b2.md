# Backblaze B2 on Vercel

Use a dedicated **private** B2 bucket. All registered media is publicly readable
through the app. New private-mode PDFs marked premium require an administrator or
an ACTIVE subscription within its date range. Signed URLs are bearer links until
expiry. Existing public, bundled and external files are not protected retroactively.

1. In Backblaze B2, select a private bucket and copy its S3 endpoint. The region is
   the part between `s3.` and `.backblazeb2.com`. Do not include the bucket in the endpoint.
2. Under Application Keys, create a bucket-restricted read/write application key.
   Allow file deletion for failed-upload cleanup. Use the key ID and application
   key, not the master key. Store them only in server-side environment variables.
3. In Vercel, open Project Settings > Environment Variables. Set these for Production,
   replacing the example values, then deploy the updated code with those settings:

```dotenv
STORAGE_TYPE=s3
S3_BUCKET_VISIBILITY=private
S3_SIGNED_URL_EXPIRES=900
S3_ENDPOINT=https://s3.us-east-005.backblazeb2.com
S3_REGION=us-east-005
S3_BUCKET_NAME=your-private-bucket
S3_ACCESS_KEY=your-key-id
S3_SECRET_KEY=your-application-key
```

Keep `STORAGE_TYPE=local` for local development unless testing against B2.
Leave `S3_ENDPOINT` unset for AWS S3. No database migration is required.

## Browser access

In the bucket's custom CORS settings, add this B2 native-format rule for the S3
API, preserving any existing rules. Add the exact production custom domain or
`http://localhost:3000` to `allowedOrigins` if needed. Do not add trailing slashes.

```json
[
  {
    "corsRuleName": "alafaqFiles",
    "allowedOrigins": ["https://alafaq-omega.vercel.app"],
    "allowedOperations": ["s3_get", "s3_head", "s3_put"],
    "allowedHeaders": ["range", "if-range", "content-type", "x-amz-*"],
    "exposeHeaders": ["Accept-Ranges", "Content-Range", "Content-Length", "ETag"],
    "maxAgeSeconds": 3600
  }
]
```

Upload a small image and PDF through admin. Verify objects under `uploads/` and
`pdf/`, then open the published issue and turn pages. The PDF request should
return 200 or 206 with the site's `Access-Control-Allow-Origin` header.

## Large files

Private issue PDFs up to 4 MiB go through the authenticated issues endpoint, which
writes to B2 server-side. Larger PDFs (up to 50 MiB) and private media uploads
use a five-minute signed browser PUT. A working GET rule alone is insufficient:
allow `s3_put` with `content-type` for the admin origin in the rule above.
If registration fails,
the uploaded object may remain unreferenced. Check the bucket before retrying.
Local and public modes keep the original multipart upload flow.

Existing files are not migrated. Keep bundled files available for legacy URLs.
Re-upload any previously public files needing protection via the private flow
and retire their old public copies separately. Do not store signed URLs in the DB.
