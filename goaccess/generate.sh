#!/usr/bin/env bash
set -euo pipefail

input="${1:-sample.access.log}"
output="${2:-report}"
image='docker.io/allinurl/goaccess@sha256:5f12eb26425ab6bc2e63a54f1c5246859ffae6bf3a958bb59df4ff4e42e308db'

test -r "$input"
mkdir -p "$output"
docker run --rm --network none -i "$image" \
    --no-global-config --no-progress --log-format=COMBINED -o html - \
    < "$input" > "$output/index.html"
docker run --rm --network none -i "$image" \
    --no-global-config --no-progress --log-format=COMBINED -o json - \
    < "$input" > "$output/stats.json"
