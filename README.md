# flagcentral

A catalogue of country and territory flags that you can explore by their characteristics.

- **Flags:** browse all 250, search by name, and narrow them down by colour, stripes, layout and symbols.
- **Random flag:** jump to a surprise.
- **Characteristics:** see what flags are made of, and which flags share each feature.

## Run it

You need Node 22.18 or later.

```
npm install
npm run dev
```

Other commands: `npm test`, `npm run lint` (checks code style), `npm run format` (fixes it), `npm run validate` (checks the flag data) and `npm run build` (type checks, then compiles to `dist/`).

Built with React, Vite, TypeScript and Tailwind CSS.

## Deploy it

Every push to `main` runs the checks and the build. If they pass, `.github/workflows/deploy.yml` creates or updates the Azure Static Web App described in `infra/main.bicep` (Free plan) and uploads the site. Pull requests only run the checks.

Connect Azure once, after the repository is on GitHub. You need the [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli).

```
az login
powershell -ExecutionPolicy Bypass -File infra\setup-azure.ps1 -Repository YOUR-USERNAME/flagcentral
```

Then add the four variables it prints to the repository, and run the workflow from the Actions tab. The site's address appears in the run's summary.

## Data

- `data/characteristics.json` describes every layout, colour and emblem.
- `data/flags.json` holds the tags for each flag.
- `public/flags/` holds the SVG images, named by ISO code.

### Tagging rules

- Stripes are counted only when they cross the whole field. Thin separating bands count.
- `colours` leaves out colours that appear only as detail inside an emblem or coat of arms.
- Things shown inside a coat of arms are tagged with `partOf`.
- Coats of arms are tagged by their main contents, not every small detail.
- Dark reds such as maroon count as red, and light blues count as blue.
- Proportions are height:width, taken from the image and rounded to a simple ratio.
- `kind` is `country`, `territory` or `other` (Antarctica and Western Sahara).
- `note` explains anything unusual, such as an image that shows a parent country's flag.

## Flag images

The SVGs come from [hampusborgos/country-flags](https://github.com/hampusborgos/country-flags), which sources them from Wikimedia Commons and describes them as public domain. Martinique's flag was drawn for this project. Some flags have separate legal limits on how they may be used.
