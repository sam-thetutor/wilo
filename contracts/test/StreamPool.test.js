const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("StreamPool - Multi-Recipient", function () {
  let streamPool;
  let owner, employer1, employer2, recipient1, recipient2, recipient3;
  
  beforeEach(async function () {
    [owner, employer1, employer2, recipient1, recipient2, recipient3] = await ethers.getSigners();
    
    const StreamPool = await ethers.getContractFactory("StreamPool");
    streamPool = await StreamPool.deploy();
    await streamPool.waitForDeployment();
  });
  
  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await streamPool.getTotalStreams()).to.equal(0);
    });
  });
  
  describe("Deposits", function () {
    it("Should allow employer to deposit funds", async function () {
      const depositAmount = ethers.parseEther("1000");
      
      await expect(
        streamPool.connect(employer1).deposit({ value: depositAmount })
      ).to.emit(streamPool, "Deposit")
        .withArgs(employer1.address, depositAmount);
      
      expect(await streamPool.employerBalances(employer1.address)).to.equal(depositAmount);
    });
    
    it("Should maintain separate balances for different employers", async function () {
      const amount1 = ethers.parseEther("1000");
      const amount2 = ethers.parseEther("500");
      
      await streamPool.connect(employer1).deposit({ value: amount1 });
      await streamPool.connect(employer2).deposit({ value: amount2 });
      
      expect(await streamPool.employerBalances(employer1.address)).to.equal(amount1);
      expect(await streamPool.employerBalances(employer2.address)).to.equal(amount2);
    });
  });
  
  describe("Single Recipient Stream", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
    });
    
    it("Should create a single recipient stream", async function () {
      const ratePerSecond = ethers.parseEther("0.01");
      
      await streamPool.connect(employer1).createSingleRecipientStream(
        recipient1.address,
        ratePerSecond
      );
      
      const stream = await streamPool.streams(0);
      expect(stream.employer).to.equal(employer1.address);
      expect(stream.totalRatePerSecond).to.equal(ratePerSecond);
      expect(stream.active).to.equal(true);
      
      expect(await streamPool.recipientShares(0, recipient1.address)).to.equal(100);
    });
  });
  
  describe("Multi-Recipient Stream", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
    });
    
    it("Should create a stream with multiple recipients", async function () {
      const recipients = [
        { account: recipient1.address, shares: 50 },  // 50%
        { account: recipient2.address, shares: 30 },  // 30%
        { account: recipient3.address, shares: 20 }   // 20%
      ];
      
      const totalRate = ethers.parseEther("0.1"); // 0.1 ETH/sec total
      
      await expect(
        streamPool.connect(employer1).createStream(recipients, totalRate)
      ).to.emit(streamPool, "StreamCreated")
        .withArgs(0, employer1.address, totalRate, 3);
      
      const stream = await streamPool.streams(0);
      expect(stream.totalShares).to.equal(100);
      expect(stream.totalRatePerSecond).to.equal(totalRate);
      
      // Verify shares
      expect(await streamPool.recipientShares(0, recipient1.address)).to.equal(50);
      expect(await streamPool.recipientShares(0, recipient2.address)).to.equal(30);
      expect(await streamPool.recipientShares(0, recipient3.address)).to.equal(20);
    });
    
    it("Should reject duplicate recipients", async function () {
      const recipients = [
        { account: recipient1.address, shares: 50 },
        { account: recipient1.address, shares: 50 }  // Duplicate!
      ];
      
      await expect(
        streamPool.connect(employer1).createStream(recipients, ethers.parseEther("0.1"))
      ).to.be.revertedWith("Duplicate recipient");
    });
    
    it("Should reject empty recipients array", async function () {
      await expect(
        streamPool.connect(employer1).createStream([], ethers.parseEther("0.1"))
      ).to.be.revertedWith("Must have at least one recipient");
    });
  });
  
  describe("Proportional Distribution", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
      
      // Create stream: 0.1 ETH/sec split 60/40
      const recipients = [
        { account: recipient1.address, shares: 60 },
        { account: recipient2.address, shares: 40 }
      ];
      
      await streamPool.connect(employer1).createStream(recipients, ethers.parseEther("0.1"));
    });
    
    it("Should distribute payments proportionally", async function () {
      await time.increase(10);
      
      await streamPool.processStream(0);
      
      // Total: 1 ETH (10 sec * 0.1 ETH/sec)
      // Recipient1: 0.6 ETH (60%)
      // Recipient2: 0.4 ETH (40%)
      
      expect(await streamPool.pendingWithdrawals(recipient1.address)).to.equal(ethers.parseEther("0.6"));
      expect(await streamPool.pendingWithdrawals(recipient2.address)).to.equal(ethers.parseEther("0.4"));
    });
    
    it("Should calculate recipient balance correctly", async function () {
      await time.increase(5);
      
      const balance1 = await streamPool.getRecipientStreamBalance(0, recipient1.address);
      const balance2 = await streamPool.getRecipientStreamBalance(0, recipient2.address);
      
      // Total: 0.5 ETH (5 sec * 0.1 ETH/sec)
      expect(balance1).to.equal(ethers.parseEther("0.3")); // 60%
      expect(balance2).to.equal(ethers.parseEther("0.2")); // 40%
    });
  });
  
  describe("Dynamic Recipient Management", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
      
      const recipients = [
        { account: recipient1.address, shares: 100 }
      ];
      
      await streamPool.connect(employer1).createStream(recipients, ethers.parseEther("0.1"));
    });
    
    it("Should add a recipient to existing stream", async function () {
      await expect(
        streamPool.connect(employer1).addRecipient(0, recipient2.address, 50)
      ).to.emit(streamPool, "RecipientAdded")
        .withArgs(0, recipient2.address, 50);
      
      const stream = await streamPool.streams(0);
      expect(stream.totalShares).to.equal(150);
    });
    
    it("Should remove a recipient", async function () {
      await streamPool.connect(employer1).addRecipient(0, recipient2.address, 100);
      
      await expect(
        streamPool.connect(employer1).removeRecipient(0, recipient2.address)
      ).to.emit(streamPool, "RecipientRemoved");
      
      expect(await streamPool.recipientShares(0, recipient2.address)).to.equal(0);
    });
    
    it("Should update recipient shares", async function () {
      await expect(
        streamPool.connect(employer1).updateRecipientShares(0, recipient1.address, 200)
      ).to.emit(streamPool, "RecipientSharesUpdated")
        .withArgs(0, recipient1.address, 200);
      
      expect(await streamPool.recipientShares(0, recipient1.address)).to.equal(200);
    });
    
    it("Should reject non-owner modifications", async function () {
      await expect(
        streamPool.connect(employer2).addRecipient(0, recipient2.address, 50)
      ).to.be.revertedWith("Not stream owner");
    });
  });
  
  describe("Multi-Recipient Instant Withdrawal", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
      
      // Create stream with 3 recipients
      const recipients = [
        { account: recipient1.address, shares: 50 },
        { account: recipient2.address, shares: 30 },
        { account: recipient3.address, shares: 20 }
      ];
      
      await streamPool.connect(employer1).createStream(recipients, ethers.parseEther("0.1"));
    });
    
    it("Should allow each recipient to withdraw their share", async function () {
      await time.increase(10);
      
      // Recipient1 withdraws
      await streamPool.connect(recipient1).withdrawAll();
      expect(await streamPool.pendingWithdrawals(recipient1.address)).to.equal(0);
      
      // Recipient2 withdraws
      await streamPool.connect(recipient2).withdrawAll();
      expect(await streamPool.pendingWithdrawals(recipient2.address)).to.equal(0);
    });
    
    it("Should show correct withdrawable balance for each recipient", async function () {
      await time.increase(10);
      
      const balance1 = await streamPool.getWithdrawableBalance(recipient1.address);
      const balance2 = await streamPool.getWithdrawableBalance(recipient2.address);
      const balance3 = await streamPool.getWithdrawableBalance(recipient3.address);
      
      // Total: 1 ETH
      expect(balance1).to.equal(ethers.parseEther("0.5"));  // 50%
      expect(balance2).to.equal(ethers.parseEther("0.3"));  // 30%
      expect(balance3).to.equal(ethers.parseEther("0.2"));  // 20%
    });
  });
  
  describe("View Functions", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
      
      const recipients = [
        { account: recipient1.address, shares: 60 },
        { account: recipient2.address, shares: 40 }
      ];
      
      await streamPool.connect(employer1).createStream(recipients, ethers.parseEther("0.1"));
    });
    
    it("Should get stream recipients", async function () {
      const recipients = await streamPool.getStreamRecipients(0);
      expect(recipients.length).to.equal(2);
      expect(recipients[0]).to.equal(recipient1.address);
      expect(recipients[1]).to.equal(recipient2.address);
    });
    
    it("Should get recipient info", async function () {
      const [shares, percentage] = await streamPool.getRecipientInfo(0, recipient1.address);
      expect(shares).to.equal(60);
      expect(percentage).to.equal(6000); // 60% = 6000 basis points
    });
    
    it("Should get recipient streams", async function () {
      const streams = await streamPool.getRecipientStreams(recipient1.address);
      expect(streams.length).to.equal(1);
      expect(streams[0]).to.equal(0);
    });
    
    it("Should get detailed stream info", async function () {
      const info = await streamPool.getStreamInfo(0);
      expect(info.employer).to.equal(employer1.address);
      expect(info.totalRatePerSecond).to.equal(ethers.parseEther("0.1"));
      expect(info.totalShares).to.equal(100);
      expect(info.recipientCount).to.equal(2);
      expect(info.active).to.equal(true);
    });
  });
  
  describe("Complex Scenarios", function () {
    it("Should handle recipient receiving from multiple streams", async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
      await streamPool.connect(employer2).deposit({ value: ethers.parseEther("1000") });
      
      // Employer1 creates stream with recipient1 (50% of 0.1 ETH/sec)
      await streamPool.connect(employer1).createStream(
        [
          { account: recipient1.address, shares: 50 },
          { account: recipient2.address, shares: 50 }
        ],
        ethers.parseEther("0.1")
      );
      
      // Employer2 creates stream with recipient1 (100% of 0.05 ETH/sec)
      await streamPool.connect(employer2).createSingleRecipientStream(
        recipient1.address,
        ethers.parseEther("0.05")
      );
      
      await time.increase(10);
      
      // Recipient1 should get: 0.5 ETH (from stream 0) + 0.5 ETH (from stream 1) = 1 ETH
      const balance = await streamPool.getWithdrawableBalance(recipient1.address);
      expect(balance).to.equal(ethers.parseEther("1.0"));
    });
    
    it("Should handle dynamic share changes", async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
      
      await streamPool.connect(employer1).createStream(
        [{ account: recipient1.address, shares: 100 }],
        ethers.parseEther("0.1")
      );
      
      await time.increase(5);
      await streamPool.processStream(0);
      
      // Recipient1 earned 0.5 ETH (5 sec * 0.1)
      let pending = await streamPool.pendingWithdrawals(recipient1.address);
      expect(pending).to.equal(ethers.parseEther("0.5"));
      
      // Add recipient2 with equal shares
      await streamPool.connect(employer1).addRecipient(0, recipient2.address, 100);
      
      await time.increase(5);
      await streamPool.processStream(0);
      
      // Next 0.5 ETH split 50/50
      pending = await streamPool.pendingWithdrawals(recipient1.address);
      expect(pending).to.equal(ethers.parseEther("0.75")); // 0.5 + 0.25
      
      pending = await streamPool.pendingWithdrawals(recipient2.address);
      expect(pending).to.equal(ethers.parseEther("0.25"));
    });
  });
  
  describe("Edge Cases", function () {
    beforeEach(async function () {
      await streamPool.connect(employer1).deposit({ value: ethers.parseEther("1000") });
    });
    
    it("Should handle unequal share distributions", async function () {
      const recipients = [
        { account: recipient1.address, shares: 7 },
        { account: recipient2.address, shares: 3 }
      ];
      
      await streamPool.connect(employer1).createStream(recipients, ethers.parseEther("0.1"));
      
      await time.increase(10);
      await streamPool.processStream(0);
      
      // 70/30 split of 1 ETH
      expect(await streamPool.pendingWithdrawals(recipient1.address)).to.equal(ethers.parseEther("0.7"));
      expect(await streamPool.pendingWithdrawals(recipient2.address)).to.equal(ethers.parseEther("0.3"));
    });
    
    it("Should handle removing all recipients except one", async function () {
      await streamPool.connect(employer1).createStream(
        [
          { account: recipient1.address, shares: 50 },
          { account: recipient2.address, shares: 50 }
        ],
        ethers.parseEther("0.1")
      );
      
      await streamPool.connect(employer1).removeRecipient(0, recipient2.address);
      
      await time.increase(10);
      await streamPool.processStream(0);
      
      // Recipient1 gets everything
      expect(await streamPool.pendingWithdrawals(recipient1.address)).to.equal(ethers.parseEther("1.0"));
      expect(await streamPool.pendingWithdrawals(recipient2.address)).to.equal(0);
    });
  });
});
