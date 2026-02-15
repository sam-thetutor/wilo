const hre = require("hardhat");

async function main() {
  const [signer] = await hre.ethers.getSigners();
  console.log("Testing with account:", signer.address);

  const contractAddress = "0xbf1B60A4b377494935dB3B44c27c65CBC9e99590"; // New fresh deployment
  const tokenAddress = "0x20c0000000000000000000000000000000000001";
  
  // Get contract instance
  const InheritanceWillV2 = await hre.ethers.getContractAt("InheritanceWillV2", contractAddress);
  
  console.log("\n1. Testing contract connection...");
  const nextWillId = await InheritanceWillV2.nextWillId();
  console.log("   Next Will ID:", nextWillId.toString());
  
  console.log("\n2. Checking constants...");
  const minPeriod = await InheritanceWillV2.MIN_INACTIVITY_PERIOD();
  const maxPeriod = await InheritanceWillV2.MAX_INACTIVITY_PERIOD();
  console.log("   Min period:", minPeriod.toString(), "seconds =", minPeriod.toString() / 86400, "days");
  console.log("   Max period:", maxPeriod.toString(), "seconds =", maxPeriod.toString() / 86400, "days");
  
  console.log("\n3. Checking user's existing wills...");
  const userWills = await InheritanceWillV2.getUserWills(signer.address);
  console.log("   User has", userWills.length, "wills:", userWills.map(id => id.toString()));
  
  console.log("\n4. Testing createWill parameters...");
  const inactivityPeriod = 365 * 24 * 60 * 60; // 365 days
  const willName = "Test Will";
  
  console.log("   Token:", tokenAddress);
  console.log("   Inactivity Period:", inactivityPeriod, "seconds =", inactivityPeriod / 86400, "days");
  console.log("   Will Name:", willName);
  console.log("   Will Name Length:", willName.length);
  
  // Try to estimate gas
  console.log("\n5. Estimating gas for createWill...");
  try {
    const gasEstimate = await InheritanceWillV2.createWill.estimateGas(
      tokenAddress,
      inactivityPeriod,
      willName
    );
    console.log("   Estimated gas:", gasEstimate.toString());
    
    console.log("\n6. Attempting to create will...");
    const tx = await InheritanceWillV2.createWill(
      tokenAddress,
      inactivityPeriod,
      willName,
      { gasLimit: 5000000 } // Using 5M gas based on 3.3M estimate
    );
    
    console.log("   Transaction hash:", tx.hash);
    console.log("   Waiting for confirmation...");
    
    const receipt = await tx.wait();
    console.log("   Transaction confirmed!");
    console.log("   Status:", receipt.status);
    console.log("   Gas used:", receipt.gasUsed.toString());
    
    // Find the WillCreated event
    const willCreatedEvent = receipt.logs.find(log => {
      try {
        const parsed = InheritanceWillV2.interface.parseLog(log);
        return parsed.name === "WillCreated";
      } catch {
        return false;
      }
    });
    
    if (willCreatedEvent) {
      const parsed = InheritanceWillV2.interface.parseLog(willCreatedEvent);
      console.log("\n   ✅ Will created successfully!");
      console.log("   Will ID:", parsed.args.willId.toString());
      console.log("   Owner:", parsed.args.owner);
      console.log("   Token:", parsed.args.token);
      console.log("   Inactivity Period:", parsed.args.inactivityPeriod.toString());
      console.log("   Will Name:", parsed.args.willName);
    }
    
  } catch (error) {
    console.error("\n   ❌ Error:", error.message);
    if (error.data) {
      console.error("   Error data:", error.data);
    }
    if (error.reason) {
      console.error("   Reason:", error.reason);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
