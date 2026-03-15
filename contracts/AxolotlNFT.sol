// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

interface IAttacksDex {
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

    function canLearnAttack(
        uint256 attackId,
        MorphStage currentMorphStage,
        ElementType bodilyType,
        ElementType externalType
    ) external view returns (bool);

    function getAttackName(uint256 attackId) external view returns (string memory);
}

interface IAxolotlDex {
    struct DNAAttributeTemplate {
        uint256 id;
        string key;
        string name;
        string description;
        uint8 species;
        uint256 evolutionLineId;
        uint8 minMorphStage;
        uint16 chanceBps;
        uint8 triggerMask;
        bool active;
        uint256 createdAt;
    }

    function attributeCounter() external view returns (uint256);
    function getDNAAttribute(uint256 attributeId)
        external
        view
        returns (DNAAttributeTemplate memory);
}

/**
 * @title AxolotlNFT
 * @dev ERC-721 NFT contract for Megaxolotls game
 * Each Axolotl is a unique NFT with metadata stored on-chain
 */
contract AxolotlNFT is ERC721, ERC721Enumerable, ERC721Burnable, Ownable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIdCounter;

    // Pet species enum
    enum PetSpecies {
        AXOLOTL,
        OTHER_SPECIES_1,
        OTHER_SPECIES_2,
        OTHER_SPECIES_3
    }

    // Axolotl color variations
    enum AxolotlColor {
        LEUCISTIC,
        MELANOID,
        GOLDEN,
        COPPER,
        WILD,
        ALBINO
    }

    // Morph stages for axolotls
    enum MorphStage {
        AXOLOL,      // Young stage (level 1)
        AXOLUMP,     // Adult stage (level 20)
        AXOLOOT      // Elder stage (level 50)
    }

    // Elemental types (pokemon base + custom + aliases)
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

    struct TypeLoadout {
        ElementType bodilyType;
        ElementType externalType;
    }

    // Pet metadata structure
    struct PetMetadata {
        string name;
        PetSpecies species;
        uint256 evolutionLineId;
        uint256 level;
        uint256 experience;
        uint256 createdAt;
        address creator;
        // Axolotl-specific fields
        AxolotlColor axolotlColor;  // Only used for axolotls
        MorphStage morphStage;      // Only used for axolotls
    }

    // Mapping from tokenId to metadata
    mapping(uint256 => PetMetadata) public petMetadata;

    // Mapping for breeding cooldown (tokenId => last breeding timestamp)
    mapping(uint256 => uint256) public lastBreedingTime;

    // Evolution DNA configuration (tokenId => morphStage => loadout)
    mapping(uint256 => mapping(MorphStage => TypeLoadout)) private evolutionTypeDNA;

    // External attacks registry (AttacksDex)
    address public attacksDex;
    address public axolotlDex;

    // Trigger bit flags for lazy DNA attribute rollout.
    uint8 public constant TRIGGER_WILD = 1;
    uint8 public constant TRIGGER_BREEDING = 2;
    uint8 public constant TRIGGER_SALE = 4;
    uint8 public constant TRIGGER_BATTLE = 8;
    uint8 public constant SPECIES_WILDCARD = type(uint8).max;

    // Lazy-applied DNA attributes from AxolotlDex
    mapping(uint256 => mapping(uint256 => bool)) public hasDNAAttribute;
    mapping(uint256 => uint256[]) private tokenDNAAttributeIds;
    mapping(uint256 => uint256) public tokenDNALastSyncedAttributeCount;

    // Learned attacks by pet
    mapping(uint256 => mapping(uint256 => bool)) public hasLearnedAttack;
    mapping(uint256 => uint256[]) private learnedAttackIds;
    
    // Breeding cooldown duration (24 hours)
    uint256 public constant BREEDING_COOLDOWN = 24 hours;

    // Events
    event PetMinted(
        uint256 indexed tokenId,
        address indexed owner,
        string name,
        PetSpecies species
    );

    event PetLeveledUp(uint256 indexed tokenId, uint256 newLevel);

    event AxolotlMorphed(
        uint256 indexed tokenId,
        MorphStage oldStage,
        MorphStage newStage
    );

    event OffspringBred(
        uint256 indexed parentId1,
        uint256 indexed parentId2,
        uint256 indexed offspringId,
        address breeder
    );

    event EvolutionTypeConfigured(
        uint256 indexed tokenId,
        MorphStage indexed stage,
        ElementType bodilyType,
        ElementType externalType
    );

    event AttackLearned(
        uint256 indexed tokenId,
        uint256 indexed attackId,
        string attackName
    );

    event AttacksDexUpdated(address indexed oldDex, address indexed newDex);
    event AxolotlDexUpdated(address indexed oldDex, address indexed newDex);
    event DNAAttributeApplied(
        uint256 indexed tokenId,
        uint256 indexed attributeId,
        uint8 trigger
    );

    constructor() ERC721("MegaxolotlsNFT", "AXOLOTL") {}

    /**
     * @dev Mint a new Pet NFT
     * @param name The name of the Pet
     * @param species The species of the Pet
     * @param axolotlColor The color code (only for axolotls)
     */
    function mintPet(
        string memory name,
        PetSpecies species,
        AxolotlColor axolotlColor
    ) public returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        _safeMint(msg.sender, tokenId);

        petMetadata[tokenId] = PetMetadata({
            name: name,
            species: species,
            evolutionLineId: uint256(species) + 1,
            level: 1,
            experience: 0,
            createdAt: block.timestamp,
            creator: msg.sender,
            axolotlColor: axolotlColor,
            morphStage: MorphStage.AXOLOL  // Start at young stage for axolotls
        });

        _initializeDefaultEvolutionTypeDNA(tokenId);

        emit PetMinted(tokenId, msg.sender, name, species);

        return tokenId;
    }

    /**
     * @dev Mint a new Axolotl NFT (convenience function)
     */
    function mintAxolotl(
        string memory name,
        AxolotlColor color
    ) public returns (uint256) {
        return mintPet(name, PetSpecies.AXOLOTL, color);
    }

    /**
     * @dev Get Pet metadata
     */
    function getPetMetadata(uint256 tokenId)
        public
        view
        returns (PetMetadata memory)
    {
        require(_exists(tokenId), "Token does not exist");
        return petMetadata[tokenId];
    }

    /**
     * @dev Get Axolotl metadata (backward compatibility)
     */
    function getAxolotlMetadata(uint256 tokenId)
        public
        view
        returns (PetMetadata memory)
    {
        require(_exists(tokenId), "Token does not exist");
        return petMetadata[tokenId];
    }

    /**
     * @dev Update Pet experience (called by game contract)
     */
    function addExperience(uint256 tokenId, uint256 amount) public {
        require(_exists(tokenId), "Token does not exist");
        petMetadata[tokenId].experience += amount;

        // Level up every 100 experience (adjusted for better progression)
        uint256 newLevel = (petMetadata[tokenId].experience / 100) + 1;
        if (newLevel > petMetadata[tokenId].level) {
            petMetadata[tokenId].level = newLevel;
            emit PetLeveledUp(tokenId, newLevel);
            
            // Check for morph stage evolution (axolotls only)
            if (petMetadata[tokenId].species == PetSpecies.AXOLOTL) {
                _checkAndEvolveAxolotl(tokenId, newLevel);
            }
        }
    }

    /**
     * @dev Add experience and automatically evolve (convenience function for game logic)
     * Returns the new level and morph stage
     */
    function addExperienceWithEvolution(uint256 tokenId, uint256 amount)
        public
        returns (uint256 newLevel, MorphStage newMorphStage, bool evolved)
    {
        require(_exists(tokenId), "Token does not exist");
        
        uint256 oldLevel = petMetadata[tokenId].level;
        MorphStage oldMorphStage = petMetadata[tokenId].morphStage;
        
        // Add experience
        petMetadata[tokenId].experience += amount;
        
        // Calculate new level
        newLevel = (petMetadata[tokenId].experience / 100) + 1;
        
        // Update level and check for evolution
        if (newLevel > oldLevel) {
            petMetadata[tokenId].level = newLevel;
            emit PetLeveledUp(tokenId, newLevel);
            
            // Check for morph stage evolution (axolotls only)
            if (petMetadata[tokenId].species == PetSpecies.AXOLOTL) {
                _checkAndEvolveAxolotl(tokenId, newLevel);
            }
        }
        
        newMorphStage = petMetadata[tokenId].morphStage;
        evolved = (newMorphStage != oldMorphStage);
        
        return (newLevel, newMorphStage, evolved);
    }

    /**
     * @dev Check if axolotl should evolve to next morph stage
     */
    function _checkAndEvolveAxolotl(uint256 tokenId, uint256 newLevel) internal {
        MorphStage currentStage = petMetadata[tokenId].morphStage;
        MorphStage newStage = currentStage;

        if (newLevel >= 50 && currentStage != MorphStage.AXOLOOT) {
            newStage = MorphStage.AXOLOOT;
        } else if (newLevel >= 20 && currentStage == MorphStage.AXOLOL) {
            newStage = MorphStage.AXOLUMP;
        }

        if (newStage != currentStage) {
            petMetadata[tokenId].morphStage = newStage;
            emit AxolotlMorphed(tokenId, currentStage, newStage);
        }
    }

    /**
     * @dev Get current morph stage of an axolotl
     */
    function getAxolotlMorphStage(uint256 tokenId)
        public
        view
        returns (MorphStage)
    {
        require(_exists(tokenId), "Token does not exist");
        return petMetadata[tokenId].morphStage;
    }

    /**
     * @dev Get current level of a pet
     */
    function getPetLevel(uint256 tokenId)
        public
        view
        returns (uint256)
    {
        require(_exists(tokenId), "Token does not exist");
        return petMetadata[tokenId].level;
    }

    /**
     * @dev Get current experience of a pet
     */
    function getPetExperience(uint256 tokenId)
        public
        view
        returns (uint256)
    {
        require(_exists(tokenId), "Token does not exist");
        return petMetadata[tokenId].experience;
    }

    /**
     * @dev Get total Pets minted
     */
    function getTotalPets() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    /**
     * @dev Get all Pets owned by an address
     */
    function getPetsByOwner(address owner)
        public
        view
        returns (uint256[] memory)
    {
        uint256 balance = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](balance);

        for (uint256 i = 0; i < balance; i++) {
            tokenIds[i] = tokenOfOwnerByIndex(owner, i);
        }

        return tokenIds;
    }

    /**
     * @dev Get all Axolotls owned by an address (backward compatibility)
     */
    function getAxolotlsByOwner(address owner)
        public
        view
        returns (uint256[] memory)
    {
        return getPetsByOwner(owner);
    }

    // Required overrides
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override(ERC721, ERC721Enumerable) returns (address) {
        address previousOwner = super._update(to, tokenId, auth);

        // Lazy rollout for existing NFTs: apply new DNA attributes on transfer/sale touchpoint.
        if (previousOwner != address(0) && to != address(0) && axolotlDex != address(0)) {
            _syncDNAAttributes(tokenId, TRIGGER_SALE);
        }

        return previousOwner;
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /**
     * @dev Breed two Axolotls to create offspring
     * @param parentId1 Token ID of first parent
     * @param parentId2 Token ID of second parent
     * @param offspringName Name for the offspring
     * @param offspringColor Color for the offspring
     * @return offspringId Token ID of the new offspring
     */
    function breedAxolotls(
        uint256 parentId1,
        uint256 parentId2,
        string memory offspringName,
        AxolotlColor offspringColor
    ) public returns (uint256 offspringId) {
        // Validate parents exist
        require(_exists(parentId1), "Parent 1 does not exist");
        require(_exists(parentId2), "Parent 2 does not exist");
        
        // Validate parents are axolotls
        require(
            petMetadata[parentId1].species == PetSpecies.AXOLOTL,
            "Parent 1 must be an Axolotl"
        );
        require(
            petMetadata[parentId2].species == PetSpecies.AXOLOTL,
            "Parent 2 must be an Axolotl"
        );
        
        // Validate caller owns both parents
        require(
            ownerOf(parentId1) == msg.sender,
            "You must own Parent 1"
        );
        require(
            ownerOf(parentId2) == msg.sender,
            "You must own Parent 2"
        );

        _syncDNAAttributes(parentId1, TRIGGER_BREEDING);
        _syncDNAAttributes(parentId2, TRIGGER_BREEDING);
        
        // Check breeding cooldown
        require(
            block.timestamp >= lastBreedingTime[parentId1] + BREEDING_COOLDOWN,
            "Parent 1 is on breeding cooldown"
        );
        require(
            block.timestamp >= lastBreedingTime[parentId2] + BREEDING_COOLDOWN,
            "Parent 2 is on breeding cooldown"
        );
        
        // Mint offspring
        offspringId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(msg.sender, offspringId);
        
        // Set offspring metadata (inherits from parents)
        petMetadata[offspringId] = PetMetadata({
            name: offspringName,
            species: PetSpecies.AXOLOTL,
            evolutionLineId: petMetadata[parentId1].evolutionLineId,
            level: 1,
            experience: 0,
            createdAt: block.timestamp,
            creator: msg.sender,
            axolotlColor: offspringColor,
            morphStage: MorphStage.AXOLOL
        });

        _inheritEvolutionDNA(parentId1, parentId2, offspringId);
        _syncDNAAttributes(offspringId, TRIGGER_BREEDING);
        
        // Set breeding cooldown for parents
        lastBreedingTime[parentId1] = block.timestamp;
        lastBreedingTime[parentId2] = block.timestamp;
        
        // Emit breeding event
        emit OffspringBred(parentId1, parentId2, offspringId, msg.sender);
        
        return offspringId;
    }

    /**
     * @dev Check if an Axolotl can breed (not on cooldown)
     */
    function canBreed(uint256 tokenId) public view returns (bool) {
        require(_exists(tokenId), "Token does not exist");
        return block.timestamp >= lastBreedingTime[tokenId] + BREEDING_COOLDOWN;
    }

    /**
     * @dev Get remaining breeding cooldown time in seconds
     */
    function getBreedingCooldown(uint256 tokenId)
        public
        view
        returns (uint256)
    {
        require(_exists(tokenId), "Token does not exist");
        uint256 cooldownEnd = lastBreedingTime[tokenId] + BREEDING_COOLDOWN;
        if (block.timestamp >= cooldownEnd) {
            return 0;
        }
        return cooldownEnd - block.timestamp;
    }

    /**
     * @dev Get morph stage name for display
     */
    function getMorphStageName(MorphStage stage)
        public
        pure
        returns (string memory)
    {
        if (stage == MorphStage.AXOLOL) return "Axolol";
        if (stage == MorphStage.AXOLUMP) return "Axolump";
        if (stage == MorphStage.AXOLOOT) return "Axoloot";
        return "Unknown";
    }

    /**
     * @dev Configure elemental type loadout for a specific evolution stage.
     * Can be called by token owner or approved operator.
     */
    function configureEvolutionTypeLoadout(
        uint256 tokenId,
        MorphStage stage,
        ElementType bodilyType,
        ElementType externalType
    ) public {
        require(_exists(tokenId), "Token does not exist");
        require(_isAuthorizedForToken(msg.sender, tokenId), "Not authorized");

        evolutionTypeDNA[tokenId][stage] = TypeLoadout({
            bodilyType: bodilyType,
            externalType: externalType
        });

        emit EvolutionTypeConfigured(tokenId, stage, bodilyType, externalType);
    }

    function getEvolutionTypeLoadout(uint256 tokenId, MorphStage stage)
        public
        view
        returns (TypeLoadout memory)
    {
        require(_exists(tokenId), "Token does not exist");
        return evolutionTypeDNA[tokenId][stage];
    }

    function getCurrentTypeLoadout(uint256 tokenId)
        public
        view
        returns (TypeLoadout memory)
    {
        require(_exists(tokenId), "Token does not exist");
        MorphStage stage = petMetadata[tokenId].morphStage;
        return evolutionTypeDNA[tokenId][stage];
    }

    function setAttacksDex(address newDex) public onlyOwner {
        require(newDex != address(0), "Invalid dex address");
        address oldDex = attacksDex;
        attacksDex = newDex;
        emit AttacksDexUpdated(oldDex, newDex);
    }

    function setAxolotlDex(address newDex) public onlyOwner {
        require(newDex != address(0), "Invalid dex address");
        address oldDex = axolotlDex;
        axolotlDex = newDex;
        emit AxolotlDexUpdated(oldDex, newDex);
    }

    function touchForBattle(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        require(_isAuthorizedForToken(msg.sender, tokenId), "Not authorized");
        _syncDNAAttributes(tokenId, TRIGGER_BATTLE);
    }

    function touchForBreeding(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        require(_isAuthorizedForToken(msg.sender, tokenId), "Not authorized");
        _syncDNAAttributes(tokenId, TRIGGER_BREEDING);
    }

    function touchForWildEncounter(uint256 tokenId) public {
        require(_exists(tokenId), "Token does not exist");
        require(
            _isAuthorizedForToken(msg.sender, tokenId) || msg.sender == owner(),
            "Not authorized"
        );
        _syncDNAAttributes(tokenId, TRIGGER_WILD);
    }

    function getDNAAttributes(uint256 tokenId)
        public
        view
        returns (uint256[] memory)
    {
        require(_exists(tokenId), "Token does not exist");
        return tokenDNAAttributeIds[tokenId];
    }

    function canLearnAttack(uint256 tokenId, uint256 attackId)
        public
        view
        returns (bool)
    {
        require(_exists(tokenId), "Token does not exist");
        require(attacksDex != address(0), "AttacksDex not configured");

        TypeLoadout memory loadout = getCurrentTypeLoadout(tokenId);
        return IAttacksDex(attacksDex).canLearnAttack(
            attackId,
            _toDexMorphStage(petMetadata[tokenId].morphStage),
            _toDexElementType(loadout.bodilyType),
            _toDexElementType(loadout.externalType)
        );
    }

    function learnAttack(uint256 tokenId, uint256 attackId) public {
        require(_exists(tokenId), "Token does not exist");
        require(_isAuthorizedForToken(msg.sender, tokenId), "Not authorized");
        require(!hasLearnedAttack[tokenId][attackId], "Attack already learned");
        require(canLearnAttack(tokenId, attackId), "Attack cannot be learned");

        hasLearnedAttack[tokenId][attackId] = true;
        learnedAttackIds[tokenId].push(attackId);

        string memory attackName = IAttacksDex(attacksDex).getAttackName(attackId);
        emit AttackLearned(tokenId, attackId, attackName);
    }

    function getLearnedAttacks(uint256 tokenId)
        public
        view
        returns (uint256[] memory)
    {
        require(_exists(tokenId), "Token does not exist");
        return learnedAttackIds[tokenId];
    }

    function _initializeDefaultEvolutionTypeDNA(uint256 tokenId) internal {
        // Default DNA progression for axolotls can be customized later by owner.
        evolutionTypeDNA[tokenId][MorphStage.AXOLOL] = TypeLoadout({
            bodilyType: ElementType.WATER,
            externalType: ElementType.WATER
        });
        evolutionTypeDNA[tokenId][MorphStage.AXOLUMP] = TypeLoadout({
            bodilyType: ElementType.WATER,
            externalType: ElementType.GROUND
        });
        evolutionTypeDNA[tokenId][MorphStage.AXOLOOT] = TypeLoadout({
            bodilyType: ElementType.WATER,
            externalType: ElementType.DRAGON
        });
    }

    function _inheritEvolutionDNA(
        uint256 parentId1,
        uint256 parentId2,
        uint256 offspringId
    ) internal {
        // Simple deterministic inheritance mix using timestamp entropy.
        for (uint8 i = 0; i < 3; i++) {
            MorphStage stage = MorphStage(i);
            TypeLoadout memory p1 = evolutionTypeDNA[parentId1][stage];
            TypeLoadout memory p2 = evolutionTypeDNA[parentId2][stage];

            bool useParent1ForBodily =
                uint256(keccak256(abi.encodePacked(block.timestamp, offspringId, i, "bodily"))) % 2 == 0;
            bool useParent1ForExternal =
                uint256(keccak256(abi.encodePacked(block.timestamp, offspringId, i, "external"))) % 2 == 0;

            evolutionTypeDNA[offspringId][stage] = TypeLoadout({
                bodilyType: useParent1ForBodily ? p1.bodilyType : p2.bodilyType,
                externalType: useParent1ForExternal ? p1.externalType : p2.externalType
            });
        }
    }

    function _syncDNAAttributes(uint256 tokenId, uint8 trigger) internal {
        if (axolotlDex == address(0)) {
            return;
        }

        uint256 totalAttributes = IAxolotlDex(axolotlDex).attributeCounter();
        uint256 start = tokenDNALastSyncedAttributeCount[tokenId];

        if (start >= totalAttributes) {
            return;
        }

        PetMetadata memory meta = petMetadata[tokenId];

        for (uint256 attributeId = start; attributeId < totalAttributes; attributeId++) {
            if (hasDNAAttribute[tokenId][attributeId]) {
                continue;
            }

            IAxolotlDex.DNAAttributeTemplate memory template =
                IAxolotlDex(axolotlDex).getDNAAttribute(attributeId);

            if (!_isTemplateEligible(meta, template, trigger)) {
                continue;
            }

            bool passed = _rollAttributeChance(tokenId, attributeId, trigger, template.chanceBps);
            if (!passed) {
                continue;
            }

            hasDNAAttribute[tokenId][attributeId] = true;
            tokenDNAAttributeIds[tokenId].push(attributeId);
            emit DNAAttributeApplied(tokenId, attributeId, trigger);
        }

        tokenDNALastSyncedAttributeCount[tokenId] = totalAttributes;
    }

    function _isTemplateEligible(
        PetMetadata memory meta,
        IAxolotlDex.DNAAttributeTemplate memory template,
        uint8 trigger
    ) internal pure returns (bool) {
        if (!template.active) {
            return false;
        }

        if ((template.triggerMask & trigger) == 0) {
            return false;
        }

        if (template.species != SPECIES_WILDCARD && template.species != uint8(meta.species)) {
            return false;
        }

        if (template.evolutionLineId != 0 && template.evolutionLineId != meta.evolutionLineId) {
            return false;
        }

        if (uint8(meta.morphStage) < template.minMorphStage) {
            return false;
        }

        return true;
    }

    function _rollAttributeChance(
        uint256 tokenId,
        uint256 attributeId,
        uint8 trigger,
        uint16 chanceBps
    ) internal view returns (bool) {
        if (chanceBps >= 10_000) {
            return true;
        }
        if (chanceBps == 0) {
            return false;
        }

        uint256 roll = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    block.prevrandao,
                    tokenId,
                    attributeId,
                    trigger,
                    tokenDNAAttributeIds[tokenId].length
                )
            )
        ) % 10_000;

        return roll < chanceBps;
    }

    function _isAuthorizedForToken(address caller, uint256 tokenId)
        internal
        view
        returns (bool)
    {
        address tokenOwner = ownerOf(tokenId);
        return (
            caller == tokenOwner ||
            getApproved(tokenId) == caller ||
            isApprovedForAll(tokenOwner, caller)
        );
    }

    function _toDexMorphStage(MorphStage stage)
        internal
        pure
        returns (IAttacksDex.MorphStage)
    {
        return IAttacksDex.MorphStage(uint8(stage));
    }

    function _toDexElementType(ElementType element)
        internal
        pure
        returns (IAttacksDex.ElementType)
    {
        return IAttacksDex.ElementType(uint8(element));
    }

    function _exists(uint256 tokenId) internal view returns (bool) {
        try this.ownerOf(tokenId) returns (address owner) {
            return owner != address(0);
        } catch {
            return false;
        }
    }
}
