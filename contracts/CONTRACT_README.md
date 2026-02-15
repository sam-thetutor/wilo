# CryptoWill - Digital Inheritance System

## 🎯 Overview

CryptoWill is an automated digital inheritance system built on Tempo blockchain. It solves the critical problem of inaccessible crypto assets due to lost keys or deceased users by implementing an inactivity-based distribution mechanism.

## 📋 Contract: InheritanceVault.sol

### Features

- ✅ **Inactivity Monitoring**: Automatically tracks user activity
- ✅ **Multiple Heirs**: Support for multiple beneficiaries with percentage allocation
- ✅ **Flexible Periods**: 30 days to 2 years inactivity settings
- ✅ **Heartbeat System**: Simple check-in to reset timer
- ✅ **Emergency Controls**: Cancel and withdraw anytime
- ✅ **TIP-20 Support**: Works with Tempo stablecoins
- ✅ **Memo Integration**: Transfer context included in distributions

### Key Functions

#### Vault Management
- `createVault(token, inactivityPeriod)` - Create your inheritance vault
- `deposit(amount)` - Add funds to vault
- `heartbeat()` - Activity check-in to reset timer
- `emergencyWithdraw()` - Cancel and withdraw all funds
- `cancelVault()` - Deactivate vault

#### Heir Management
- `addHeir(address, percentage, name)` - Add or update beneficiary
- `removeHeir(address)` - Remove beneficiary
- `getAllHeirs(owner)` - View all heirs

#### Distribution
- `checkAndDistribute(owner)` - Execute inheritance (called by agent)
- `isInactive(owner)` - Check if vault is inactive
- `getTimeRemaining(owner)` - Time until distribution

### Constants

```solidity
MIN_INACTIVITY_PERIOD = 30 days
MAX_INACTIVITY_PERIOD = 730 days (2 years)
BASIS_POINTS = 10000 (100%)
```

## 🧪 Testing

### Run Tests
```bash
# Install dependencies
npm install

# Run all tests
npx hardhat test

# Run with gas reporting
REPORT_GAS=true npx hardhat test

# Run specific test file
npx hardhat test test/InheritanceVault.test.js
```

### Test Coverage
- ✅ Vault creation and validation
- ✅ Deposit functionality
- ✅ Heir management (add, update, remove)
- ✅ Heartbeat mechanism
- ✅ Inactivity detection
- ✅ Distribution logic
- ✅ Emergency withdrawal
- ✅ View functions
- ✅ Access control

## 🚀 Deployment

### Local Testing (Hardhat Network)
```bash
# Start local node
npx hardhat node

# Deploy in another terminal
npx hardhat run scripts/deploy.js --network localhost
```

### Tempo Testnet
```bash
# Set up .env file
cp .env.example .env
# Add your PRIVATE_KEY

# Deploy
npx hardhat run scripts/deploy.js --network tempo
```

### Environment Variables
```bash
PRIVATE_KEY=your_private_key_here
TEMPO_RPC_URL=https://rpc.moderato.tempo.xyz
```

## 📊 Contract Architecture

```
InheritanceVault
├── Structs
│   ├── Vault (owner, token, balance, lastActivity, heirs)
│   └── Heir (address, percentage, name)
├── State
│   ├── vaults (mapping)
│   └── vaultOwners (array)
├── Core Functions
│   ├── createVault()
│   ├── deposit()
│   ├── addHeir()
│   ├── heartbeat()
│   └── checkAndDistribute()
└── View Functions
    ├── getVaultInfo()
    ├── getAllHeirs()
    ├── isInactive()
    └── getTimeRemaining()
```

## 🔧 Integration Guide

### For Frontend
```javascript
import { ethers } from 'ethers';
import InheritanceVaultABI from './abis/InheritanceVault.json';

const contract = new ethers.Contract(
  VAULT_ADDRESS,
  InheritanceVaultABI,
  signer
);

// Create vault
await contract.createVault(tokenAddress, 90 * 24 * 60 * 60); // 90 days

// Add heir
await contract.addHeir(heirAddress, 5000, "Alice"); // 50%

// Heartbeat
await contract.heartbeat();
```

### For Automation Agent
```javascript
// Query active vaults
const activeVaults = await contract.getActiveVaults();

// Check each vault
for (const owner of activeVaults) {
  const isInactive = await contract.isInactive(owner);
  if (isInactive) {
    await contract.checkAndDistribute(owner);
  }
}
```

## 🎯 Use Cases

1. **Lost Key Protection**: Automatically transfer assets if you lose access
2. **Estate Planning**: Ensure family receives crypto inheritance
3. **Business Continuity**: Partner backup access
4. **DAO Treasury**: Backup governance mechanisms

## 🔒 Security Features

- Owner-only controls via modifiers
- Percentage validation (must equal 100%)
- Inactivity period bounds
- Emergency withdrawal capability
- Activity timestamp updates
- Balance tracking and validation

## 📝 Events

All major actions emit events for tracking:
- `VaultCreated`
- `FundsDeposited`
- `HeirAdded` / `HeirRemoved`
- `Heartbeat`
- `InheritanceDistributed`
- `EmergencyWithdrawal`
- `VaultCancelled`

## 🔗 Tempo Integration

### Features Used
- ✅ TIP-20 stablecoins (AlphaUSD, BetaUSD)
- ✅ `transferWithMemo` for context
- ✅ Instant finality
- ✅ Fee sponsorship ready (for agent)
- ✅ Parallel transactions (multi-heir distribution)

## 📞 Support

For issues or questions:
- GitHub Issues: [your-repo]
- Discord: Canteen Discord
- Email: [your-email]

## 📄 License

MIT License - see LICENSE file

---

**Built for Canteen x Tempo Hackathon 2026**
**Track 3: AI Agents & Automation**
