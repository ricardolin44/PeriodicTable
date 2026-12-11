# Periodic Table Explorer

An interactive periodic table that works the same on a phone, a tablet or a wide monitor. Recolour the table by any property, turn up the temperature to watch elements melt and boil, and open any element to see its properties, a photo and a 3D model of its atom.

**🔗 Live demo: [periodic-table-ochre.vercel.app](https://periodic-table-ochre.vercel.app/periodic-table)**

_Redesigned in 2026 with [Claude Code](https://claude.com/claude-code)._

![The table in dark mode on a desktop, with iron selected and its 3D atom in the side panel](docs/screenshot-desktop.png)

<p align="center">
  <img src="docs/screenshot-phone.png" width="300" alt="On a phone the table turns sideways, with the selected element pinned to the bottom of the screen">
  &nbsp;&nbsp;
  <img src="docs/screenshot-phone-sheet.png" width="300" alt="The details of copper in a bottom sheet on a phone, with its 3D atom">
</p>

## Features

- **Fits every screen.** The classic 18-column table on tablets and computers, sized to the space it has. On phones the table turns sideways so every element stays big enough to tap.
- **Colour by any property:** category, state of matter, electronegativity, density or year of discovery, each with its own key.
- **Temperature slider.** Drag from absolute zero to 6,000 K and watch elements melt and boil, in kelvin, Celsius or Fahrenheit.
- **Search and filter** by name, symbol or number, or highlight one category.
- **Element details.** A side panel on wide screens, a drawer on tablets and a bottom sheet on phones. Each shows:
  - a 3D Bohr model you can rotate
  - a summary and a credited photo
  - position, physical properties, electron data and discovery history
- **3D atoms** with the element's real numbers of protons, neutrons and electrons per shell. three.js loads only when an atom is about to appear, and the animation pauses off screen. Reduced-motion settings are respected.
- **Keyboard friendly.**

  | Key | Action |
  |---|---|
  | Arrow keys | Move between elements |
  | Home / End | First / last element in the row |
  | Enter | Open the focused element |
  | `/` | Jump to search |
  | Esc | Close the element details |

- **Light and dark themes**, following your system setting until you choose one.
- **Accessible.** Text meets WCAG AA contrast in both themes and every colour mode. Every control is labelled for screen readers and speech input. The pages pass an [axe](https://github.com/dequelabs/axe-core) audit.

## Getting started

### Prerequisites

- Node.js 18.17 or later
- npm 9 or later

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/ricardolin44/PeriodicTable.git
   cd PeriodicTable
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint:check` | Check the code with ESLint |
| `npm run format:check` | Check formatting with Prettier |

## JSON API

The element data is also served as JSON:

- `GET /api/elements` returns all 118 elements.
- `GET /api/elements?id=26` returns one element by atomic number.
- `GET /api/elements?id=Fe` returns one element by symbol or name, ignoring case.

## Project structure

```
src/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── periodic-table/page.tsx  # Full-screen table
│   ├── about/page.tsx           # About, how to read the table, credits
│   ├── api/elements/route.ts    # JSON API
│   ├── layout.tsx               # Fonts, theme script, metadata
│   └── globals.css              # Design tokens (light and dark) and table styles
├── components/
│   ├── explorer/                # The table: toolbar, cells, key, details panel and sheet
│   ├── atom/                    # 3D atom (React Three Fiber) and the 2D fallback
│   ├── home/                    # Landing page pieces
│   ├── layout/                  # Header and footer
│   └── theme/                   # Theme toggle
├── data/periodicTableData.json  # Element data
├── lib/                         # Element model, colour modes, formatting
└── types/                       # Types for the raw data
```

## Data and credits

- **Element data** comes from a public periodic-table dataset bundled with the app. Discovery years and the predicted values for the heaviest elements have been checked against Wikipedia. Values for elements from fermium on are predictions, since none has been made in a measurable amount.
- **Photos** come from [images-of-elements.com](https://images-of-elements.com) and [Wikimedia Commons](https://commons.wikimedia.org). Each is credited with its author and licence under the photo.

## Built with

- [Next.js 14](https://nextjs.org) (App Router) and React 18
- TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [three.js](https://threejs.org) with [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [Lucide](https://lucide.dev) icons

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

## License

This project is licensed under the MIT License.
