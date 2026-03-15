// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AxolotlDex
 * @dev Admin-controlled DNA/general attributes registry for species/evolution lines.
 * Designed for lazy application on existing NFTs via AxolotlNFT touchpoints (battle/breeding/sale/wild).
 */
contract AxolotlDex is Ownable {
    uint16 public constant MAX_CHANCE_BPS = 10_000;
    uint8 public constant SPECIES_WILDCARD = type(uint8).max;

    // Trigger bit flags (can be combined)
    uint8 public constant TRIGGER_WILD = 1;
    uint8 public constant TRIGGER_BREEDING = 2;
    uint8 public constant TRIGGER_SALE = 4;
    uint8 public constant TRIGGER_BATTLE = 8;

    struct DNAAttributeTemplate {
        uint256 id;
        string key;
        string name;
        string description;
        uint8 species; // SPECIES_WILDCARD for all
        uint256 evolutionLineId; // 0 for wildcard
        uint8 minMorphStage; // 0=AXOLOL,1=AXOLUMP,2=AXOLOOT
        uint16 chanceBps; // 0..10000
        uint8 triggerMask; // bitmask of trigger constants
        bool active;
        uint256 createdAt;
    }

    uint256 public attributeCounter;
    mapping(uint256 => DNAAttributeTemplate) public dnaAttributes;

    event DNAAttributeAdded(
        uint256 indexed attributeId,
        string key,
        uint8 species,
        uint256 evolutionLineId,
        uint16 chanceBps,
        uint8 triggerMask
    );
    event DNAAttributeActiveSet(uint256 indexed attributeId, bool active);

    function addDNAAttribute(
        string memory key,
        string memory name,
        string memory description,
        uint8 species,
        uint256 evolutionLineId,
        uint8 minMorphStage,
        uint16 chanceBps,
        uint8 triggerMask
    ) external onlyOwner returns (uint256 attributeId) {
        require(bytes(key).length > 0, "Key required");
        require(bytes(name).length > 0, "Name required");
        require(minMorphStage <= 2, "Invalid morph stage");
        require(chanceBps <= MAX_CHANCE_BPS, "Invalid chance");
        require(triggerMask > 0, "Invalid trigger mask");

        attributeId = attributeCounter;
        attributeCounter++;

        dnaAttributes[attributeId] = DNAAttributeTemplate({
            id: attributeId,
            key: key,
            name: name,
            description: description,
            species: species,
            evolutionLineId: evolutionLineId,
            minMorphStage: minMorphStage,
            chanceBps: chanceBps,
            triggerMask: triggerMask,
            active: true,
            createdAt: block.timestamp
        });

        emit DNAAttributeAdded(
            attributeId,
            key,
            species,
            evolutionLineId,
            chanceBps,
            triggerMask
        );
    }

    function setDNAAttributeActive(uint256 attributeId, bool active) external onlyOwner {
        require(attributeId < attributeCounter, "Attribute does not exist");
        dnaAttributes[attributeId].active = active;
        emit DNAAttributeActiveSet(attributeId, active);
    }

    function getDNAAttribute(uint256 attributeId)
        external
        view
        returns (DNAAttributeTemplate memory)
    {
        require(attributeId < attributeCounter, "Attribute does not exist");
        return dnaAttributes[attributeId];
    }
}
