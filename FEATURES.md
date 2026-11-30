# Attestcoin Token Features

## Standards Implemented

Attestcoin (ATC) is an ERC-20 token extended with three additional capabilities: gasless authorized transfers (ERC-3009 extension), gasless approvals (ERC20Permit), and token burning.

---

## ERC-20

The base token standard on EVM-compatible chains.

- Standard `transfer`, `transferFrom`, `approve`, `allowance` interface
- Compatible with all ERC-20 wallets, DEXes, and DeFi infrastructure
- Include ERC-3009, ERC20Permit, and Burnable extensions

---

## ERC-3009 Extension — Transfer With Authorization

**Interface:** `transferWithAuthorization(from, to, value, validAfter, validBefore, nonce, v, r, s)`

**Cancellation Interface:** `cancelAuthorization(authorizer, nonce, v, r, s)`

ERC-3009 is an extension on top of ERC-20 that allows token transfers authorized by an off-chain signature rather than an on-chain `approve` + `transferFrom` call pair.

### Key Features

| Property | Detail |
|----------|--------|
| Signature scheme | EIP-712 typed structured data |
| Nonce type | Random (not sequential) — each authorization uses a unique nonce |
| Expiry | `validAfter` and `validBefore` bound the authorization window |
| Replay protection | Nonces are consumed on use and cannot be reused |
| Cancellation | Authorizer can invalidate a pending authorization before it is executed |

- **Gasless UX:** A relayer or attestor can submit the transfer on behalf of the user; the user only signs off-chain.
- **Delegated payments:** Users can pre-authorize writability fee payments without an extra approval transaction.
- **Atomic composability:** Transfer authorization can be bundled into a single transaction with the writability operation.
- **Revocable authorizations:** If a signed request is not yet submitted or approved, the authorizer calls `cancelAuthorization` to consume the nonce and permanently block execution of that outbound request.

---

## ERC20Permit — Gasless Approvals (EIP-2612)

**Interface:** `permit(owner, spender, value, deadline, v, r, s)`

ERC20Permit allows an `approve` to be executed via an off-chain signature instead of an on-chain transaction.

### Key Features

| Property | Detail |
|----------|--------|
| Signature scheme | EIP-712 typed structured data |
| Nonce type | Sequential per address |
| Expiry | `deadline` timestamp after which the permit is invalid |
| Effect | Sets `allowance[owner][spender] = value` without a gas-paying transaction from `owner` |

- **Single-transaction approval + spend:** Users can approve and pay writability fees in one transaction submitted by a relayer.
- **Better onboarding:** New users do not need ETH/native gas to approve the protocol contract before their first writability request.
- **Standard tooling:** Widely supported by Permit2, Uniswap, and major wallet UIs.

---

## Burnable

**Interface:** `burn(amount)` / `burnFrom(account, amount)`

Allows any token holder to permanently destroy their own ATC tokens, reducing the total supply.

### Key Features

| Property | Detail |
|----------|--------|
| Caller | Any token holder may burn their own balance |
| `burnFrom` | Burns from another address using an existing allowance |
| Effect | Decreases `totalSupply` permanently; tokens cannot be recovered |

- **Deflationary pressure:** Burned tokens reduce circulating supply, benefiting remaining holders.
- **Protocol sink:** Can be used as a fee-destruction mechanism — a portion of writability fees may be burned rather than distributed.
- **Holder control:** Individual holders retain the right to voluntarily reduce their own position.

---

## Interface Summary

| Feature | Type | Purpose | Nonce Model | Expiry Field |
|---------|------|---------|-------------|--------------|
| ERC-20 | Base standard | Transfers and approvals | — | — |
| ERC-3009 | Extension | Authorized transfers via signature | Random | `validAfter` / `validBefore` |
| ERC20Permit (EIP-2612) | Extension | Gasless approvals via signature | Sequential | `deadline` |
| Burnable | Extension | Permanent token destruction | — | — |
