# Mermaid Live Editor on Blossom Static Hosting

This example fetches the compiled editor files from the pinned official
Mermaid Live Editor image. It verifies the asset layer's digest, preserves
the editor and viewer routes, and builds the site's `dist` directory.

    npm ci
    npm run build

On Blossom, choose the Static Site build type and the
`mermaid-live-editor` subfolder. A shared Mermaid link includes the diagram
in its URL fragment. Keep any diagrams you share suitable for their audience.

[Mermaid Live Editor](https://github.com/mermaid-js/mermaid-live-editor)
