# Deploying GAJANANA

This is a TanStack Start SSR app with Nitro. Use the project root containing package.json. Keep the existing repository and local environment files. For the smallest update, copy nitro.config.ts (new), src/lib/supabase-public-config.ts and .gitignore from this archive over the matching paths in the uploaded version. Review any newer edits before replacing files.

## Windows PowerShell

Use Node 24 and npm, as tested. The repository also contains a Bun lockfile. Set the host install command to npm ci to use the tested package-lock.json.

```powershell
npm ci
npm test
$env:NITRO_PRESET = "vercel"
npm run build
Remove-Item Env:NITRO_PRESET
git add nitro.config.ts src/lib/supabase-public-config.ts .gitignore
git diff --cached --stat
git commit -m "Bundle server dependencies with Nitro for deployment"
git push origin main
```

Use the branch connected to production if different. Check that the staged list includes the new Nitro file and no private files.

## Vercel

Keep the existing TanStack Start setup. Use npm ci and npm run build. Leave the output directory override off. Set NITRO_PRESET to vercel in production if the host does not select it automatically. The tested output is .vercel/output. Deploy the new commit and check its commit ID. If necessary, redeploy that commit without the build cache.

## Cloudflare Workers

Use NITRO_PRESET=cloudflare-module as a build variable and npm run build. Nitro generates .output/server/wrangler.json with assets and nodejs_compat. Check the Worker name before publishing. Replace YOUR_WORKER_NAME with the exact existing name and run from the root.

```powershell
npx wrangler deploy --config .output/server/wrangler.json --name YOUR_WORKER_NAME --keep-vars
```

## Supabase and verification

Keep VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY at build time and SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY at runtime, pointing to the same project. Keep private keys out of VITE_ variables and Git. Check the home page, a product, and sign-in on the deployed URL. If there is another 500, check the first exception on the new deployment.

The original function failed when separated from its traced packages. The corrected builds render the home page in isolated local Node tests with mocked Supabase data. Live data, authentication, payments and host runtimes require separate verification.
