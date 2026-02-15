// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title InheritanceVault - Non-Custodial Digital Inheritance System for Tempo
 * @notice Automates crypto inheritance through inactivity-based distribution WITHOUT locking funds
 * @dev Uses approval-based model - funds stay in user's wallet until distribution
 */

interface ITIP20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferWithMemo(address to, uint256 amount, bytes32 memo) external;
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
}

contract InheritanceVault {
    
    // ============ Structs ============
    
    struct Heir {
        address heirAddress;
        uint256 percentage; // basis points (10000 = 100%)
        string name; // Optional: for UI display
    }
    
    struct Vault {
        address owner;
        address token; // TIP-20 token address
        uint256 inactivityPeriod; // in seconds
        uint256 lastActivity;
        bool isActive;
        Heir[] heirs;
        uint256 totalPercentage; // should equal 10000 (100%)
    }
    
    // ============ State Variables ============
    
    mapping(address => Vault) public vaults;
    address[] public vaultOwners;
    
    uint256 public constant MIN_INACTIVITY_PERIOD = 30 days;
    uint256 public constant MAX_INACTIVITY_PERIOD = 730 days; // 2 years
    uint256 public constant BASIS_POINTS = 10000; // 100%
    uint256 public constant WARNING_PERIOD = 7 days; // Warning before distribution
    
    // ============ Events ============
    
    event VaultCreated(
        address indexed owner,
        address indexed token,
        uint256 inactivityPeriod
    );
    
    event HeirAdded(
        address indexed owner,
        address indexed heir,
        uint256 percentage,
        string name
    );
    
    event HeirRemoved(
        address indexed owner,
        address indexed heir
    );
    
    event Heartbeat(
        address indexed owner,
        uint256 timestamp,
        uint256 nextCheckTime
    );
    
    event InheritanceDistributed(
        address indexed owner,
        address indexed heir,
        uint256 amount,
        uint256 timestamp
    );
    
    event VaultCancelled(
        address indexed owner,
        uint256 timestamp
    );
    
    // ============ Modifiers ============
    
    modifier onlyVaultOwner() {
        require(vaults[msg.sender].owner == msg.sender, "Not vault owner");
        _;
    }
    
    modifier vaultExists(address owner) {
        require(vaults[owner].isActive, "Vault does not exist");
        _;
    }
    
    // ============ Core Functions ============
    
    /**
     * @notice Create a new inheritance vault
     * @param _token TIP-20 stablecoin address
     * @param _inactivityPeriod Time in seconds before distribution
     */
    function createVault(
        address _token,
        uint256 _inactivityPeriod
    ) external {
        require(vaults[msg.sender].owner == address(0), "Vault already exists");
        require(_token != address(0), "Invalid token address");
        require(
            _inactivityPeriod >= MIN_INACTIVITY_PERIOD && 
            _inactivityPeriod <= MAX_INACTIVITY_PERIOD,
            "Invalid inactivity period"
        );
        
        Vault storage vault = vaults[msg.sender];
        vault.owner = msg.sender;
        vault.token = _token;
        vault.inactivityPeriod = _inactivityPeriod;
        vault.lastActivity = block.timestamp;
        vault.isActive = true;
        vault.totalPercentage = 0;
        
        vaultOwners.push(msg.sender);
        
        emit VaultCreated(msg.sender, _token, _inactivityPeriod);
    }
    
    /**
     * @notice NO DEPOSIT NEEDED - Funds stay in your wallet!
     * @dev Users should approve this contract to spend tokens using ERC20.approve()
     *      This gives the contract permission to transfer funds ONLY when distribution happens
     *      User maintains 100% control and can spend/use tokens normally
     */
    
    /**
     * @notice Add or update an heir
     * @param _heir Address of the heir
     * @param _percentage Percentage in basis points (100 = 1%)
     * @param _name Display name for the heir
     */
    function addHeir(
        address _heir,
        uint256 _percentage,
        string memory _name
    ) external onlyVaultOwner {
        require(_heir != address(0), "Invalid heir address");
        require(_heir != msg.sender, "Cannot be your own heir");
        require(_percentage > 0, "Percentage must be greater than 0");
        
        Vault storage vault = vaults[msg.sender];
        
        // Check if heir already exists
        bool exists = false;
        for (uint256 i = 0; i < vault.heirs.length; i++) {
            if (vault.heirs[i].heirAddress == _heir) {
                // Update existing heir
                vault.totalPercentage = vault.totalPercentage - vault.heirs[i].percentage + _percentage;
                vault.heirs[i].percentage = _percentage;
                vault.heirs[i].name = _name;
                exists = true;
                break;
            }
        }
        
        if (!exists) {
            // Add new heir
            vault.heirs.push(Heir({
                heirAddress: _heir,
                percentage: _percentage,
                name: _name
            }));
            vault.totalPercentage += _percentage;
        }
        
        require(vault.totalPercentage <= BASIS_POINTS, "Total percentage exceeds 100%");
        
        vault.lastActivity = block.timestamp;
        
        emit HeirAdded(msg.sender, _heir, _percentage, _name);
    }
    
    /**
     * @notice Remove an heir
     * @param _heir Address of the heir to remove
     */
    function removeHeir(address _heir) external onlyVaultOwner {
        Vault storage vault = vaults[msg.sender];
        
        for (uint256 i = 0; i < vault.heirs.length; i++) {
            if (vault.heirs[i].heirAddress == _heir) {
                vault.totalPercentage -= vault.heirs[i].percentage;
                
                // Remove by swapping with last element
                vault.heirs[i] = vault.heirs[vault.heirs.length - 1];
                vault.heirs.pop();
                
                vault.lastActivity = block.timestamp;
                
                emit HeirRemoved(msg.sender, _heir);
                return;
            }
        }
        
        revert("Heir not found");
    }
    
    /**
     * @notice User activity check-in (resets inactivity timer)
     */
    function heartbeat() external onlyVaultOwner {
        Vault storage vault = vaults[msg.sender];
        vault.lastActivity = block.timestamp;
        
        uint256 nextCheck = block.timestamp + vault.inactivityPeriod;
        
        emit Heartbeat(msg.sender, block.timestamp, nextCheck);
    }
    
    /**
     * @notice Check if a vault is inactive and distribute inheritance
     * @param _owner Address of the vault owner to check
     * @dev Pulls funds from owner's wallet based on allowance - NO CUSTODY
     */
    function checkAndDistribute(address _owner) external vaultExists(_owner) {
        Vault storage vault = vaults[_owner];
        
        require(
            block.timestamp >= vault.lastActivity + vault.inactivityPeriod,
            "Vault is still active"
        );
        
        require(vault.heirs.length > 0, "No heirs configured");
        require(vault.totalPercentage == BASIS_POINTS, "Heir percentages must equal 100%");
        
        ITIP20 token = ITIP20(vault.token);
        
        // Get owner's current wallet balance
        uint256 ownerBalance = token.balanceOf(_owner);
        require(ownerBalance > 0, "Owner has no tokens");
        
        // Get how much we're allowed to transfer
        uint256 allowance = token.allowance(_owner, address(this));
        require(allowance > 0, "No allowance set");
        
        // We can only distribute what's available AND allowed
        uint256 distributableAmount = ownerBalance < allowance ? ownerBalance : allowance;
        require(distributableAmount > 0, "Nothing to distribute");
        
        // Distribute to heirs by pulling from owner's wallet
        for (uint256 i = 0; i < vault.heirs.length; i++) {
            Heir memory heir = vault.heirs[i];
            uint256 amount = (distributableAmount * heir.percentage) / BASIS_POINTS;
            
            if (amount > 0) {
                // Pull from owner's wallet and send to heir
                require(
                    token.transferFrom(_owner, heir.heirAddress, amount),
                    "Transfer failed"
                );
                
                emit InheritanceDistributed(_owner, heir.heirAddress, amount, block.timestamp);
            }
        }
        
        // Mark vault as inactive after distribution
        vault.isActive = false;
        
        // Note: We don't delete the vault to keep historical records
    }
    
    /**
     * @notice Cancel vault (funds already in your wallet - nothing to withdraw!)
     * @dev Simply deactivates the vault - user always had full control of funds
     */
    function cancelVault() external onlyVaultOwner {
        Vault storage vault = vaults[msg.sender];
        vault.isActive = false;
        
        emit VaultCancelled(msg.sender, block.timestamp);
    }
    
    /**
     * @notice Update inactivity period
     * @param _newPeriod New period in seconds
     */
    function updateInactivityPeriod(uint256 _newPeriod) external onlyVaultOwner {
        require(
            _newPeriod >= MIN_INACTIVITY_PERIOD && 
            _newPeriod <= MAX_INACTIVITY_PERIOD,
            "Invalid inactivity period"
        );
        
        Vault storage vault = vaults[msg.sender];
        vault.inactivityPeriod = _newPeriod;
        vault.lastActivity = block.timestamp; // Reset timer
        
        emit Heartbeat(msg.sender, block.timestamp, block.timestamp + _newPeriod);
    }
    
    // ============ View Functions ============
    
    /**
     * @notice Get vault information including user's wallet balance
     * @param _owner Address of the vault owner
     * @return token Token address
     * @return balance Owner's current wallet balance (NOT locked!)
     * @return inactivityPeriod Inactivity period in seconds
     * @return lastActivity Last activity timestamp
     * @return isActive Whether vault is active
     * @return heirCount Number of heirs
     * @return totalPercentage Total percentage allocated
     */
    function getVaultInfo(address _owner) external view returns (
        address token,
        uint256 balance,
        uint256 inactivityPeriod,
        uint256 lastActivity,
        bool isActive,
        uint256 heirCount,
        uint256 totalPercentage
    ) {
        Vault storage vault = vaults[_owner];
        ITIP20 tokenContract = ITIP20(vault.token);
        
        // Return owner's CURRENT wallet balance, not a locked amount
        uint256 ownerBalance = vault.isActive ? tokenContract.balanceOf(_owner) : 0;
        
        return (
            vault.token,
            ownerBalance,
            vault.inactivityPeriod,
            vault.lastActivity,
            vault.isActive,
            vault.heirs.length,
            vault.totalPercentage
        );
    }
    
    /**
     * @notice Get distributable amount (min of balance and allowance)
     * @param _owner Address of the vault owner
     * @return amount Amount that can be distributed to heirs
     */
    function getDistributableAmount(address _owner) external view returns (uint256) {
        Vault storage vault = vaults[_owner];
        if (!vault.isActive) return 0;
        
        ITIP20 token = ITIP20(vault.token);
        uint256 ownerBalance = token.balanceOf(_owner);
        uint256 allowance = token.allowance(_owner, address(this));
        
        return ownerBalance < allowance ? ownerBalance : allowance;
    }
    
    /**
     * @notice Get heir information
     * @param _owner Address of the vault owner
     * @param _index Index of the heir
     */
    function getHeir(address _owner, uint256 _index) external view returns (
        address heirAddress,
        uint256 percentage,
        string memory name
    ) {
        require(_index < vaults[_owner].heirs.length, "Invalid heir index");
        Heir memory heir = vaults[_owner].heirs[_index];
        return (heir.heirAddress, heir.percentage, heir.name);
    }
    
    /**
     * @notice Check if vault is inactive
     * @param _owner Address of the vault owner
     */
    function isInactive(address _owner) external view returns (bool) {
        Vault storage vault = vaults[_owner];
        return block.timestamp >= vault.lastActivity + vault.inactivityPeriod;
    }
    
    /**
     * @notice Get time remaining until distribution
     * @param _owner Address of the vault owner
     */
    function getTimeRemaining(address _owner) external view returns (uint256) {
        Vault storage vault = vaults[_owner];
        uint256 deadline = vault.lastActivity + vault.inactivityPeriod;
        
        if (block.timestamp >= deadline) {
            return 0;
        }
        
        return deadline - block.timestamp;
    }
    
    /**
     * @notice Get all vault owners
     */
    function getAllVaultOwners() external view returns (address[] memory) {
        return vaultOwners;
    }
    
    /**
     * @notice Get all active vaults (for agent monitoring)
     */
    function getActiveVaults() external view returns (address[] memory) {
        uint256 activeCount = 0;
        
        // Count active vaults
        for (uint256 i = 0; i < vaultOwners.length; i++) {
            if (vaults[vaultOwners[i]].isActive) {
                activeCount++;
            }
        }
        
        // Create array of active vault owners
        address[] memory activeVaults = new address[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < vaultOwners.length; i++) {
            if (vaults[vaultOwners[i]].isActive) {
                activeVaults[index] = vaultOwners[i];
                index++;
            }
        }
        
        return activeVaults;
    }
    
    /**
     * @notice Get all heirs for a vault
     * @param _owner Address of the vault owner
     */
    function getAllHeirs(address _owner) external view returns (Heir[] memory) {
        return vaults[_owner].heirs;
    }
}
