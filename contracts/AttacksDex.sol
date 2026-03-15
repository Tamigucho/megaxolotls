// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AttacksDex
 * @dev Central attack registry for Petmals creatures.
 * Security/reliability goals:
 *  - single source of truth for attack metadata and learnability constraints
 *  - immutable attack IDs once created (append-only semantics)
 *  - explicit active flag for soft deprecation
 */
contract AttacksDex is Ownable {
    enum MorphStage {
        AXOLOL,
        AXOLUMP,
        AXOLOOT
    }

    enum ElementType {
        NORMAL,
        FIRE,
        WATER,
        ELECTRIC,
        GRASS,
        ICE,
        FIGHTING,
        POISON,
        GROUND,
        FLYING,
        PSYCHIC,
        BUG,
        ROCK,
        GHOST,
        DRAGON,
        DARK,
        STEEL,
        FAIRY,
        PAPER,
        RUBBER,
        SOAP,
        SALT,
        SUGAR,
        SAND,
        EARTH,
        GLASS,
        SHADOW
    }

    struct AttackData {
        uint256 attackId;
        string name;
        ElementType attackType;
        MorphStage minMorphStage;
        bool active;
        bool restrictBodilyTypes;
        bool restrictExternalTypes;
        uint256 createdAt;
    }

    uint256 public attackCounter;
    mapping(uint256 => AttackData) public attacks;
    mapping(uint256 => mapping(ElementType => bool)) public attackAllowedBodilyType;
    mapping(uint256 => mapping(ElementType => bool)) public attackAllowedExternalType;

    event AttackAdded(uint256 indexed attackId, string name, ElementType attackType, MorphStage minMorphStage);
    event AttackActiveSet(uint256 indexed attackId, bool active);

    function addAttack(
        string memory name,
        ElementType attackType,
        MorphStage minMorphStage,
        ElementType[] memory allowedBodilyTypes,
        ElementType[] memory allowedExternalTypes
    ) external onlyOwner returns (uint256 attackId) {
        require(bytes(name).length > 0, "Name required");

        attackId = attackCounter;
        attackCounter++;

        attacks[attackId] = AttackData({
            attackId: attackId,
            name: name,
            attackType: attackType,
            minMorphStage: minMorphStage,
            active: true,
            restrictBodilyTypes: allowedBodilyTypes.length > 0,
            restrictExternalTypes: allowedExternalTypes.length > 0,
            createdAt: block.timestamp
        });

        for (uint256 i = 0; i < allowedBodilyTypes.length; i++) {
            attackAllowedBodilyType[attackId][allowedBodilyTypes[i]] = true;
        }
        for (uint256 i = 0; i < allowedExternalTypes.length; i++) {
            attackAllowedExternalType[attackId][allowedExternalTypes[i]] = true;
        }

        emit AttackAdded(attackId, name, attackType, minMorphStage);
    }

    function setAttackActive(uint256 attackId, bool active) external onlyOwner {
        require(attackId < attackCounter, "Attack does not exist");
        attacks[attackId].active = active;
        emit AttackActiveSet(attackId, active);
    }

    function canLearnAttack(
        uint256 attackId,
        MorphStage currentMorphStage,
        ElementType bodilyType,
        ElementType externalType
    ) external view returns (bool) {
        require(attackId < attackCounter, "Attack does not exist");

        AttackData memory attackData = attacks[attackId];
        if (!attackData.active) {
            return false;
        }

        if (uint8(currentMorphStage) < uint8(attackData.minMorphStage)) {
            return false;
        }

        if (
            attackData.restrictBodilyTypes &&
            !attackAllowedBodilyType[attackId][bodilyType]
        ) {
            return false;
        }

        if (
            attackData.restrictExternalTypes &&
            !attackAllowedExternalType[attackId][externalType]
        ) {
            return false;
        }

        return true;
    }

    function getAttackName(uint256 attackId) external view returns (string memory) {
        require(attackId < attackCounter, "Attack does not exist");
        return attacks[attackId].name;
    }
}
