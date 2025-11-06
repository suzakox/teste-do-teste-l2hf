
L2HF Craft Calculator — Standalone Vercel-ready (Alucard Themed)
================================================================

This is a frontend-only package that includes a built-in sample of Lineage II High-Five recipes.
It runs entirely in the browser and does not require any backend or database connection.

How it works:
- The app loads a default JSON `recipes_sample.json` with example recipes.
- You can replace the recipes by uploading your own JSON (array of recipe objects).
- The UI is dark and themed for Lineage II / Alucard style.

3-Click Deploy to Vercel (fastest):
1) Create a new GitHub repository and push the contents of the `frontend/` folder.
   - Or upload the folder as a new repo using GitHub UI.
2) On https://vercel.com click "New Project" → Import Git Repository → select your repo.
3) Set the project settings:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
4) Click "Deploy". After a minute, Vercel will give you a public URL like: https://your-project.vercel.app

If you prefer, you can also run locally:
- Install dependencies: `npm install`
- Run dev server: `npm run dev`
- Build: `npm run build` and `npm run preview` to preview production build.
