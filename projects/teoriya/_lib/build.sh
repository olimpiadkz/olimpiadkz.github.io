#!/bin/sh
# sh _lib/build.sh 02-teneu  (NODE_PATH ішінде three, opentype, esbuild болуы керек)
cd "$(dirname "$0")/.." && "$NODE_PATH/.bin/esbuild" "$1/3d/scene.js" --bundle --minify --outfile="$1/3d/bundle.js" --log-level=warning
