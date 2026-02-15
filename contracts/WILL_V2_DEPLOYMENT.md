# InheritanceWillV2 Deployment

## ✅ Successfully Deployed!

**Contract Address:** `0xF0f8DCBe9caaFafb356463F294a23869EcEBB667`  
**Network:** Tempo Testnet (Moderato)  
**Chain ID:** 42431  
**Deployer:** 0x5Eecd4d9CFF6a33a9109E6dA1a09e50Da1f20d71  
**Explorer:** https://explore.tempo.xyz/address/0xF0f8DCBe9caaFafb356463F294a23869EcEBB667

---

## 🎯 New Features

### Multi-Will Support
- ✅ Users can create **unlimited wills**
- ✅ Each will has a unique **willId**
- ✅ Each will has a custom **name** (e.g., "Primary Will", "Emergency Fund")
- ✅ Separate beneficiaries and settings per will

### Updated Terminology
- ❌ ~~Vault~~ → ✅ **Will**
- ❌ ~~Heir~~ → ✅ **Beneficiary**
- All functions renamed accordingly

### Key Functions

```solidity
// Create a new will (returns willId)
function createWill(address token, uint256 inactivityPeriod, string memory willName) returns (uint256)

// Get all wills for a user
function getUserWills(address owner) returns (uint256[])

// Get will details
function getWillInfo(uint256 willId) returns (...)

// Add beneficiary to specific will
function addBeneficiary(uint256 willId, address beneficiary, uint256 percentage, string memory name)

// Beneficiary management
function removeBeneficiary(uint256 willId, address beneficiary)
function getAllBeneficiaries(uint256 willId) returns (Beneficiary[])

// Will management
function heartbeat(uint256 willId)
function cancelWill(uint256 willId)
function updateWillName(uint256 willId, string memory newName)
function updateInactivityPeriod(uint256 willId, uint256 newPeriod)

// View functions
function getActiveWillCount(address owner) returns (uint256)
function getTimeRemaining(uint256 willId) returns (uint256)
function isInactive(uint256 willId) returns (bool)
```

---

## 🔄 Migration Path

### For Existing V1 Users (optional)
1. Old contract: `0xa52e14bA1CD5011Ff3A32DfE503880b94Da56430`
2. New contract: `0xF0f8DCBe9caaFafb356463F294a23869EcEBB667`
3. Users can recreate their will in V2 (V1 data cannot be migrated automatically)
4. Frontend will support both temporarily

---

## 📋 Test Tokens
- **AlphaUSD:** `0x20c0000000000000000000000000000000000001`
- **BetaUSD:** `0x20c0000000000000000000000000000000000002`  
- **PathUSD:** `0x20c0000000000000000000000000000000000000`

---

## 🚀 Quick Start Example

```javascript
// 1. Create first will
const tx1 = await contract.createWill(
  '0x20c0000000000000000000000000000000000001', // AlphaUSD
  30 * 24 * 60 * 60, // 30 days
  'Primary Will'
)
const receipt = await tx1.wait()
const willId = receipt.events[0].args.willId // Get returned willId

// 2. Add beneficiaries (must total 100%)
await contract.addBeneficiary(willId, beneficiary1Address, 6000, 'Alice') // 60%
await contract.addBeneficiary(willId, beneficiary2Address, 4000, 'Bob')   // 40%

// 3. Create second will for different purpose
const tx2 = await contract.createWill(
  '0x20c0000000000000000000000000000000000001',
  60 * 24 * 60 * 60, // 60 days
  'Emergency Fund'
)

// 4. Get all user's wills
const willIds = await contract.getUserWills(userAddress)
console.log('User has', willIds.length, 'wills')

// 5. Check in on specific will
await contract.heartbeat(willId)
```

---

## 🎨 Frontend Changes Needed

1. **Will Selector Component**
   - Dropdown/tabs to switch between wills
   - Display will name and status
   - "Create Another Will" button

2. **Updated Contract Calls**
   - All functions now require `willId` parameter
   - Update ABI to match V2 contract
   - Store currently selected willId in state

3. **Dashboard Updates**
   - Show list/grid of all wills
   - Quick stats per will
   - Navigate to specific will details

4. **Terminology Changes**
   - Vault → Will
   - Heir → Beneficiary  
   - VaultDashboard → WillDashboard

---

## ✨ Next Steps

- [ ] Update frontend contract address
- [ ] Update contract ABI  
- [ ] Add will selector component
- [ ] Update all contract function calls
- [ ] Change UI terminology
- [ ] Test multi-will creation
- [ ] Test will switching
- [ ] Update documentation
