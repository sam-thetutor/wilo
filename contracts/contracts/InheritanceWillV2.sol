// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title InheritanceWillV2 - Multi-Will Digital Inheritance System for Tempo
 * @notice Allows users to create multiple wills for different assets/purposes
 * @dev Non-custodial - funds stay in user's wallet until distribution
 */

interface ITIP20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferWithMemo(address to, uint256 amount, bytes32 memo) external;
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
}

contract InheritanceWillV2 {
    
    // ============ Structs ============
    
    struct Beneficiary {
        address beneficiaryAddress;
        uint256 percentage; // basis points (10000 = 100%)
        string name;
    }
    
    struct Will {
        uint256 willId;
        address owner;
        address token; // TIP-20 token address
        uint256 allocatedAmount; // Amount allocated to this will
        uint256 inactivityPeriod; // in seconds
        uint256 lastActivity;
        bool isActive;
        string willName; // User-defined name for the will
        Beneficiary[] beneficiaries;
        uint256 totalPercentage; // should equal 10000 (100%)
    }
    
    // ============ State Variables ============
    
    mapping(uint256 => Will) public wills; // willId => Will
    mapping(address => uint256[]) public userWills; // owner => array of willIds
    mapping(address => uint256) public willCount; // owner => number of wills
    
    uint256 public nextWillId = 1; // Global will ID counter
    address[] public willOwners; // List of all users who created wills
    mapping(address => bool) public hasCreatedWill; // Track if user ever created a will
    
    uint256 public constant MIN_INACTIVITY_PERIOD = 60; // 1 minute for testing
    uint256 public constant MAX_INACTIVITY_PERIOD = 730 days; // 2 years
    uint256 public constant BASIS_POINTS = 10000; // 100%
    uint256 public constant WARNING_PERIOD = 60; // 1 minute for testing
    
    // ============ Events ============
    
    event WillCreated(
        uint256 indexed willId,
        address indexed owner,
        address indexed token,
        uint256 allocatedAmount,
        uint256 inactivityPeriod,
        string willName
    );
    
    event BeneficiaryAdded(
        uint256 indexed willId,
        address indexed owner,
        address indexed beneficiary,
        uint256 percentage,
        string name
    );
    
    event BeneficiaryRemoved(
        uint256 indexed willId,
        address indexed owner,
        address indexed beneficiary
    );
    
    event Heartbeat(
        uint256 indexed willId,
        address indexed owner,
        uint256 timestamp,
        uint256 nextCheckTime
    );
    
    event InheritanceDistributed(
        uint256 indexed willId,
        address indexed owner,
        address indexed beneficiary,
        uint256 amount,
        uint256 timestamp
    );
    
    event WillCancelled(
        uint256 indexed willId,
        address indexed owner,
        uint256 timestamp
    );
    
    event WillNameUpdated(
        uint256 indexed willId,
        address indexed owner,
        string oldName,
        string newName
    );
    
    // ============ Modifiers ============
    
    modifier onlyWillOwner(uint256 _willId) {
        require(wills[_willId].owner == msg.sender, "Not will owner");
        require(wills[_willId].isActive, "Will is not active");
        _;
    }
    
    modifier willExists(uint256 _willId) {
        require(wills[_willId].owner != address(0), "Will does not exist");
        _;
    }
    
    // ============ Core Functions ============
    
    /**
     * @notice Create a new will
     * @param _token TIP-20 stablecoin address
     * @param _allocatedAmount Amount of tokens to allocate to this will
     * @param _inactivityPeriod Time in seconds before distribution
     * @param _willName User-defined name for this will
     */
    function createWill(
        address _token,
        uint256 _allocatedAmount,
        uint256 _inactivityPeriod,
        string memory _willName
    ) external returns (uint256) {
        require(_token != address(0), "Invalid token address");
        require(_allocatedAmount > 0, "Allocated amount must be greater than 0");
        require(
            _inactivityPeriod >= MIN_INACTIVITY_PERIOD && 
            _inactivityPeriod <= MAX_INACTIVITY_PERIOD,
            "Invalid inactivity period"
        );
        require(bytes(_willName).length > 0, "Will name cannot be empty");
        require(bytes(_willName).length <= 50, "Will name too long");
        
        uint256 willId = nextWillId++;
        
        Will storage newWill = wills[willId];
        newWill.willId = willId;
        newWill.owner = msg.sender;
        newWill.token = _token;
        newWill.allocatedAmount = _allocatedAmount;
        newWill.inactivityPeriod = _inactivityPeriod;
        newWill.lastActivity = block.timestamp;
        newWill.isActive = true;
        newWill.willName = _willName;
        newWill.totalPercentage = 0;
        
        userWills[msg.sender].push(willId);
        willCount[msg.sender]++;
        
        if (!hasCreatedWill[msg.sender]) {
            willOwners.push(msg.sender);
            hasCreatedWill[msg.sender] = true;
        }
        
        emit WillCreated(willId, msg.sender, _token, _allocatedAmount, _inactivityPeriod, _willName);
        
        return willId;
    }
    
    /**
     * @notice Add or update a beneficiary
     * @param _willId The ID of the will
     * @param _beneficiary Address of the beneficiary
     * @param _percentage Percentage in basis points (100 = 1%)
     * @param _name Display name for the beneficiary
     */
    function addBeneficiary(
        uint256 _willId,
        address _beneficiary,
        uint256 _percentage,
        string memory _name
    ) external onlyWillOwner(_willId) {
        require(_beneficiary != address(0), "Invalid beneficiary address");
        require(_beneficiary != msg.sender, "Cannot be your own beneficiary");
        require(_percentage > 0, "Percentage must be greater than 0");
        require(bytes(_name).length > 0, "Beneficiary name cannot be empty");
        
        Will storage will = wills[_willId];
        
        // Check if beneficiary already exists
        for (uint i = 0; i < will.beneficiaries.length; i++) {
            require(
                will.beneficiaries[i].beneficiaryAddress != _beneficiary,
                "Beneficiary already exists"
            );
        }
        
        // Check total percentage doesn't exceed 100%
        require(
            will.totalPercentage + _percentage <= BASIS_POINTS,
            "Total percentage exceeds 100%"
        );
        
        will.beneficiaries.push(Beneficiary({
            beneficiaryAddress: _beneficiary,
            percentage: _percentage,
            name: _name
        }));
        
        will.totalPercentage += _percentage;
        will.lastActivity = block.timestamp;
        
        emit BeneficiaryAdded(_willId, msg.sender, _beneficiary, _percentage, _name);
    }
    
    /**
     * @notice Remove a beneficiary
     * @param _willId The ID of the will
     * @param _beneficiary Address to remove
     */
    function removeBeneficiary(uint256 _willId, address _beneficiary) external onlyWillOwner(_willId) {
        Will storage will = wills[_willId];
        
        for (uint i = 0; i < will.beneficiaries.length; i++) {
            if (will.beneficiaries[i].beneficiaryAddress == _beneficiary) {
                will.totalPercentage -= will.beneficiaries[i].percentage;
                
                // Move last element to deleted position and pop
                will.beneficiaries[i] = will.beneficiaries[will.beneficiaries.length - 1];
                will.beneficiaries.pop();
                
                will.lastActivity = block.timestamp;
                
                emit BeneficiaryRemoved(_willId, msg.sender, _beneficiary);
                return;
            }
        }
        
        revert("Beneficiary not found");
    }
    
    /**
     * @notice Update activity timestamp (check-in)
     * @param _willId The ID of the will
     */
    function heartbeat(uint256 _willId) external onlyWillOwner(_willId) {
        Will storage will = wills[_willId];
        will.lastActivity = block.timestamp;
        
        uint256 nextCheck = block.timestamp + will.inactivityPeriod;
        emit Heartbeat(_willId, msg.sender, block.timestamp, nextCheck);
    }
    
    /**
     * @notice Check if inactive and distribute inheritance
     * @param _willId The ID of the will to check
     */
    function checkAndDistribute(uint256 _willId) external willExists(_willId) {
        Will storage will = wills[_willId];
        require(will.isActive, "Will is not active");
        require(will.totalPercentage == BASIS_POINTS, "Beneficiaries must total 100%");
        
        uint256 inactiveDuration = block.timestamp - will.lastActivity;
        require(inactiveDuration >= will.inactivityPeriod, "Owner is still active");
        
        // Use allocated amount instead of full balance
        ITIP20 token = ITIP20(will.token);
        uint256 allocatedAmount = will.allocatedAmount;
        require(allocatedAmount > 0, "No amount allocated to this will");
        
        // Check allowance
        uint256 allowance = token.allowance(will.owner, address(this));
        require(allowance >= allocatedAmount, "Insufficient allowance from owner");
        
        // Distribute to each beneficiary based on allocated amount
        for (uint i = 0; i < will.beneficiaries.length; i++) {
            Beneficiary memory beneficiary = will.beneficiaries[i];
            uint256 amount = (allocatedAmount * beneficiary.percentage) / BASIS_POINTS;
            
            if (amount > 0) {
                token.transferFrom(will.owner, beneficiary.beneficiaryAddress, amount);
                emit InheritanceDistributed(_willId, will.owner, beneficiary.beneficiaryAddress, amount, block.timestamp);
            }
        }
        
        // Deactivate will after distribution
        will.isActive = false;
    }
    
    /**
     * @notice Cancel a will
     * @param _willId The ID of the will to cancel
     */
    function cancelWill(uint256 _willId) external onlyWillOwner(_willId) {
        Will storage will = wills[_willId];
        will.isActive = false;
        willCount[msg.sender]--;
        
        emit WillCancelled(_willId, msg.sender, block.timestamp);
    }
    
    /**
     * @notice Update inactivity period
     * @param _willId The ID of the will
     * @param _newPeriod New inactivity period in seconds
     */
    function updateInactivityPeriod(uint256 _willId, uint256 _newPeriod) external onlyWillOwner(_willId) {
        require(
            _newPeriod >= MIN_INACTIVITY_PERIOD && 
            _newPeriod <= MAX_INACTIVITY_PERIOD,
            "Invalid inactivity period"
        );
        
        Will storage will = wills[_willId];
        will.inactivityPeriod = _newPeriod;
        will.lastActivity = block.timestamp;
    }
    
    /**
     * @notice Update will name
     * @param _willId The ID of the will
     * @param _newName New name for the will
     */
    function updateWillName(uint256 _willId, string memory _newName) external onlyWillOwner(_willId) {
        require(bytes(_newName).length > 0, "Will name cannot be empty");
        require(bytes(_newName).length <= 50, "Will name too long");
        
        Will storage will = wills[_willId];
        string memory oldName = will.willName;
        will.willName = _newName;
        
        emit WillNameUpdated(_willId, msg.sender, oldName, _newName);
    }
    
    // ============ View Functions ============
    
    /**
     * @notice Get complete information about a will
     * @param _willId The ID of the will
     */
    function getWillInfo(uint256 _willId) external view willExists(_willId) returns (
        address owner,
        address token,
        uint256 balance,
        uint256 inactivityPeriod,
        uint256 lastActivity,
        bool isActive,
        string memory willName,
        uint256 beneficiaryCount,
        uint256 totalPercentage
    ) {
        Will storage will = wills[_willId];
        
        return (
            will.owner,
            will.token,
            will.allocatedAmount,
            will.inactivityPeriod,
            will.lastActivity,
            will.isActive,
            will.willName,
            will.beneficiaries.length,
            will.totalPercentage
        );
    }
    
    /**
     * @notice Get all beneficiaries of a will
     * @param _willId The ID of the will
     */
    function getAllBeneficiaries(uint256 _willId) external view willExists(_willId) returns (Beneficiary[] memory) {
        return wills[_willId].beneficiaries;
    }
    
    /**
     * @notice Get all will IDs for a user
     * @param _owner Address of the will owner
     */
    function getUserWills(address _owner) external view returns (uint256[] memory) {
        return userWills[_owner];
    }
    
    /**
     * @notice Get number of active wills for a user
     * @param _owner Address of the will owner
     */
    function getActiveWillCount(address _owner) external view returns (uint256) {
        uint256[] memory willIds = userWills[_owner];
        uint256 activeCount = 0;
        
        for (uint i = 0; i < willIds.length; i++) {
            if (wills[willIds[i]].isActive) {
                activeCount++;
            }
        }
        
        return activeCount;
    }
    
    /**
     * @notice Check if a will is inactive
     * @param _willId The ID of the will
     */
    function isInactive(uint256 _willId) external view willExists(_willId) returns (bool) {
        Will storage will = wills[_willId];
        if (!will.isActive) return true;
        
        uint256 inactiveDuration = block.timestamp - will.lastActivity;
        return inactiveDuration >= will.inactivityPeriod;
    }
    
    /**
     * @notice Get time remaining before distribution
     * @param _willId The ID of the will
     */
    function getTimeRemaining(uint256 _willId) external view willExists(_willId) returns (uint256) {
        Will storage will = wills[_willId];
        if (!will.isActive) return 0;
        
        uint256 deadline = will.lastActivity + will.inactivityPeriod;
        if (block.timestamp >= deadline) return 0;
        
        return deadline - block.timestamp;
    }
    
    /**
     * @notice Get distributable amount for a will
     * @param _willId The ID of the will
     */
    function getDistributableAmount(uint256 _willId) external view willExists(_willId) returns (uint256) {
        Will storage will = wills[_willId];
        if (!will.isActive) return 0;
        
        ITIP20 token = ITIP20(will.token);
        uint256 balance = token.balanceOf(will.owner);
        uint256 allowance = token.allowance(will.owner, address(this));
        
        return balance < allowance ? balance : allowance;
    }
    
    /**
     * @notice Get all users who have created wills
     */
    function getAllWillOwners() external view returns (address[] memory) {
        return willOwners;
    }
    
    /**
     * @notice Get summary of all active wills (for automation)
     */
    function getActiveWills() external view returns (uint256[] memory) {
        uint256 activeCount = 0;
        
        // Count active wills
        for (uint256 i = 1; i < nextWillId; i++) {
            if (wills[i].isActive) {
                activeCount++;
            }
        }
        
        // Create array of active will IDs
        uint256[] memory activeWillIds = new uint256[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i < nextWillId; i++) {
            if (wills[i].isActive) {
                activeWillIds[index] = i;
                index++;
            }
        }
        
        return activeWillIds;
    }
}
