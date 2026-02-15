const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("InheritanceVault", function () {
  let inheritanceVault;
  let mockToken;
  let owner;
  let heir1;
  let heir2;
  let heir3;
  let agent;

  const THIRTY_DAYS = 30 * 24 * 60 * 60;
  const NINETY_DAYS = 90 * 24 * 60 * 60;
  const SEVEN_DAYS = 7 * 24 * 60 * 60;
  const BASIS_POINTS = 10000;

  beforeEach(async function () {
    [owner, heir1, heir2, heir3, agent] = await ethers.getSigners();

    // Deploy mock TIP-20 token
    const MockTIP20 = await ethers.getContractFactory("MockTIP20");
    mockToken = await MockTIP20.deploy("AlphaUSD", "aUSD", 6);
    await mockToken.waitForDeployment();

    // Mint tokens to owner
    await mockToken.mint(owner.address, ethers.parseUnits("10000", 6));

    // Deploy InheritanceVault
    const InheritanceVault = await ethers.getContractFactory("InheritanceVault");
    inheritanceVault = await InheritanceVault.deploy();
    await inheritanceVault.waitForDeployment();
  });

  describe("Vault Creation", function () {
    it("Should create a vault successfully", async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.token).to.equal(await mockToken.getAddress());
      expect(vaultInfo.inactivityPeriod).to.equal(NINETY_DAYS);
      expect(vaultInfo.isActive).to.be.true;
    });

    it("Should prevent creating duplicate vaults", async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );

      await expect(
        inheritanceVault.connect(owner).createVault(
          await mockToken.getAddress(),
          NINETY_DAYS
        )
      ).to.be.revertedWith("Vault already exists");
    });

    it("Should reject invalid inactivity periods", async function () {
      const TOO_SHORT = 20 * 24 * 60 * 60; // 20 days
      await expect(
        inheritanceVault.connect(owner).createVault(
          await mockToken.getAddress(),
          TOO_SHORT
        )
      ).to.be.revertedWith("Invalid inactivity period");
    });

    it("Should emit VaultCreated event", async function () {
      await expect(
        inheritanceVault.connect(owner).createVault(
          await mockToken.getAddress(),
          NINETY_DAYS
        )
      )
        .to.emit(inheritanceVault, "VaultCreated")
        .withArgs(owner.address, await mockToken.getAddress(), NINETY_DAYS);
    });
  });

  describe("Deposits", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );
    });

    it("Should deposit funds successfully", async function () {
      const amount = ethers.parseUnits("1000", 6);
      await mockToken.connect(owner).approve(await inheritanceVault.getAddress(), amount);
      
      await inheritanceVault.connect(owner).deposit(amount);

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.balance).to.equal(amount);
    });

    it("Should reject zero deposits", async function () {
      await expect(
        inheritanceVault.connect(owner).deposit(0)
      ).to.be.revertedWith("Amount must be greater than 0");
    });

    it("Should emit FundsDeposited event", async function () {
      const amount = ethers.parseUnits("1000", 6);
      await mockToken.connect(owner).approve(await inheritanceVault.getAddress(), amount);
      
      await expect(inheritanceVault.connect(owner).deposit(amount))
        .to.emit(inheritanceVault, "FundsDeposited")
        .withArgs(owner.address, await mockToken.getAddress(), amount, amount);
    });

    it("Should update lastActivity on deposit", async function () {
      const amount = ethers.parseUnits("1000", 6);
      await mockToken.connect(owner).approve(await inheritanceVault.getAddress(), amount);
      
      const tx = await inheritanceVault.connect(owner).deposit(amount);
      const receipt = await tx.wait();
      const blockTimestamp = (await ethers.provider.getBlock(receipt.blockNumber)).timestamp;

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.lastActivity).to.equal(blockTimestamp);
    });
  });

  describe("Heir Management", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );
    });

    it("Should add heir successfully", async function () {
      await inheritanceVault.connect(owner).addHeir(
        heir1.address,
        5000, // 50%
        "Alice"
      );

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.heirCount).to.equal(1);
      expect(vaultInfo.totalPercentage).to.equal(5000);

      const heir = await inheritanceVault.getHeir(owner.address, 0);
      expect(heir.heirAddress).to.equal(heir1.address);
      expect(heir.percentage).to.equal(5000);
      expect(heir.name).to.equal("Alice");
    });

    it("Should add multiple heirs", async function () {
      await inheritanceVault.connect(owner).addHeir(heir1.address, 5000, "Alice");
      await inheritanceVault.connect(owner).addHeir(heir2.address, 3000, "Bob");
      await inheritanceVault.connect(owner).addHeir(heir3.address, 2000, "Charlie");

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.heirCount).to.equal(3);
      expect(vaultInfo.totalPercentage).to.equal(10000);
    });

    it("Should update existing heir", async function () {
      await inheritanceVault.connect(owner).addHeir(heir1.address, 5000, "Alice");
      await inheritanceVault.connect(owner).addHeir(heir1.address, 7000, "Alice Updated");

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.heirCount).to.equal(1);
      expect(vaultInfo.totalPercentage).to.equal(7000);

      const heir = await inheritanceVault.getHeir(owner.address, 0);
      expect(heir.percentage).to.equal(7000);
      expect(heir.name).to.equal("Alice Updated");
    });

    it("Should prevent adding self as heir", async function () {
      await expect(
        inheritanceVault.connect(owner).addHeir(owner.address, 5000, "Self")
      ).to.be.revertedWith("Cannot be your own heir");
    });

    it("Should prevent total percentage exceeding 100%", async function () {
      await inheritanceVault.connect(owner).addHeir(heir1.address, 6000, "Alice");
      await expect(
        inheritanceVault.connect(owner).addHeir(heir2.address, 5000, "Bob")
      ).to.be.revertedWith("Total percentage exceeds 100%");
    });

    it("Should remove heir successfully", async function () {
      await inheritanceVault.connect(owner).addHeir(heir1.address, 5000, "Alice");
      await inheritanceVault.connect(owner).addHeir(heir2.address, 5000, "Bob");
      
      await inheritanceVault.connect(owner).removeHeir(heir1.address);

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.heirCount).to.equal(1);
      expect(vaultInfo.totalPercentage).to.equal(5000);
    });

    it("Should emit HeirAdded event", async function () {
      await expect(
        inheritanceVault.connect(owner).addHeir(heir1.address, 5000, "Alice")
      )
        .to.emit(inheritanceVault, "HeirAdded")
        .withArgs(owner.address, heir1.address, 5000, "Alice");
    });

    it("Should emit HeirRemoved event", async function () {
      await inheritanceVault.connect(owner).addHeir(heir1.address, 5000, "Alice");
      
      await expect(inheritanceVault.connect(owner).removeHeir(heir1.address))
        .to.emit(inheritanceVault, "HeirRemoved")
        .withArgs(owner.address, heir1.address);
    });
  });

  describe("Heartbeat", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );
    });

    it("Should update lastActivity", async function () {
      const initialInfo = await inheritanceVault.getVaultInfo(owner.address);
      
      await time.increase(THIRTY_DAYS);
      await inheritanceVault.connect(owner).heartbeat();

      const updatedInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(updatedInfo.lastActivity).to.be.gt(initialInfo.lastActivity);
    });

    it("Should emit Heartbeat event", async function () {
      await expect(inheritanceVault.connect(owner).heartbeat())
        .to.emit(inheritanceVault, "Heartbeat");
    });

    it("Should reset inactivity timer", async function () {
      await time.increase(THIRTY_DAYS);
      await inheritanceVault.connect(owner).heartbeat();

      const isInactive = await inheritanceVault.isInactive(owner.address);
      expect(isInactive).to.be.false;
    });
  });

  describe("Inheritance Distribution", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );

      // Deposit funds
      const amount = ethers.parseUnits("10000", 6);
      await mockToken.connect(owner).approve(await inheritanceVault.getAddress(), amount);
      await inheritanceVault.connect(owner).deposit(amount);

      // Add heirs
      await inheritanceVault.connect(owner).addHeir(heir1.address, 5000, "Alice"); // 50%
      await inheritanceVault.connect(owner).addHeir(heir2.address, 3000, "Bob");   // 30%
      await inheritanceVault.connect(owner).addHeir(heir3.address, 2000, "Charlie"); // 20%
    });

    it("Should distribute inheritance after inactivity period", async function () {
      // Fast forward time
      await time.increase(NINETY_DAYS + 1);

      // Check inactivity
      const isInactive = await inheritanceVault.isInactive(owner.address);
      expect(isInactive).to.be.true;

      // Distribute
      await inheritanceVault.connect(agent).checkAndDistribute(owner.address);

      // Check balances
      const heir1Balance = await mockToken.balanceOf(heir1.address);
      const heir2Balance = await mockToken.balanceOf(heir2.address);
      const heir3Balance = await mockToken.balanceOf(heir3.address);

      expect(heir1Balance).to.equal(ethers.parseUnits("5000", 6)); // 50%
      expect(heir2Balance).to.equal(ethers.parseUnits("3000", 6)); // 30%
      expect(heir3Balance).to.equal(ethers.parseUnits("2000", 6)); // 20%

      // Vault should be deactivated
      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.isActive).to.be.false;
      expect(vaultInfo.balance).to.equal(0);
    });

    it("Should prevent distribution before inactivity period", async function () {
      await time.increase(THIRTY_DAYS); // Only 30 days, not 90

      await expect(
        inheritanceVault.connect(agent).checkAndDistribute(owner.address)
      ).to.be.revertedWith("Vault is still active");
    });

    it("Should prevent distribution with incomplete heir percentages", async function () {
      // Remove one heir to make total < 100%
      await inheritanceVault.connect(owner).removeHeir(heir3.address);
      
      await time.increase(NINETY_DAYS + 1);

      await expect(
        inheritanceVault.connect(agent).checkAndDistribute(owner.address)
      ).to.be.revertedWith("Heir percentages must equal 100%");
    });

    it("Should emit InheritanceDistributed events", async function () {
      await time.increase(NINETY_DAYS + 1);

      await expect(inheritanceVault.connect(agent).checkAndDistribute(owner.address))
        .to.emit(inheritanceVault, "InheritanceDistributed")
        .withArgs(owner.address, heir1.address, ethers.parseUnits("5000", 6), await time.latest() + 1);
    });
  });

  describe("Emergency Withdrawal", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );

      const amount = ethers.parseUnits("5000", 6);
      await mockToken.connect(owner).approve(await inheritanceVault.getAddress(), amount);
      await inheritanceVault.connect(owner).deposit(amount);
    });

    it("Should allow emergency withdrawal", async function () {
      const initialBalance = await mockToken.balanceOf(owner.address);
      
      await inheritanceVault.connect(owner).emergencyWithdraw();

      const finalBalance = await mockToken.balanceOf(owner.address);
      expect(finalBalance).to.equal(initialBalance + ethers.parseUnits("5000", 6));

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.balance).to.equal(0);
      expect(vaultInfo.isActive).to.be.false;
    });

    it("Should emit EmergencyWithdrawal event", async function () {
      await expect(inheritanceVault.connect(owner).emergencyWithdraw())
        .to.emit(inheritanceVault, "EmergencyWithdrawal")
        .withArgs(owner.address, ethers.parseUnits("5000", 6), await time.latest() + 1);
    });

    it("Should prevent non-owner from withdrawing", async function () {
      await expect(
        inheritanceVault.connect(heir1).emergencyWithdraw()
      ).to.be.revertedWith("Not vault owner");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );

      await inheritanceVault.connect(owner).addHeir(heir1.address, 6000, "Alice");
      await inheritanceVault.connect(owner).addHeir(heir2.address, 4000, "Bob");
    });

    it("Should get vault info correctly", async function () {
      const info = await inheritanceVault.getVaultInfo(owner.address);
      expect(info.token).to.equal(await mockToken.getAddress());
      expect(info.isActive).to.be.true;
      expect(info.heirCount).to.equal(2);
      expect(info.totalPercentage).to.equal(10000);
    });

    it("Should get all heirs", async function () {
      const heirs = await inheritanceVault.getAllHeirs(owner.address);
      expect(heirs.length).to.equal(2);
      expect(heirs[0].heirAddress).to.equal(heir1.address);
      expect(heirs[1].heirAddress).to.equal(heir2.address);
    });

    it("Should get time remaining", async function () {
      await time.increase(THIRTY_DAYS);
      
      const timeRemaining = await inheritanceVault.getTimeRemaining(owner.address);
      expect(timeRemaining).to.be.closeTo(NINETY_DAYS - THIRTY_DAYS, 5);
    });

    it("Should get active vaults", async function () {
      const activeVaults = await inheritanceVault.getActiveVaults();
      expect(activeVaults.length).to.equal(1);
      expect(activeVaults[0]).to.equal(owner.address);
    });
  });

  describe("Vault Cancellation", function () {
    beforeEach(async function () {
      await inheritanceVault.connect(owner).createVault(
        await mockToken.getAddress(),
        NINETY_DAYS
      );

      const amount = ethers.parseUnits("3000", 6);
      await mockToken.connect(owner).approve(await inheritanceVault.getAddress(), amount);
      await inheritanceVault.connect(owner).deposit(amount);
    });

    it("Should cancel vault and return funds", async function () {
      const initialBalance = await mockToken.balanceOf(owner.address);
      
      await inheritanceVault.connect(owner).cancelVault();

      const finalBalance = await mockToken.balanceOf(owner.address);
      expect(finalBalance).to.equal(initialBalance + ethers.parseUnits("3000", 6));

      const vaultInfo = await inheritanceVault.getVaultInfo(owner.address);
      expect(vaultInfo.isActive).to.be.false;
    });

    it("Should emit VaultCancelled event", async function () {
      await expect(inheritanceVault.connect(owner).cancelVault())
        .to.emit(inheritanceVault, "VaultCancelled")
        .withArgs(owner.address, await time.latest() + 1);
    });
  });
});
