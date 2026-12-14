# Cole Short personal site

Plain HTML, CSS and JS. No build step.

Files: index.html (content), styles.css, main.js.

## Add a YouTube video
In index.html find the `.video` divs and put the 11 character video ID in `data-yt-id`.

## Swap a gallery placeholder for a real photo
Put the image in `img/` and give the tile `style="--g:url(img/name.jpg) center/cover"`, then remove the PENDING badge.

## Redeploy
Hosted on GitHub Pages from the main branch root of Cdubbshort17/cdubbshort17.github.io.

    cd /workspace/cole-site && git add -A && git commit -m "update" && git push

Pages rebuilds automatically in about a minute.
