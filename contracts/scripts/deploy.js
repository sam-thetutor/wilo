const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying contracts to Tempo network...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy InheritanceVault
  console.log("📦 Deploying InheritanceVault contract...");
  const InheritanceVault = await hre.ethers.getContractFactory("InheritanceVault");
  const inheritanceVault = await InheritanceVault.deploy();
  await inheritanceVault.waitForDeployment();
  const vaultAddress = await inheritanceVault.getAddress();
  console.log("✅ InheritanceVault deployed to:", vaultAddress);

  // StreamPool deployment (optional - commented out for now)
  let streamPoolAddress = "N/A";
  // const StreamPool = await hre.ethers.getContractFactory("StreamPool");
  // const streamPool = await StreamPool.deploy();
  // await streamPool.waitForDeployment();
  // streamPoolAddress = await streamPool.getAddress();
  // console.log("✅ StreamPool deployed to:", streamPoolAddress);
  
  console.log("\n📋 Deployment Summary:");
  console.log("=" .repeat(60));
  console.log("Network:           ", hre.network.name);
  console.log("Deployer:          ", deployer.address);
  console.log("InheritanceVault:  ", vaultAddress);
  console.log("StreamPool:        ", streamPoolAddress);
  console.log("=" .repeat(60));
  
  console.log("\n📝 Save to your .env file:");
  console.log(`INHERITANCE_VAULT_ADDRESS=${vaultAddress}`);
  console.log(`STREAM_POOL_ADDRESS=${streamPoolAddress}`);
  console.log(`TEMPO_RPC_URL=https://rpc.moderato.tempo.xyz`);
  
  console.log("\n🔗 Add to frontend config:");
  console.log(`export const INHERITANCE_VAULT_ADDRESS = "${vaultAddress}"`);
  console.log(`export const STREAM_POOL_ADDRESS = "${streamPoolAddress}"`);
  
  // Verify initial state
  console.log("\n🔍 Verifying InheritanceVault...");
  const activeVaults = await inheritanceVault.getActiveVaults();
  console.log("Active vaults:", activeVaults.length);
  
  console.log("\n✨ Deployment complete!");
  
  // Attempt verification on explorer (if not localhost)
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("\n⏳ Waiting 30 seconds before verification...");
    await new Promise(resolve => setTimeout(resolve, 30000));
    
    try {
      console.log("\n🔍 Verifying InheritanceVault on explorer...");
      await hre.run("verify:verify", {
        address: vaultAddress,
        constructorArguments: [],
      });
      console.log("✅ InheritanceVault verified!");
    } catch (error) {
      console.log("⚠️  Verification may have failed:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
