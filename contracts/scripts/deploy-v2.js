const hre = require('hardhat')

async function main() {
  console.log('🚀 Deploying InheritanceWillV2 to Tempo Testnet...\n')

  const [deployer] = await hre.ethers.getSigners()
  console.log('📝 Deploying with account:', deployer.address)
  console.log('💰 Account balance:', (await hre.ethers.provider.getBalance(deployer.address)).toString(), '\n')

  // Deploy the contract
  const InheritanceWillV2 = await hre.ethers.getContractFactory('InheritanceWillV2')
  console.log('⏳ Deploying contract...')
  
  const contract = await InheritanceWillV2.deploy()
  await contract.waitForDeployment()
  
  const contractAddress = await contract.getAddress()

  console.log('\n✅ InheritanceWillV2 deployed successfully!')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📍 Contract Address:', contractAddress)
  console.log('🌐 Network: Tempo Testnet (Moderato)')
  console.log('⛓️  Chain ID: 42431')
  console.log('👤 Deployer:', deployer.address)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  console.log('🔗 View on Explorer:')
  console.log(`https://explore.tempo.xyz/address/${contractAddress}\n`)

  console.log('📋 Contract Features:')
  console.log('✅ Multiple wills per address')
  console.log('✅ Custom will names')
  console.log('✅ 30-730 day inactivity periods')
  console.log('✅ Beneficiary management')
  console.log('✅ Non-custodial (funds stay in wallet)')
  console.log('✅ Automated distribution\n')

  console.log('💾 Save this for your frontend:')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`export const INHERITANCE_WILL_V2_ADDRESS = "${contractAddress}"`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  // Test tokens on Tempo
  console.log('🪙 Available Test Tokens:')
  console.log('  AlphaUSD: 0x20c0000000000000000000000000000000000001')
  console.log('  BetaUSD:  0x20c0000000000000000000000000000000000002')
  console.log('  PathUSD:  0x20c0000000000000000000000000000000000000\n')

  console.log('📖 Quick Start:')
  console.log('  1. Update frontend contract address')
  console.log('  2. User creates will: createWill(token, inactivityPeriod, "My Will")')
  console.log('  3. Add beneficiaries: addBeneficiary(willId, address, percentage, "Name")')
  console.log('  4. Check in regularly: heartbeat(willId)')
  console.log('  5. Distribution happens automatically when inactive\n')

  console.log('✨ Deployment complete!')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error)
    process.exit(1)
  })
