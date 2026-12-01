# CURIOS

## About The Project

Curios is a joyful dice adventure set in the Belle Époque, centered on building line-ups through acquired effects and special dice. An encounter is a performance before a crowd rather than a fight: the player accumulates score over six turns while answering the crowd's requests.

The player starts with a dice pool of four d6s, holding at most eight dice. Each die (a "Curio") keeps its own upgrades, traits and condition, and can be upgraded along d4, d6, d8, d10 and d12.

The game vocabulary is defined in `CONTEXT.md`, and the design decisions are in `documentation/architecture-decision-record/`. Gameplay work items are tracked in `backlog/`.

### Built With

- TypeScript
- [Effect](https://effect.website/) and [Effect UI](https://ui.effect.website/)
- Vite
- Vitest
- Biome

## Getting Started

### Prerequisites

- Node.js and npm

### Installation

```sh
npm install
```

### Running

```sh
npm run dev         # run the interface with Vite
npm test            # run the tests once
npm run check       # lint and format with Biome
npm run typecheck   # type-check the code and the interface
npm run bot         # run the balance bot
```

## License

No license file is present in this repository.

## Contact

Dyrits - https://github.com/Dyrits
