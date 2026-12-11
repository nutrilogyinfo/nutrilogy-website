# Nutrilogy website

Source of the Nutrilogy website, [nutrilogy.info](https://nutrilogy.info). English only.

Nutrilogy is an AI clinical nutritionist with a live dietitian. The site explains how it works, the AI team, who it is for, safety, and how to get in touch. Nutrilogy is in development, with early access open.

## Technology

A static website: plain HTML, CSS and JavaScript. There is no build step, no framework and no server code.

- Fonts (Bricolage Grotesque and Instrument Sans) are self-hosted as WOFF2 files.
- No cookies, no analytics, no trackers and no third-party code.
- The contact form does not send anything. It prepares an email in the visitor's own mail app.

## Structure

```
index.html              Home
how-it-works/           How it works
ai-team/                The ten AI agents
who-its-for/            Who Nutrilogy is for
safety/                 Safety
about/                  About and roadmap
contact/                Contact form (prepares an email)
privacy/                Privacy policy
legal/                  Legal notice
404.html                Not found page
assets/                 CSS, JavaScript, brand images, fonts, social images
robots.txt, sitemap.xml, site.webmanifest
```

Every page is in English, so there are no language folders.

## View it locally

```
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Run the command from the folder that contains `index.html`.

## Licence

All rights reserved. See [LICENSE](LICENSE). The self-hosted fonts in `assets/fonts` are third-party typefaces under the SIL Open Font License 1.1 and keep their own licence.

## Contact

[info@nutrilogy.info](mailto:info@nutrilogy.info)
