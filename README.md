# Sona Vorn | Portfolio V9

This is a complete static website. Extract the ZIP before opening it. The site includes its own JavaScript, styles, font, photos, social preview and public CV. It needs no build step, account, API keys or database.

## Preview

Open `index.html` in a modern browser. If the browser limits local files or fonts, run the following command from the extracted folder with Python 3 installed.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Visit [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Press Ctrl+C in the terminal to stop the server.

## What to try

- Select Network map on the skyline, then choose a device to jump to a section. Back to photo restores the portrait. The header photo and name return to the top.
- Open a project case study or lab note. Select Personal portfolio in More projects to see a larger screenshot of the homepage. The footer portrait links back to the top. Use Escape or the close button to return.
- In Selected work, hover, tap or focus a device in the Maorm Srae diagram to read how it was used. The three columns summarise the equipment by function. The drawing is conceptual and omits equipment locations, network addresses and private details. Select Read case study for the full story.
- In My journey, filter work and education or expand an individual entry. All includes a separate Next step for the internship search. Use the keyboard search to jump to a specific entry even if its group is filtered out.
- Select Recruiter view for a shorter version with minimal motion. Download CV opens the public PDF download.
- Try the four-step camera challenge in Cyber Lab. Its actions also update the network simulator. The terminal, quiz, Python and SQL examples run locally.
- Press Ctrl+K or Command+K to search for sections. The guide answers from a local FAQ.
- The site starts in dark mode unless a visitor previously selected light mode. The theme button remembers this choice. The mouse highlights borders without moving the text. Choose an effects level near the footer. Reduced motion and recruiter view take priority over this setting. The privacy panel clears the site's saved preferences.

## Hosting

Publish the contents of the extracted folder with `index.html` at the web root. Keep the entire `assets` directory and preserve filename case. Use `CNAME` for the existing sonavorn.me domain on GitHub Pages. For another domain, update the canonical and social links in the HTML and adjust or remove `CNAME`. The README is optional on the host.

Both photos are compressed WebP files with their original metadata removed. The header and footer reuse the skyline photo. The project preview uses homepage-desktop.jpg and homepage-mobile.jpg in assets/images. Its hero opacity is set to 65% by the --exposure value in assets/css/skyline.css. The skyline portrait also appears in the sharing image. Avoid publishing the original camera files. If replacing an older site, check whether original JPEGs or obsolete documents are still available at old URLs. The invitation preview remains the image supplied with V6. Confirm permission to display the people pictured before publishing it.

## Updating content

- Edit `index.html` for the profile, timeline, project cards and the seven project templates. Check the internship dates in the page metadata, CV and sharing image when they change.
- Edit the Maorm Srae project in `#maorm-srae` and `#case-cctv`. The diagram uses inline SVG. Its device descriptions are in the `data-info` attributes. The project and timeline layouts are in `assets/css/fieldwork.css`.
- Keep the FAQ in `assets/js/main.js` and terminal in `assets/js/lab.js` consistent with the page. The camera exercise and reader controls are in `assets/js/portfolio.js`.
- Replace `assets/docs/Sona-Vorn-Public-CV.pdf` with a public copy using the same name when necessary.
- The achievements panel includes a hidden certifications list. Once you earn a certification, add an entry to the list inside `#certifications`, remove the `hidden` attribute from its container, and add a public verification link if one is available. Use the format below with the actual details.

```html
<li><strong>Certificate name</strong><span>Issuer · Month and year awarded</span></li>
```

The DM Sans variable font is bundled under the SIL Open Font License in `assets/fonts/OFL.txt`. No remote font requests or tracking scripts are used.
