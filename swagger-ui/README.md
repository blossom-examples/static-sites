# Swagger UI on Blossom Static Hosting

Try a Swagger UI operation against a same-origin sample response.

    npm ci
    npm run build

Choose the Static Site build type, then open
`/#/Workshops/getWorkshop`. Choose **Try it out**, enter workshop
`104`, and select **Execute**. The **Server response** panel
shows HTTP 200 and `"checkIn": "open"`.

The sample response is a static JSON file. For your own API,
set `servers` in the OpenAPI definition to its real base URL.
If it uses a different origin, configure CORS on that API.
