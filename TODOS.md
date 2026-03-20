# TODOS

## Post-Hackathon Enhancements

### Real Solana/JPYC On-Chain Integration
- **What:** Replace mock settlement with real Solana devnet transaction (mint/transfer JPYC stablecoin)
- **Why:** Judges could click a real block explorer link and see the actual on-chain tx hash
- **Pros:** Massively more credible for crypto-aware audiences. Real proof, not simulated.
- **Cons:** Adds wallet setup, devnet SOL faucet, JPYC token program complexity. Network failures during demo.
- **Context:** Current design uses mock data with fake tx hashes. This upgrade would make the settlement layer real while keeping the same frontend UX.
- **Depends on:** Working demo with mock settlement first.
