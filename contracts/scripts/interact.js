const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const streamPoolAddress = process.env.STREAM_POOL_ADDRESS;
  
  if (!streamPoolAddress) {
    console.error("❌ STREAM_POOL_ADDRESS not set in .env");
    process.exit(1);
  }
  
  console.log("🔗 Connecting to StreamPool at:", streamPoolAddress);
  
  const [signer] = await hre.ethers.getSigners();
  console.log("📝 Using account:", signer.address);
  
  const StreamPool = await hre.ethers.getContractFactory("StreamPool");
  const streamPool = StreamPool.attach(streamPoolAddress);
  
  // Example interactions
  console.log("\n📊 Contract Info:");
  console.log("Total Streams:", (await streamPool.getTotalStreams()).toString());
  
  const balance = await streamPool.employerBalances(signer.address);
  console.log("Your Balance:", hre.ethers.formatEther(balance), "ETH");
  
  const streams = await streamPool.getEmployerStreams(signer.address);
  console.log("Your Streams:", streams.length);
  
  // Example: Create a test stream
  // Uncomment to use:
  /*
  console.log("\n💸 Creating test stream...");
  const employeeAddress = "0x..."; // Replace with actual address
  const ratePerSecond = hre.ethers.parseEther("0.001"); // 0.001 ETH per second
  
  const tx = await streamPool.createStream(employeeAddress, ratePerSecond);
  console.log("Transaction hash:", tx.hash);
  await tx.wait();
  console.log("✅ Stream created!");
  */
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
