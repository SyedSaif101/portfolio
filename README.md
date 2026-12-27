# Syed Saif Gillani — Portfolio

A personal portfolio built with React and Vite, presenting my projects, research, technical interests, certifications, and experience through a dark, science-inspired visual design.

**Live Website:** [syedsaif101.github.io/portfolio](https://syedsaif101.github.io/portfolio/)  
**Repository:** [github.com/SyedSaif101/portfolio](https://github.com/SyedSaif101/portfolio)

## Technology Stack

- **React 19** — component-based frontend architecture.
- **Vite** — development server and production build tooling.
- **JavaScript** — application logic and interactivity.
- **Plain CSS** — one stylesheet, `src/index.css`, with the colours at the top.
- **WebGL, no library** — `src/particles.js` draws 15,955 particles and moves them between scenes.

## UI Components and Design

- **Particle scenes:** a quasar, a real SDSS spectrum, a neural network, a galaxy, a padlock, gears and a wave. They react to scrolling and to the pointer.
- **Content:** projects and certificates live in `src/content.js`.
- **Reduced-motion support:** Animations account for the user's `prefers-reduced-motion` setting.

## Features

- Responsive portfolio layout for desktop and mobile.
- Research, projects, skills, certifications, and experience sections.
- Animated hero section and scroll-triggered content reveals.
- Interactive project cards and visual components.
- Access to project documentation and PDF reports.
- Production deployment through GitHub Pages and GitHub Actions.

## Changing the Content

| To change | Edit |
| --- | --- |
| Projects, tools, report links | `projects` in `src/content.js` |
| Certificates | `certificates` in `src/content.js` (a new month also goes in `MONTHS` in `src/App.jsx`) |
| CGPA, About text, headline, email, LinkedIn | `src/App.jsx` |
| Colours | the top of `src/index.css` |
| Particle shapes and speed | `scenes` in `src/particles.js` |
| A new PDF report | put it in `public/reports/`, then set `href: "reports/Name.pdf"` on the project |

Every push to `main` rebuilds and updates the live site.

## Project Reports

PDF reports are included in `public/reports/` and served through the portfolio website.

Available reports:

- `Internship_SARL.pdf`
- `Hackathon_Report.pdf`
- `Asymmetric_Encryption_to_Sign_and_Verify_Data.pdf`
- `Security_Infrastructure_Design.pdf`
- `Linux_Shell_Scripting.pdf`

These documents are publicly accessible as part of the deployed portfolio.

## Run Locally

**Requirements:** Node.js 20 or newer and npm.

Clone the repository:

```bash
git clone https://github.com/SyedSaif101/portfolio.git
```

Navigate into the project directory:

```bash
cd portfolio
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will provide a local URL in the terminal.

## Production Build

Generate an optimized production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The generated website is written to the `dist/` directory.

## Deployment

The portfolio is deployed using **GitHub Pages** with **GitHub Actions**.

The deployment workflow installs dependencies, builds the React application, and publishes the generated `dist/` directory.

## Project Structure

```text
portfolio/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   └── reports/
├── src/
│   ├── components/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Documentation

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/guide/)
- [Motion Documentation](https://motion.dev/docs)

---

© 2026 Syed Saif Gillani
