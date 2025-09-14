# Repository Guidelines

## Project Structure & Module Organization
- `contracts/interfaces/`: Solidity interfaces used by scripts (e.g., `IWeth`, `ILendingPool`).
- `scripts/`: Hardhat scripts. Key flows live in `getWeth.js` and `aaveBorrow.js` (expects a mainnet fork).
- `deploy/`: Reserved for `hardhat-deploy` scripts (none yet).
- `test/`: Add Mocha/Chai tests here (currently empty).
- `hardhat.config.js`: Network config, mainnet forking, Solidity compilers, plugins.
- Generated: `artifacts/`, `cache/`. Do not edit; safe to delete via `npx hardhat clean`.

## Build, Test, and Development Commands
- Compile: `npx hardhat compile`
- Run mainnet‑fork script: `npx hardhat run scripts/aaveBorrow.js --network hardhat`
- Utilities: `npx hardhat run scripts/getWeth.js --network hardhat`
- Clean build outputs: `npx hardhat clean`
- Lint Solidity: `yarn lint` (auto‑fix: `yarn lint:fix`)
- Format code: `yarn format`
- Unit tests: `npx hardhat test` (coverage: `npx hardhat coverage`)
- Gas reporting: `REPORT_GAS=true npx hardhat test` (writes `gas-report.txt`)

## Coding Style & Naming Conventions
- Prettier config: 4‑space indent, no semicolons, double quotes; max line 100.
- Solidity: one contract/interface per file, `PascalCase.sol`; interfaces under `contracts/interfaces/`.
- JavaScript: camelCase functions, `kebab-case.js` or descriptive file names in `scripts/`.
- Use `solhint` for Solidity best practices before opening a PR.

## Testing Guidelines
- Place tests in `test/` with names like `myFeature.test.js`.
- Use Hardhat + Mocha/Chai (`ethers` for interactions). Prefer deterministic unit tests over forked E2E unless necessary.
- Aim for meaningful coverage; run `npx hardhat coverage` locally before PRs touching core flows.

## Commit & Pull Request Guidelines
- Commits: follow Conventional Commits, e.g., `feat(scripts): add Aave borrow flow`, `fix(config): correct fork URL`.
- PRs: include a clear description, steps to reproduce/run (commands and expected output), linked issues, and any relevant logs or screenshots.
- CI hygiene: run compile, lint, and tests locally; do not commit `artifacts/`, `cache/`, or secrets.

## Security & Configuration Tips
- Never commit secrets. Use `.env` with `MAINNET_RPC_URL`, `SEPOLIA_RPC_URL`, `PRIVATE_KEY`, `ETHERSCAN_API_KEY` as needed.
- The default `hardhat` network forks mainnet; ensure `MAINNET_RPC_URL` is set. If switching networks, verify on‑chain addresses (Aave/Chainlink differ by network).
