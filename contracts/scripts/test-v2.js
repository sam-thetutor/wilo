const hre = require('hardhat')

async function main() {
  // Replace with your deployed contract address
  const CONTRACT_ADDRESS = process.env.WILL_V2_ADDRESS || '0xYourContractAddress'
  const TOKEN_ADDRESS = '0x20c0000000000000000000000000000000000001' // AlphaUSD

  console.log('🧪 Testing InheritanceWillV2 Contract\n')
  console.log('Contract Address:', CONTRACT_ADDRESS)
  console.log('Token Address:', TOKEN_ADDRESS, '\n')

  const [owner] = await hre.ethers.getSigners()
  console.log('Testing with account:', owner.address, '\n')

  // Get contract instance
  const InheritanceWillV2 = await hre.ethers.getContractFactory('InheritanceWillV2')
  const contract = InheritanceWillV2.attach(CONTRACT_ADDRESS)

  try {
    // Test 1: Create first will
    console.log('📝 Test 1: Creating first will...')
    const inactivityPeriod = 30 * 24 * 60 * 60 // 30 days
    const tx1 = await contract.createWill(TOKEN_ADDRESS, inactivityPeriod, 'Primary Will')
    await tx1.wait()
    console.log('✅ First will created\n')

    // Test 2: Create second will
    console.log('📝 Test 2: Creating second will...')
    const tx2 = await contract.createWill(TOKEN_ADDRESS, 60 * 24 * 60 * 60, 'Emergency Fund Will')
    await tx2.wait()
    console.log('✅ Second will created\n')

    // Test 3: Get user's wills
    console.log('📝 Test 3: Fetching user wills...')
    const userWills = await contract.getUserWills(owner.address)
    console.log('User has', userWills.length, 'wills')
    console.log('Will IDs:', userWills.map(id => id.toString()), '\n')

    // Test 4: Get will info for each
    for (let i = 0; i < userWills.length; i++) {
      const willId = userWills[i]
      console.log(`📋 Will #${willId} Details:`)
      const info = await contract.getWillInfo(willId)
      console.log('  Owner:', info[0])
      console.log('  Token:', info[1])
      console.log('  Balance:', info[2].toString())
      console.log('  Inactivity Period:', (Number(info[3]) / 86400).toFixed(0), 'days')
      console.log('  Last Activity:', new Date(Number(info[4]) * 1000).toISOString())
      console.log('  Is Active:', info[5])
      console.log('  Will Name:', info[6])
      console.log('  Beneficiaries:', info[7].toString())
      console.log('  Total Percentage:', (Number(info[8]) / 100).toFixed(2) + '%\n')
    }

    // Test 5: Add beneficiaries to first will
    console.log('📝 Test 5: Adding beneficiaries to first will...')
    const willId1 = userWills[0]
    const beneficiary1 = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1'
    const beneficiary2 = '0x5B38Da6a701c568545dCfcB03FcB875f56beddC4'
    
    const tx3 = await contract.addBeneficiary(willId1, beneficiary1, 6000, 'Alice') // 60%
    await tx3.wait()
    console.log('✅ Added Alice (60%)')
    
    const tx4 = await contract.addBeneficiary(willId1, beneficiary2, 4000, 'Bob') // 40%
    await tx4.wait()
    console.log('✅ Added Bob (40%)\n')

    // Test 6: Get beneficiaries
    console.log('📝 Test 6: Fetching beneficiaries...')
    const beneficiaries = await contract.getAllBeneficiaries(willId1)
    console.log('Beneficiaries for Will #' + willId1 + ':')
    for (let i = 0; i < beneficiaries.length; i++) {
      const b = beneficiaries[i]
      console.log(`  ${i + 1}. ${b.name}: ${b.beneficiaryAddress} (${Number(b.percentage) / 100}%)`)
    }
    console.log('')

    // Test 7: Heartbeat
    console.log('📝 Test 7: Sending heartbeat...')
    const tx5 = await contract.heartbeat(willId1)
    await tx5.wait()
    console.log('✅ Heartbeat recorded\n')

    // Test 8: Get time remaining
    console.log('📝 Test 8: Checking time remaining...')
    const timeRemaining = await contract.getTimeRemaining(willId1)
    const daysRemaining = (Number(timeRemaining) / 86400).toFixed(2)
    console.log('Days until distribution:', daysRemaining, '\n')

    // Test 9: Get active will count
    console.log('📝 Test 9: Counting active wills...')
    const activeCount = await contract.getActiveWillCount(owner.address)
    console.log('Active wills:', activeCount.toString(), '\n')

    console.log('✅ All tests passed!')

  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
