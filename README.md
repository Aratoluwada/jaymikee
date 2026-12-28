# JayMikee

Website for gospel artist JayMikee. Plain HTML, CSS and JavaScript with no build step. Vercel serves the folder as it is.

- `index.html`, `about.html`, `discography.html`, `videos.html`, `gallery.html`, `events.html`, `booking.html`, `privacy.html`, `terms.html`, `404.html`
- `css/site.css`: styles for every page (colours and fonts are at the top)
- `js/site.js`: menu, photo rows, videos, booking form, 3D record
- `js/config.js`: booking email
- `img/`, `img/covers/`: photos and album covers
- `fonts/`, `vendor/`: self-hosted fonts and Three.js

Preview with `python3 -m http.server`, then open http://localhost:8000. YouTube videos do not play from a file opened directly.

## Common changes

**Turn on the booking form.** Put the address in `bookingEmail` in `js/config.js`. Send one test enquiry, then click Activate in the email FormSubmit sends to that address. Until then, the form copies the enquiry for the visitor to send on Instagram.

**Visitor statistics.** The Sabilytics script is in the `<head>` of every page. Its `data-domain` must match the live address.

**Masterclass form.** The form on `events.html` is a preview that sends nothing. People register on the Google Form. The home page notice and the register buttons in the hero hide themselves on 24 January 2027 (`data-until`).

**Change the background music.** Put an MP3 in `audio/` and add a line to the `music` list in `js/config.js`. Songs play one after the other and loop. Compress songs to about 96 kbps first. Music starts as the site opens where the browser allows it. Otherwise it starts at the first tap, click or key press.

**Add or replace an album cover.** Save a square JPG (640 x 640 or larger) in `img/covers/`. If a cover file is missing, a gold sleeve with the album title shows instead.

**Change photos.** Replace a file in `img/`, or edit the list in `gallery.html`. Write each photo once per row; the script repeats it.

**Add a video.** Copy a line in the `vids` list and change the YouTube ID in the three places it appears.

**Use a custom domain.** Replace `https://jaymikee.vercel.app` in the HTML files, `sitemap.xml`, `robots.txt` and `llms.txt`.

## Confirm before launch

- Biography facts and dates, with JayMikee or his team
- Permission to use the photos
- Privacy policy and terms, with a legal adviser

## Licences

Bricolage Grotesque, Instrument Sans and Kaushan Script: SIL Open Font License. Three.js: MIT. Brand icons: Simple Icons (CC0).
