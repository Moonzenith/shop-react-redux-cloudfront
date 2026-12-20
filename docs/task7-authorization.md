# Task 7 frontend

The catalog importer retrieves its Basic token from localStorage and uses it only on the GET request to the Task 7 import API. The upload to the presigned S3 URL carries Content-Type, not Authorization. Missing token, 401, 403 and other failures show alerts; successful PUT clears the selection and shows a success alert.

## Preview

Use Node 22 and the environment variables below. To test, use the instructions in the backend repository's [Task 7 smoke guide](https://github.com/Moonzenith/cloudx-product-service/blob/task-7/docs/task7-authorization-smoke.md). The publicly specified fixture password is only for local tests. Never store real lab credentials in the repository or build.

## Isolated CloudFront deployment

From the frontend repository, build with its own base path and sync solely to the existing bucket's task7 prefix:

```bash
TASK7_DIST=$(mktemp -d /tmp/cloudx-task7-build-XXXXXX)
VITE_CLOUDX_MOCKS=true \
VITE_PRODUCTS_API_URL=https://kyi92aktd6.execute-api.us-east-1.amazonaws.com \
VITE_IMPORT_API_URL=https://4ivt40gq78.execute-api.us-east-1.amazonaws.com/task7 \
npm run build -- --base=/task7/ --outDir "$TASK7_DIST" &&
test -f "$TASK7_DIST/index.html" &&
test -f "$TASK7_DIST/mockServiceWorker.js" &&
aws s3 sync "$TASK7_DIST/" s3://infrastack-bucket83908e77-msi6osc1xwmw/task7/ \
  --profile default --region us-east-1 --dryrun
```

Check the dry run; then run the same sync without `--dryrun` (do not use `--delete`) followed by an invalidation scoped to this prefix:

```bash
[[ "$TASK7_DIST" == /tmp/cloudx-task7-build-* ]] &&
test -f "$TASK7_DIST/index.html" &&
aws s3 sync "$TASK7_DIST/" s3://infrastack-bucket83908e77-msi6osc1xwmw/task7/ \
  --profile default --region us-east-1 &&
aws cloudfront create-invalidation --distribution-id E23B4PKPVF3UA6 \
  --paths '/task7/*' --profile default --no-cli-pager
```

Target URL (after deployment): https://dc8qooyhbilib.cloudfront.net/task7/index.html#/admin/products

The admin UI retains mocked functionality outside this exercise; the CSV import and product catalog use their real AWS endpoints. The isolated path preserves the earlier deployments. Never publish the lab password. The localStorage token is set interactively for this lab; remove it when done.
