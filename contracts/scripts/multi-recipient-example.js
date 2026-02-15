const hre = require("hardhat");

/**
 * Example: Create a multi-recipient payment stream
 * Use case: Team payroll with automatic distribution
 */
async function main() {
  console.log("🚀 Multi-Recipient Stream Example\n");
  
  const [employer, alice, bob, carol] = await hre.ethers.getSigners();
  
  // Deploy contract (or use existing)
  console.log("📦 Deploying StreamPool...");
  const StreamPool = await hre.ethers.getContractFactory("StreamPool");
  const streamPool = await StreamPool.deploy();
  await streamPool.waitForDeployment();
  const streamPoolAddress = await streamPool.getAddress();
  console.log("✅ StreamPool deployed to:", streamPoolAddress);
  console.log();
  
  // Setup team
  console.log("👥 Team Setup:");
  console.log("  Alice (Developer):", alice.address);
  console.log("  Bob (Designer):", bob.address);
  console.log("  Carol (Manager):", carol.address);
  console.log();
  
  // Define recipients with shares
  const recipients = [
    {
      account: alice.address,
      shares: 50  // 50% - Developer
    },
    {
      account: bob.address,
      shares: 30  // 30% - Designer
    },
    {
      account: carol.address,
      shares: 20  // 20% - Manager
    }
  ];
  
  // Calculate rate for $10,000/month
  const monthlyBudget = hre.ethers.parseEther("10000");
  const ratePerSecond = monthlyBudget / (30n * 24n * 60n * 60n);
  
  console.log("💰 Budget:");
  console.log("  Monthly: $10,000");
  console.log("  Per Second:", hre.ethers.formatEther(ratePerSecond), "ETH");
  console.log("  Alice will earn: $5,000/month (50%)");
  console.log("  Bob will earn: $3,000/month (30%)");
  console.log("  Carol will earn: $2,000/month (20%)");
  console.log();
  
  // 1. Employer deposits 3 months of funds
  console.log("📥 Step 1: Employer deposits funds...");
  const depositAmount = monthlyBudget * 3n; // 3 months runway
  const depositTx = await streamPool.connect(employer).deposit({ value: depositAmount });
  await depositTx.wait();
  console.log("✅ Deposited:", hre.ethers.formatEther(depositAmount), "ETH (3 months)");
  console.log();
  
  // 2. Create multi-recipient stream
  console.log("🌊 Step 2: Creating multi-recipient stream...");
  const createTx = await streamPool.connect(employer).createStream(recipients, ratePerSecond);
  const receipt = await createTx.wait();
  
  // Get stream ID from event
  const streamCreatedEvent = receipt.logs.find(
    log => log.fragment && log.fragment.name === 'StreamCreated'
  );
  const streamId = streamCreatedEvent.args[0];
  
  console.log("✅ Stream created! ID:", streamId.toString());
  console.log();
  
  // 3. Wait 10 seconds and check balances
  console.log("⏳ Step 3: Simulating 10 seconds of streaming...");
  await new Promise(resolve => setTimeout(resolve, 10000));
  console.log();
  
  // 4. Check withdrawable balances
  console.log("💸 Step 4: Checking balances (after 10 seconds):");
  
  const aliceBalance = await streamPool.getWithdrawableBalance(alice.address);
  const bobBalance = await streamPool.getWithdrawableBalance(bob.address);
  const carolBalance = await streamPool.getWithdrawableBalance(carol.address);
  
  console.log("  Alice:", hre.ethers.formatEther(aliceBalance), "ETH");
  console.log("  Bob:", hre.ethers.formatEther(bobBalance), "ETH");
  console.log("  Carol:", hre.ethers.formatEther(carolBalance), "ETH");
  console.log();
  
  // 5. Alice withdraws her earnings
  console.log("💰 Step 5: Alice withdraws her earnings...");
  const withdrawTx = await streamPool.connect(alice).withdrawAll();
  await withdrawTx.wait();
  console.log("✅ Withdrawal successful!");
  console.log();
  
  // 6. Get stream info
  console.log("📊 Step 6: Stream Details:");
  const streamInfo = await streamPool.getStreamInfo(streamId);
  console.log("  Employer:", streamInfo[0]);
  console.log("  Total Rate/sec:", hre.ethers.formatEther(streamInfo[1]), "ETH");
  console.log("  Total Shares:", streamInfo[2].toString());
  console.log("  Recipient Count:", streamInfo[3].toString());
  console.log("  Active:", streamInfo[5]);
  console.log();
  
  // 7. Get recipient info
  console.log("👤 Recipient Breakdown:");
  for (const recipient of [alice, bob, carol]) {
    const [shares, percentage] = await streamPool.getRecipientInfo(streamId, recipient.address);
    console.log(`  ${recipient.address}:`);
    console.log(`    Shares: ${shares}`);
    console.log(`    Percentage: ${Number(percentage) / 100}%`);
  }
  console.log();
  
  // 8. Demonstrate adding a new recipient
  console.log("➕ Step 7: Adding new team member (Dave - Intern)...");
  const dave = (await hre.ethers.getSigners())[4];
  const addTx = await streamPool.connect(employer).addRecipient(streamId, dave.address, 10);
  await addTx.wait();
  console.log("✅ Dave added with 10 shares");
  console.log("   New total shares: 110");
  console.log("   Dave will get: ~9% going forward");
  console.log();
  
  // 9. Calculate runway
  console.log("⏱️  Step 8: Calculating employer runway...");
  const runway = await streamPool.getEmployerRunway(employer.address);
  const runwayDays = Number(runway) / 86400;
  console.log("  Runway:", runwayDays.toFixed(2), "days");
  console.log();
  
  // Summary
  console.log("=" .repeat(60));
  console.log("✨ Summary:");
  console.log("=" .repeat(60));
  console.log("✅ Multi-recipient stream working!");
  console.log("✅ Automatic proportional distribution");
  console.log("✅ Instant withdrawals");
  console.log("✅ Dynamic recipient management");
  console.log("✅ Real-time balance tracking");
  console.log();
  console.log("🎯 Use Cases:");
  console.log("  - Team payroll");
  console.log("  - Revenue sharing");
  console.log("  - Royalty distribution");
  console.log("  - DAO treasury management");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
