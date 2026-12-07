# Scalar API Reference

Render the sample Repair Cafe OpenAPI file with a pinned Scalar release.
The renderer, spec, and sample workshop response all come from the same
site.

Run `npm ci` and `npm run build` to produce the `dist/` directory.
Serve that directory locally or deploy this repository to Blossom with
`scalar-api-reference` as the subfolder and **Static Site** as the build
type.

Open **Get a workshop** and run the sample request for workshop `104`.
The site serves that example from a JSON file. Point your own OpenAPI
document at your API when you want clients to run live requests.
