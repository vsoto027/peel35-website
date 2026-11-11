# PEEL35 website

Standalone static API marketing website. The root `index.html` and `marketing-assets/` directory are ready to publish as a static site; there is no build command or image-processing engine in this repository.

The visual examples are rendered output assets. The website page source in the PEEL35 workspace is `web-reference/api.html`, with `web-reference/scripts/build-api-pages.mjs` producing the deployable static files.

## Publish

For a static-hosting setup, publish this repository's root directory as the output directory with no build command. Preserve the `marketing-assets/` paths relative to `index.html`.
