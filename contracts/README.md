# TempoStream Smart Contracts

Smart contracts for real-time payment streaming on Tempo blockchain.

## 🏗️ Architecture

### StreamPool Contract
Single multi-tenant contract with:
- ✅ **Employer Isolation**: Separate balances per employer via mappings
- ✅ **Instant Withdrawals**: Employees can withdraw ALL earnings up to current second
- ✅ **Batch Operations**: Create/process multiple streams in one transaction
- ✅ **Gas Efficient**: Optimized for Tempo's features

## 📦 Installation

```bash
cd contracts
npm install
```

## 🔧 Configuration

1. Copy environment file:
```bash
cp .env.example .env
```

2. Add your private key to `.env`:
```
PRIVATE_KEY=your_private_key_here
```

3. Get testnet tokens from Tempo faucet

## 🧪 Testing

Run all tests:
```bash
npm test
```

Run with coverage:
```bash
npx hardhat coverage
```

## 🚀 Deployment

### Deploy to Tempo Testnet:
```bash
npm run deploy
```

### Deploy to local node:
```bash
# Terminal 1
npm run node

# Terminal 2
npm run deploy:local
```

## 📝 Contract Functions

### Employer Functions

#### `deposit()`
Deposit funds to pay for streams
```javascript
await streamPool.deposit({ value: ethers.parseEther("1000") });
```

#### `createStream(employee, ratePerSecond)`
Create a payment stream
```javascript
const ratePerSecond = ethers.parseEther("0.00193"); // ~$5000/month
await streamPool.createStream(employeeAddress, ratePerSecond);
```

#### `createStreams(employees[], rates[])`
Batch create multiple streams (Tempo advantage!)
```javascript
await streamPool.createStreams(
  [employee1, employee2, employee3],
  [rate1, rate2, rate3]
);
```

#### `pauseStream(streamId)`
Pause a stream
```javascript
await streamPool.pauseStream(0);
```

#### `resumeStream(streamId)`
Resume a paused stream
```javascript
await streamPool.resumeStream(0);
```

#### `updateStreamRate(streamId, newRate)`
Change payment rate
```javascript
await streamPool.updateStreamRate(0, newRate);
```

### Employee Functions

#### `withdrawAll()`
**INSTANT WITHDRAWAL** - Get all earnings up to this second
```javascript
await streamPool.connect(employee).withdrawAll();
```

#### `withdraw()`
Withdraw already-processed funds
```javascript
await streamPool.connect(employee).withdraw();
```

### View Functions

#### `getWithdrawableBalance(employee)`
Get real-time withdrawable balance (including unprocessed earnings)
```javascript
const balance = await streamPool.getWithdrawableBalance(employeeAddress);
```

#### `getEmployerStreams(employer)`
Get all stream IDs for an employer
```javascript
const streams = await streamPool.getEmployerStreams(employerAddress);
```

#### `getStreamInfo(streamId)`
Get detailed stream information
```javascript
const info = await streamPool.getStreamInfo(0);
```

#### `getEmployerRunway(employer)`
Calculate seconds until funds depleted
```javascript
const runway = await streamPool.getEmployerRunway(employerAddress);
console.log(`${runway / 86400} days remaining`);
```

## 🔄 Stream Processing

### Background Scheduler (Recommended)
Backend service processes streams every second:
```javascript
setInterval(async () => {
  const activeStreamIds = await getActiveStreams();
  await streamPool.processStreams(activeStreamIds);
}, 1000);
```

### On-Demand Processing
Employees trigger processing when withdrawing:
```javascript
// withdrawAll() automatically processes before withdrawal
await streamPool.withdrawAll();
```

## 💡 Key Features

### 1. Multi-Tenancy
Each employer has isolated balance via mappings:
```solidity
mapping(address => uint256) public employerBalances;
```

### 2. Instant Withdrawals
Employees can withdraw earnings up to current second:
```solidity
function withdrawAll() external {
    // Process all employee's streams
    // Withdraw everything immediately
}
```

### 3. Batch Operations
Create multiple streams in one transaction (Tempo advantage!):
```solidity
function createStreams(address[] calldata employees, uint256[] calldata rates)
```

### 4. Gas Efficiency
- Batch processing reduces gas costs
- Fee sponsorship support (Tempo feature)
- Optimized storage patterns

## 📊 Example Usage

```javascript
// 1. Employer deposits funds
await streamPool.connect(employer).deposit({ 
  value: ethers.parseEther("10000") 
});

// 2. Create stream for $5000/month salary
const monthlyRate = ethers.parseEther("5000");
const ratePerSecond = monthlyRate / (30n * 24n * 60n * 60n);
await streamPool.connect(employer).createStream(employeeAddress, ratePerSecond);

// 3. Employee checks real-time balance
const balance = await streamPool.getWithdrawableBalance(employeeAddress);
console.log("Available:", ethers.formatEther(balance));

// 4. Employee withdraws instantly
await streamPool.connect(employee).withdrawAll();
```

## 🔐 Security

- ✅ Access control with modifiers
- ✅ Reentrancy protection
- ✅ Balance isolation per employer
- ✅ Comprehensive test coverage
- ✅ OpenZeppelin patterns

## 📈 Gas Optimization

- Batch operations for multiple streams
- Efficient storage layout
- Minimal state changes
- View functions for off-chain calculations

## 🤝 Contributing

1. Write tests for new features
2. Ensure >80% test coverage
3. Follow Solidity style guide
4. Document all functions

## 📄 License

MIT
