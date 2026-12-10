# Periodic Table Explorer

An interactive periodic table web application built with Next.js, TypeScript, and Tailwind CSS. This application provides a beautiful and informative way to explore the elements of the periodic table.

**🔗 Live demo: [periodic-table-ochre.vercel.app](https://periodic-table-ochre.vercel.app/periodic-table)**

![Periodic Table Explorer screenshot](screenshot.png)

## Features

- Interactive periodic table with element cards
- Detailed element information in a modal view
- Responsive design that works on all devices
- Beautiful animations and transitions
- Comprehensive element data including atomic properties

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm 9.x or later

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

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Project Structure

```
periodic-table/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── elements/
│   │   │       └── route.ts
│   │   ├── periodic-table/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── data/
│   │   └── elements.ts
│   └── types/
│       └── element.ts
├── public/
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## Technologies Used

- Next.js 14
- TypeScript
- Tailwind CSS
- Three.js / React Three Fiber
- Framer Motion
- React

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.
