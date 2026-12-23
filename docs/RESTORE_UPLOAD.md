# Upload the original LIFEOS source ZIP

The restoration branch has a safe import workflow. It extracts the original project, excludes local secrets and build folders, installs dependencies, runs tests and builds the app. It commits the imported source to this restoration branch only if all checks pass.

## One-time upload

1. Open the [LIFEOS restoration branch](https://github.com/WreAckLes/LIFEOS/tree/restore/original-prototype-baseline-2026-12-23).
2. Choose **Add file → Upload files**.
3. Upload the original file named `lifeos-prototype-source.zip` into a folder named `restore-input`, so the repository path is exactly `restore-input/lifeos-prototype-source.zip`.
4. Commit the upload to `restore/original-prototype-baseline-2026-12-23`, not `main`.
5. Open **Actions → Import original LIFEOS prototype** and check the run.

The workflow removes the uploaded ZIP after extracting it. It will not copy a real `.env` file or any `node_modules` or `dist` folder into the repository. It runs `npm ci`, `npm test`, and `npm run build` before committing the imported source.

If the run fails, do not merge the branch into `main`. Review the Actions log and fix the reported issue first.
