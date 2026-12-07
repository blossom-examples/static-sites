# GoAccess on Blossom Static Hosting

Generate an interactive report from a synthetic web access log. The included
report shows seven requests from three visitors and two 404s for `/old-guide`.

    bash generate.sh sample.access.log report

Deploy the `goaccess/report` subfolder with the Static Site build type.
To test an update at the same URL, switch the subfolder to
`goaccess/updated-report` and deploy again. That report has ten requests
and three 404s for `/old-guide`.

GoAccess can include visitor and request details from an access log.
Review generated reports and use Account access for private data.
