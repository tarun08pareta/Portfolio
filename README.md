# Tarun Pareta · Software Developer

A static portfolio built with HTML, CSS and JavaScript. Open [index.html](index.html) directly or serve this folder with a local static server. No build or package installation is required. For clipboard support, use localhost or HTTPS.

## What changed

| Original issue | Design decision |
| --- | --- |
| The student introduction and changing job title obscured current experience. | A stable heading identifies Tarun as a software developer. The introduction separates professional Angular experience from ongoing Java backend work. |
| Projects had no destination and the skills section used placeholder text and percentage bars. | The notification engine leads with implementation details and two code links. Celebigo describes specific client contributions. Skills are grouped by use. |
| Justified paragraphs, small type, mixed gradients and moving controls made scanning difficult. | Left-aligned copy, responsive headings, one warm accent and a motion preference keep the layout readable. |
| The form had no delivery endpoint. Social links included placeholders. | Direct email, clipboard support, GitHub and LinkedIn give visitors working contact options without server-side code. |
| Several external libraries supported unused features. | Plain JavaScript handles interactions. The technology strip and skills use Devicon classes with a small local font for offline use. |

## Maintain the site

- Edit the text, links, dates and metadata in `index.html`. Update the experience duration when the employment timeline changes.
- Change the dark palette and spacing in `style.css`. The header, sections and footer share a 1,360px maximum content width. The project walkthrough has its own rules in `project.css`.
- `script.js` handles navigation, clipboard feedback and the footer year.
- The brand colors in `style.css` are shared by icons and hover states. Each skill uses a `data-brand` attribute and an icon alongside its visible label.
- Replace `Resume-Tarun Pareta.pdf` in place to preserve the résumé link, or update the href if its name changes.
- Publish the two CSS files, HTML, JavaScript, PDF, `assets/` and `images/tarun.webp` with the same relative paths. The ZIP in `dist/` is a snapshot. Regenerate it after edits or publish the listed source files directly.

## Before sharing

Confirm the LinkedIn URL in a signed-out browser. Check that the Celebigo development URL is approved for public use. Once a permanent public URL is available, add a canonical URL and an absolute Open Graph image URL.

## Assets

Inter and Manrope are distributed with their SIL Open Font Licenses under `assets/fonts/`. The Angular, TypeScript, Tailwind CSS, Spring Boot, PostgreSQL and GitHub icons come from Simple Icons under CC0. Brand names and marks belong to their owners. The LinkedIn icon and portrait come from the original portfolio.

The [Devicon](https://devicon.dev/) stylesheet is loaded from jsDelivr. The 25 glyphs used by this page are bundled in `assets/fonts/devicon-subset.woff2` with the MIT license. The low-priority rules in `style.css` supply the matching code points when offline. Update both the subset and the fallback rules together when adding new icons. The Spring Boot mark uses the existing Simple Icons SVG. Responsive design and REST APIs use generic device and code symbols.
