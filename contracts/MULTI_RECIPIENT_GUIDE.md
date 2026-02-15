# Multi-Recipient Streaming Guide

## 🌟 Overview

The StreamPool contract now supports **multiple recipients per stream** with share-based proportional distribution. This allows you to split a single payment stream among multiple people automatically.

## 🎯 Use Cases

### 1. **Team Payroll**
Split a project budget among team members automatically:
- Developer: 50%
- Designer: 30%
- Manager: 20%

### 2. **Revenue Sharing**
Distribute platform revenue to stakeholders:
- Founders: 40%
- Investors: 30%
- Team: 30%

### 3. **Royalty Distribution**
Split royalties among creators:
- Artist: 60%
- Producer: 25%
- Label: 15%

### 4. **DAO Treasury**
Distribute funds to multiple working groups proportionally

---

## 📝 How It Works

### **Share-Based Distribution**

Each recipient has **shares** (not percentages). The contract automatically calculates proportions:

```
Recipient Payment = (Recipient Shares / Total Shares) × Total Stream Rate
```

**Example:**
- Total Rate: 0.1 ETH/second
- Alice: 50 shares (50%)
- Bob: 30 shares (30%)
- Carol: 20 shares (20%)

Result:
- Alice gets: 0.05 ETH/second
- Bob gets: 0.03 ETH/second
- Carol gets: 0.02 ETH/second

---

## 💻 Implementation Examples

### **1. Create Stream with Multiple Recipients**

```javascript
const { ethers } = require("hardhat");

async function createTeamStream() {
  const streamPool = await ethers.getContractAt("StreamPool", STREAM_POOL_ADDRESS);
  
  // Define recipients with shares
  const recipients = [
    {
      account: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e", // Alice
      shares: 50  // 50 shares (will be 50%)
    },
    {
      account: "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed", // Bob
      shares: 30  // 30 shares (will be 30%)
    },
    {
      account: "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359", // Carol
      shares: 20  // 20 shares (will be 20%)
    }
  ];
  
  // Total payment rate: $10,000/month = ~0.00385 USDC/second
  const monthlyBudget = ethers.parseEther("10000");
  const ratePerSecond = monthlyBudget / (30n * 24n * 60n * 60n);
  
  // Create the stream
  const tx = await streamPool.createStream(recipients, ratePerSecond);
  await tx.wait();
  
  console.log("✅ Multi-recipient stream created!");
}
```

### **2. Create Single Recipient Stream (Convenience)**

```javascript
// Simpler function for single recipient
const tx = await streamPool.createSingleRecipientStream(
  employeeAddress,
  ethers.parseEther("0.001") // 0.001 ETH/second
);
```

### **3. Check Individual Recipient Balance**

```javascript
// Get real-time balance for a specific recipient
const balance = await streamPool.getWithdrawableBalance(recipientAddress);
console.log(`Available to withdraw: ${ethers.formatEther(balance)} ETH`);

// Get balance for specific stream
const streamBalance = await streamPool.getRecipientStreamBalance(streamId, recipientAddress);
console.log(`Stream ${streamId} balance: ${ethers.formatEther(streamBalance)} ETH`);
```

### **4. Dynamic Recipient Management**

#### **Add New Recipient**
```javascript
// Add a new team member mid-stream
await streamPool.addRecipient(
  streamId,
  newMemberAddress,
  25  // 25 shares
);
// Total shares now: 50 + 30 + 20 + 25 = 125
// New member gets 25/125 = 20% going forward
```

#### **Remove Recipient**
```javascript
// Remove a team member
await streamPool.removeRecipient(streamId, memberAddress);
```

#### **Update Shares**
```javascript
// Give someone a raise!
await streamPool.updateRecipientShares(
  streamId,
  recipientAddress,
  75  // Increase from 50 to 75 shares
);
```

### **5. Instant Withdrawal**

```javascript
// Recipient withdraws ALL earnings (processes streams + withdraws)
await streamPool.connect(recipient).withdrawAll();
```

---

## 🔍 Query Functions

### **Get Stream Recipients**
```javascript
const recipients = await streamPool.getStreamRecipients(streamId);
console.log("Recipients:", recipients);
// ["0x742d...", "0x5aAe...", "0xfB69..."]
```

### **Get Recipient Info**
```javascript
const [shares, percentage] = await streamPool.getRecipientInfo(streamId, recipientAddress);
console.log(`Shares: ${shares}`);
console.log(`Percentage: ${percentage / 100}%`); // Basis points to percentage
```

### **Get All Streams for Recipient**
```javascript
const streamIds = await streamPool.getRecipientStreams(recipientAddress);
console.log("Recipient is in streams:", streamIds);
```

### **Get Detailed Stream Info**
```javascript
const info = await streamPool.getStreamInfo(streamId);
console.log("Employer:", info.employer);
console.log("Total Rate/Second:", ethers.formatEther(info.totalRatePerSecond));
console.log("Total Shares:", info.totalShares.toString());
console.log("Recipient Count:", info.recipientCount.toString());
console.log("Active:", info.active);
```

