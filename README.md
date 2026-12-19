# Sona Vorn | IT & Cybersecurity Portfolio

[Visit sonavorn.me](https://sonavorn.me/) · [View my CV (PDF)](assets/docs/Sona-Vorn-Public-CV.pdf) · [Connect on LinkedIn](https://www.linkedin.com/in/sona-vorn/)

I’m an IT student at Griffith College in Brisbane. I spent more than three years installing CCTV systems and setting up networks in Cambodia. Now I’m learning how to secure the systems I used to install.

[![Portfolio V9 homepage with Sona Vorn against the Brisbane skyline at night](assets/images/homepage-desktop.jpg)](https://sonavorn.me/)

## Featured project · Maorm Srae Guest House & Café

This installation in Cambodia covered **45+ cameras, 2 routers and 4 Wi-Fi access points**.

- **Café** — I installed the cameras independently, set up the modem and main router, and connected a Ruijie access point over Ethernet for customer Wi-Fi.
- **Guest house** — I worked with a senior technician and the installation team. I configured a separate router and three access points to extend coverage for guests.
- **Ongoing support** — I used Hik-Partner Pro to resolve configuration issues remotely and visited the site to check equipment and cabling when needed.

[Explore the interactive diagram](https://sonavorn.me/#maorm-srae) to see what each device does. The illustration shows how the equipment works together while keeping exact locations and network addresses private.

## Try the Cyber Lab

A camera can respond to a ping while the recorder still has no usable footage. That’s why I check both live video and playback before closing a job. I turned that troubleshooting process into a [four-step camera challenge](https://sonavorn.me/#camera-challenge).

The lab runs entirely in the browser using simulated devices and sample data. You can also [test network connectivity](https://sonavorn.me/#network-demo), [search wildlife records](https://sonavorn.me/#python-demo) or [filter device records with SQL](https://sonavorn.me/#sql-demo).

## How I built V9

The site uses **HTML, CSS, vanilla JavaScript and inline SVG**. It supports keyboard navigation, reduced motion, light and dark themes, and a shorter recruiter view. [My Journey](https://sonavorn.me/#experience) brings together my work experience, education and internship goals.

### How I used ChatGPT

I chose the projects, described my work in Cambodia and guided the design of the site. OpenAI’s **ChatGPT** helped me write and debug the code, build the interactive equipment diagram, test the layout on desktop and mobile, and draft the project descriptions and this README.

The portfolio guide uses predefined answers stored in the repository. It runs locally without sending questions to ChatGPT or any other external service.

## Run locally

From the folder containing `index.html`, start a local server with Python 3.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/>. The site requires no build step, package installation or API keys.

<details>
<summary>Repository structure and GitHub Pages deployment</summary>

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Page content, project case studies and SVG diagrams |
| [assets/css/](assets/css/) | Responsive layouts, themes and visual effects |
| [assets/js/](assets/js/) | Cyber Lab, project interactions, search and portfolio guide |
| [assets/images/](assets/images/) | Portraits and project previews |
| [assets/docs/](assets/docs/) | Public CV |
| [assets/fonts/](assets/fonts/) | Locally hosted DM Sans and its [SIL Open Font License](assets/fonts/OFL.txt) |
| [CNAME](CNAME) | Custom domain for GitHub Pages |

To deploy with GitHub Pages, select the root of the publishing branch as the source. Keep `index.html`, `assets/` and `CNAME` together at that level. The custom domain is `sonavorn.me`.

</details>
