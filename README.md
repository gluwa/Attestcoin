# Attestcoin (ATC)

ATC is the fee and bonding token of the Attestcoin Smart Contracts (ASC) on the Gluwa Creditcoin Network.

| | |
|---|---|
| Name / symbol | Attestcoin / ATC |
| Decimals | 18 |
| Supply | 10,000,000 ATC, minted once at deployment |
| Standards | ERC-20, Permit (EIP-2612), Burnable, Ethless (EIP-3009 style) |

## Token contract

`contracts/Attestcoin.sol`, with Hardhat tests in `test/` and Foundry tests in `contracts/test/`.

- **Fixed supply:** no mint function, so no inflation.
- **Burnable:** the primitive for fee burns and slash penalties.
- **Gasless payments:** Permit and Ethless transfer/receive/cancel let users sign off-chain while an Attestor or Relayer submits and pays gas.

Staking, fees, rewards, slashing and governance are enforced by the ASC contracts, not by this token.

## Who uses ATC

- **Attestors** attest to source chains (e.g. Ethereum), which powers *readability*, and threshold-sign outgoing Creditcoin messages.
- **Relayers** deliver attestor-signed messages to the destination chain's inbox contract. A Relayer may also be an Attestor.
- **Users** pay ATC for each cross-chain message and need no separate gas token.

## Fees

Readability is free in ATC: Attestors are paid from the Attestcoin treasury, and builders pay only normal CTC transaction costs.

Writability is paid in ATC:

| Fee | Paid to | For |
|---|---|---|
| Core fee | Attestors | Verifying and signing the message |
| Relay fee | Relayer | Delivering the message |
| Priority tip (optional) | Relayer | Faster delivery |

Once governance is active, fees are set in CTC and converted to ATC at a real-time average price, so costs stay stable as the ATC price moves.

## Operator earnings

1. **Attestation reward:** signing readability attestations.
2. **Core fee share:** signing a writability message.
3. **Relay fee:** delivering a writability message.
4. **Acknowledgment fee:** relayer delivery confirmation, when requested.

Earnings accrue as reward points and must be claimed, which prevents payout front-running.

## Staking and slashing

- Attestors bond at least **1,000 ATC**. The requirement doubles after each ejection (1,000, 2,000, 4,000, ...).
- Slashing burns part of the bond for provable offenses only:
  - signing conflicting messages for the same event;
  - signing data that contradicts on-chain data;
  - persistent non-participation.
- Whistleblowers reporting double-signing receive a share of the slashed tokens.

## Deflation

A percentage of every core fee is burned, as are slash penalties. Supply only decreases.

## Development

```bash
npm install
npx hardhat test
forge test
```

Deploy with `scripts/deployAttestcoin.js` (supply `10_000_000 * 10^18`).
