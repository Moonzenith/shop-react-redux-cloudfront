# CloudX Task 5: reproduce the CSV import

The frontend runs locally. API Gateway, S3, the parser Lambda and CloudWatch run in AWS. The Vite middleware in `scripts/task5-import-smoke.cjs` is localhost-only and is not included in the production bundle. It uses an AWS CLI profile with `execute-api:Invoke` for the Task 5 route. An external reviewer needs their own authorized identity; a URL alone is not sufficient. Do not share AWS credentials or a presigned URL.

## Run from the storefront repository

Use Node 22, AWS CLI v2, curl with SigV4, dependencies from `npm ci`, and an already configured AWS CLI profile authorized for the lab. From the repository root:

```bash
CLOUDX_LAB_AWS_PROFILE=default VITE_CLOUDX_MOCKS=true \
  VITE_IMPORT_API_URL=/__lab \
  VITE_PRODUCTS_API_URL=https://nhpxt1dosj.execute-api.us-east-1.amazonaws.com \
  node scripts/task5-import-smoke.cjs
```

In another terminal create a fresh synthetic CSV:

```bash
file="/tmp/browser-smoke-$(date +%s).csv"
printf '%s\n' 'title,description,price,count' 'Browser smoke,"Dice, cards and chaos",20,0' > "$file"
printf '%s\n' "$file"
```

Open http://127.0.0.1:4173/admin/products (use the exact hostname and port), select the file and click **Upload file**. The app calls the same-origin proxy, which signs the GET to the deployed API. The browser then sends the raw CSV directly to S3. The selection clears after the PUT succeeds.

Verify the GET and PUT both return 200 in DevTools. Do not include request details in screenshots, because they expose the presigned URL. Then check the parser's logs for the exact filename and a row with description `Dice, cards and chaos` and count `'0'`:

```bash
aws logs tail /aws/lambda/cloudx-import-service-task5-importFileParser \
  --profile default --region us-east-1 --since 10m
```

If you use another profile, use it in the log command as well. Reading logs also requires access to the log group. The parser logs rows; it does not add them to the catalog. Stop the local server with Ctrl+C when done.
