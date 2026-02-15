const { ethers } = require('hardhat')
const dotenv = require('dotenv')

dotenv.config()

async function main() {
  console.log('🧪 Creating Test Vault for AI Agent Monitoring')
  console.log('=' .repeat(70))
  
  const contractAddress = '0xa52e14bA1CD5011Ff3A32DfE503880b94Da56430'
  const tokenAddress = '0x20c0000000000000000000000000000000000001' // AlphaUSD
  
  // Get signer
  const [owner] = await ethers.getSigners()
  console.log(`Using account: ${owner.address}`)
  
  // Get contracts
  const InheritanceVault = await ethers.getContractAt('InheritanceVault', contractAddress)
  const Token = await ethers.getContractAt('ITIP20', tokenAddress)
  
  // Step 1: Create vault (30 days for testing, but we'll use fast mode)
 console.log('\n📦 Step 1: Creating vault...')
  const inactivityPeriod = 30 * 24 * 60 * 60 // 30 days
  let tx = await InheritanceVault.createVault(tokenAddress, inactivityPeriod)
  await tx.wait()
  console.log('✅ Vault created!')
  
  // Step 2: Approve tokens
  console.log('\n💰 Step 2: Approving tokens...')
  const depositAmount = ethers.parseUnits('10000', 6) // 10,000 USD
  tx = await Token.approve(contractAddress, depositAmount)
  await tx.wait()
  console.log('✅ Tokens approved!')
  
  // Step 3: Deposit
  console.log('\n💵 Step 3: Depositing tokens...')
  tx = await InheritanceVault.deposit(depositAmount)
  await tx.wait()
  console.log('✅ Deposited 10,000 USD')
  
  // Step 4: Add heirs
  console.log('\n👨‍👩‍👧‍👦 Step 4: Adding heirs...')
  const heir1 = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' // Example address
  const heir2 = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
  
  tx = await InheritanceVault.addHeir(heir1, 6000, "Alice (Spouse)")
  await tx.wait()
  console.log('  ✅ Added heir: Alice (60%)')
  
  tx = await InheritanceVault.addHeir(heir2, 4000, "Bob (Son)")
  await tx.wait()
  console.log('  ✅ Added heir: Bob (40%)')
  
  // Step 5: Get vault info
  console.log('\n📊 Step 5: Vault status:')
  const vaultInfo = await InheritanceVault.getVaultInfo(owner.address)
  const isInactive = await InheritanceVault.isInactive(owner.address)
  const timeRemaining = await InheritanceVault.getTimeRemaining(owner.address)
  
  console.log(`  Owner: ${owner.address}`)
  console.log(`  Balance: ${ethers.formatUnits(vaultInfo[1], 6)} USD`)
  console.log(`  Inactivity Period: ${Number(vaultInfo[2]) / 86400} days`)
  console.log(`  Time Remaining: ${Number(timeRemaining) / 86400} days`)
  console.log(`  Is Inactive: ${isInactive}`)
  console.log(`  Heirs: ${Number(vaultInfo[5])}`)
  
  console.log('\n✅ Test vault created successfully!')
  console.log('\n📝 Next Steps:')
  console.log('  1. Test the agent: curl http://localhost:3000/api/agent/status')
  console.log('  2. Run monitoring: curl http://localhost:3000/api/agent/monitor')
  console.log('  3. To simulate inactivity, wait or modify lastActivity in contract')
  console.log('  4. The AI agent will analyze and make decisions based on the vault state')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
