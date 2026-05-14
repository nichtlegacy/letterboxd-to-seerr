<div align="center">

# Letterboxd to Seerr

Open the matching movie in Seerr directly from any Letterboxd film page.

<img src="./docs/screenshot.png" alt="Letterboxd to Seerr screenshot" height="750" />

</div>

## Overview

This Tampermonkey userscript adds a native-looking `Open in Seerr` entry to the Letterboxd action panel.

It reads Letterboxd's TMDB metadata from the current film page and builds the matching Seerr URL automatically.

Example:

- Letterboxd: `data-tmdb-type="movie"`
- Letterboxd: `data-tmdb-id="1850"`
- Seerr: `https://seerr.example.com/movie/1850`

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Create a new userscript.
3. Paste the contents of [`letterboxd-to-seerr.user.js`](./letterboxd-to-seerr.user.js).
4. Save the script.

## Configuration

1. Open any Letterboxd film page.
2. Open the Tampermonkey menu.
3. Run `Set Seerr URL`.
4. Enter your Seerr base URL, for example `https://seerr.yourdomain.com`.

If you want to go back to the shipped default, run `Reset Seerr URL`.

## Notes

- The default URL in the script is intentionally only an example: `https://seerr.example.com`
- The script currently targets `https://letterboxd.com/film/*`
- If Letterboxd does not expose a TMDB ID for a page, no Seerr link is shown
