# Mohamed Elrefaey - portfolio

Personal portfolio website of **Mohamed Elrefaey**, Flutter developer and IT support specialist in Banha, Egypt: mobile apps, web projects, Windows POS systems and e-menu work, with an animated intro, project cards, demo links and contact details.

- Live (GitHub Pages): https://mohamed-elrefaey.github.io/portfolio/
- Old host, still up: https://mohamedelrefaey.surge.sh

## How it is built

No framework and no build step. Open `index.html` and it works.

| File | What it holds |
| --- | --- |
| `index.html` | Every section and its copy (hero, about, journey, work, services, contact) |
| `styles.css` | Colours, typography, layout, responsive rules, animations |
| `app.js` | Scroll and reveal animations, the character/mascot behaviour, project carousels, language toggle |
| `assets/` | Project screenshots, logos, avatar, CV-related images |
| `assets/lenis.min.js` | Bundled smooth-scroll library (third-party, unmodified) |

## How to edit

1. Open the file you want on GitHub and click the pencil (Edit) icon.
2. Change the text or code and commit to `main`.
3. GitHub Pages republishes automatically in about a minute; refresh the live link.

Project entries, their titles, descriptions and links are in `index.html`; screenshots live in `assets/` and are referenced by path from the same file.

## Publishing

GitHub Pages serves the `main` branch root (`Settings -> Pages`). Any commit to `main` is live shortly after. The `surge.sh` copy is a separate deployment and is not updated by this repository.

## Notes

The repository is public and holds no keys, tokens or private data.