---

## 📊 Real-World Example: Startup Payroll

```javascript
async function setupStartupPayroll() {
  const streamPool = await ethers.getContractAt("StreamPool", STREAM_POOL_ADDRESS);
  
  // Startup team
  const team = [
    { account: CEO_ADDRESS, shares: 40 },      // CEO: 40%
    { account: CTO_ADDRESS, shares: 35 },      // CTO: 35%
    { account: DESIGNER_ADDRESS, shares: 15 }, // Designer: 15%
    { account: INTERN_ADDRESS, shares: 10 }    // Intern: 10%
  ];
  
  // Monthly budget: $20,000
  const monthlyBudget = ethers.parseUnits("20000", 6); // USDC has 6 decimals
  const ratePerSecond = monthlyBudget / (30n * 24n * 60n * 60n);
  
  // 1. Employer deposits funds (3 months runway)
  await streamPool.deposit({ value: monthlyBudget * 3n });
  
  // 2. Create stream
  const tx = await streamPool.createStream(team, ratePerSecond);
  const receipt = await tx.wait();
  
  // 3. Get stream ID from event
  const streamId = receipt.logs[0].args.streamId;
  
  console.log(`✅ Payroll stream ${streamId} created!`);
  console.log("Team will receive payments every second:");
  console.log("- CEO: $8,000/month (40%)");
  console.log("- CTO: $7,000/month (35%)");
  console.log("- Designer: $3,000/month (15%)");
  console.log("- Intern: $2,000/month (10%)");
  
  // 4. After 1 month, give intern a raise
  setTimeout(async () => {
    await streamPool.updateRecipientShares(streamId, INTERN_ADDRESS, 15);
    console.log("🎉 Intern got a raise! Now earning 15% instead of 10%");
  }, 30 * 24 * 60 * 60 * 1000); // 30 days
}
```

---

## 🎨 Frontend Integration

### **Display Team Stream**

```typescript
// Next.js/React component
import { useState, useEffect } from 'react';
import { useContract } from 'wagmi';

export function TeamStreamDashboard({ streamId }: { streamId: number }) {
  const [recipients, setRecipients] = useState<any[]>([]);
  const [streamInfo, setStreamInfo] = useState<any>(null);
  
  const contract = useContract({
    address: STREAM_POOL_ADDRESS,
    abi: StreamPoolABI
  });
  
  useEffect(() => {
    async function loadData() {
      // Get stream info
      const info = await contract.getStreamInfo(streamId);
      setStreamInfo(info);
      
      // Get all recipients
      const recipientAddresses = await contract.getStreamRecipients(streamId);
      
      // Get info for each recipient
      const recipientData = await Promise.all(
        recipientAddresses.map(async (address) => {
          const [shares, percentage] = await contract.getRecipientInfo(streamId, address);
          const balance = await contract.getWithdrawableBalance(address);
          
          return {
            address,
            shares: shares.toString(),
            percentage: (Number(percentage) / 100).toFixed(2) + '%',
            withdrawable: formatEther(balance)
          };
        })
      );
      
      setRecipients(recipientData);
    }
    
    loadData();
    
    // Refresh every second for real-time balances
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, [streamId]);
  
  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Team Payment Stream</h2>
      
      {streamInfo && (
        <div className="mb-6">
          <p className="text-gray-600">
            Total Rate: {formatEther(streamInfo.totalRatePerSecond)} ETH/second
          </p>
          <p className="text-gray-600">
            Recipients: {streamInfo.recipientCount.toString()}
          </p>
        </div>
      )}
      
      <div className="space-y-4">
        {recipients.map((recipient) => (
          <div key={recipient.address} className="border-b pb-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-mono text-sm">{recipient.address}</p>
                <p className="text-gray-600">
                  {recipient.shares} shares ({recipient.percentage})
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">
                  ${recipient.withdrawable}
                </p>
                <p className="text-sm text-gray-500">Available</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## ⚡ Advantages Over Single-Recipient

| Feature | Single-Recipient | Multi-Recipient |
|---------|------------------|-----------------|
| **Transactions** | 1 per employee | 1 for entire team |
| **Gas Costs** | N × gas_cost | 1 × gas_cost |
| **Management** | Update N streams | Update 1 stream |
| **Proportional Split** | Manual calculation | Automatic |
| **Dynamic Adjustments** | Recreate streams | Update shares |

---

## 🚀 Next Steps

1. **Install dependencies:** `npm install`
2. **Run tests:** `npm test`
3. **Deploy:** `npm run deploy`
4. **Interact:** Modify `scripts/interact.js` with examples above

## 📚 Additional Resources

- [Main README](./README.md)
- [Test Examples](./test/StreamPool.test.js)
- [Deployment Guide](./scripts/deploy.js)
