import React, { useMemo, useState } from "react";
import { ArrowLeft, Copy, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";

interface FunctionDoc {
  signature: string;
  access: "public" | "external" | "onlyOwner";
  purpose: string;
  example: string;
}

interface ContractDoc {
  contract: string;
  summary: string;
  functions: FunctionDoc[];
}

const CONTRACTS: ContractDoc[] = [
  {
    contract: "AxolotlNFT",
    summary:
      "NFT principal das criaturas: mint, evolução, DNA, integração com AttacksDex/AxolotlDex e breeding.",
    functions: [
      {
        signature: "mintPet(name, species, axolotlColor)",
        access: "public",
        purpose: "Mint de pet base.",
        example: "mintPet('Mizu', 0, 2)",
      },
      {
        signature: "mintAxolotl(name, color)",
        access: "public",
        purpose: "Mint atalho de axolotl.",
        example: "mintAxolotl('Axie', 1)",
      },
      {
        signature: "addExperience(tokenId, amount)",
        access: "public",
        purpose: "Adiciona XP e verifica evolução.",
        example: "addExperience(12, 150)",
      },
      {
        signature: "addExperienceWithEvolution(tokenId, amount)",
        access: "public",
        purpose: "Adiciona XP e retorna evolução.",
        example: "addExperienceWithEvolution(12, 300)",
      },
      {
        signature:
          "configureEvolutionTypeLoadout(tokenId, stage, bodilyType, externalType)",
        access: "public",
        purpose: "Configura loadout de tipo por estágio.",
        example: "configureEvolutionTypeLoadout(12, 1, 2, 8)",
      },
      {
        signature: "setAttacksDex(newDex)",
        access: "onlyOwner",
        purpose: "Aponta para AttacksDex ativo.",
        example: "setAttacksDex('0x...')",
      },
      {
        signature: "setAxolotlDex(newDex)",
        access: "onlyOwner",
        purpose: "Aponta para AxolotlDex ativo.",
        example: "setAxolotlDex('0x...')",
      },
      {
        signature: "touchForBattle(tokenId)",
        access: "public",
        purpose: "Lazy sync de DNA no trigger battle.",
        example: "touchForBattle(12)",
      },
      {
        signature: "touchForBreeding(tokenId)",
        access: "public",
        purpose: "Lazy sync de DNA no trigger breeding.",
        example: "touchForBreeding(12)",
      },
      {
        signature: "touchForWildEncounter(tokenId)",
        access: "public",
        purpose: "Lazy sync no trigger wild.",
        example: "touchForWildEncounter(12)",
      },
      {
        signature: "canLearnAttack(tokenId, attackId)",
        access: "public",
        purpose: "Valida learnability via AttacksDex.",
        example: "canLearnAttack(12, 5)",
      },
      {
        signature: "learnAttack(tokenId, attackId)",
        access: "public",
        purpose: "Marca ataque aprendido.",
        example: "learnAttack(12, 5)",
      },
      {
        signature:
          "breedAxolotls(parentId1, parentId2, offspringName, offspringColor)",
        access: "public",
        purpose: "Breed com herança de DNA e cooldown.",
        example: "breedAxolotls(1, 2, 'Neo', 0)",
      },
      {
        signature: "canBreed(tokenId)",
        access: "public",
        purpose: "Consulta cooldown de breeding.",
        example: "canBreed(12)",
      },
      {
        signature: "getBreedingCooldown(tokenId)",
        access: "public",
        purpose: "Retorna cooldown restante.",
        example: "getBreedingCooldown(12)",
      },
    ],
  },
  {
    contract: "AttacksDex",
    summary: "Dex central de ataques e regras de aprendizado.",
    functions: [
      {
        signature:
          "addAttack(name, attackType, minMorphStage, allowedBodilyTypes, allowedExternalTypes)",
        access: "onlyOwner",
        purpose: "Registra novo ataque.",
        example: "addAttack('Bubble Beam', 2, 0, [2], [2,3])",
      },
      {
        signature: "setAttackActive(attackId, active)",
        access: "onlyOwner",
        purpose: "Ativa/desativa ataque.",
        example: "setAttackActive(7, false)",
      },
      {
        signature:
          "canLearnAttack(attackId, currentMorphStage, bodilyType, externalType)",
        access: "external",
        purpose: "Validação usada pelo NFT.",
        example: "canLearnAttack(7, 1, 2, 8)",
      },
      {
        signature: "getAttackName(attackId)",
        access: "external",
        purpose: "Retorna nome para UX/eventos.",
        example: "getAttackName(7)",
      },
    ],
  },
  {
    contract: "AxolotlDex",
    summary:
      "Dex admin de atributos DNA/gerais com chance e condições de trigger.",
    functions: [
      {
        signature:
          "addDNAAttribute(key, name, description, species, evolutionLineId, minMorphStage, chanceBps, triggerMask)",
        access: "onlyOwner",
        purpose: "Cadastra atributo de DNA/template.",
        example:
          "addDNAAttribute('alpha_scales','Alpha Scales','Rare hard scales',255,0,1,850,14)",
      },
      {
        signature: "setDNAAttributeActive(attributeId, active)",
        access: "onlyOwner",
        purpose: "Ativa/desativa atributo.",
        example: "setDNAAttributeActive(3, false)",
      },
      {
        signature: "getDNAAttribute(attributeId)",
        access: "external",
        purpose: "Consulta template completo.",
        example: "getDNAAttribute(3)",
      },
    ],
  },
  {
    contract: "PetItemsDex",
    summary: "Registry de itens e raridade/supply.",
    functions: [
      {
        signature: "addItem(name, description, rarity, maxSupply, ipfsHash)",
        access: "onlyOwner",
        purpose: "Cadastra item no dex.",
        example: "addItem('Potion','Heals 20 HP',0,10000,'ipfs://...')",
      },
      {
        signature: "updateItem(itemId, name, description, ipfsHash)",
        access: "onlyOwner",
        purpose: "Atualiza metadados de item.",
        example: "updateItem(1,'Super Potion','Heals 50 HP','ipfs://...')",
      },
      {
        signature: "deactivateItem(itemId)",
        access: "onlyOwner",
        purpose: "Desativa criação futura.",
        example: "deactivateItem(1)",
      },
      {
        signature: "incrementSupply(itemId)",
        access: "onlyOwner",
        purpose: "Incrementa supply emitido.",
        example: "incrementSupply(1)",
      },
    ],
  },
  {
    contract: "PetItems",
    summary: "Token de itens (ERC-1155) integrado ao ItemsDex.",
    functions: [
      {
        signature: "setPetItemsDex(address)",
        access: "onlyOwner",
        purpose: "Configura endereço do dex de itens.",
        example: "setPetItemsDex('0x...')",
      },
      {
        signature: "setURI(newUri)",
        access: "onlyOwner",
        purpose: "Atualiza base URI do ERC-1155.",
        example: "setURI('ipfs://base/{id}.json')",
      },
    ],
  },
  {
    contract: "PetTeams",
    summary: "Gestão de times de pets e ranking W/L.",
    functions: [
      {
        signature: "recordBattle(teamId, won)",
        access: "onlyOwner",
        purpose: "Registra resultado oficial de batalha.",
        example: "recordBattle(2, true)",
      },
      {
        signature: "createTeam(name, initialPetIds)",
        access: "external",
        purpose: "Cria time do jogador.",
        example: "createTeam('Aqua Core',[12,19,21])",
      },
      {
        signature: "addPetToTeam(teamId, petId)",
        access: "external",
        purpose: "Adiciona pet no time.",
        example: "addPetToTeam(2, 33)",
      },
      {
        signature: "removePetFromTeam(teamId, petIndex)",
        access: "external",
        purpose: "Remove pet do time.",
        example: "removePetFromTeam(2, 1)",
      },
      {
        signature: "renameTeam(teamId, newName)",
        access: "external",
        purpose: "Renomeia time.",
        example: "renameTeam(2, 'Hydra')",
      },
    ],
  },
];

export default function ContractsPlayground() {
  const [, navigate] = useLocation();
  const [selected, setSelected] = useState(CONTRACTS[0].contract);

  const current = useMemo(
    () => CONTRACTS.find(c => c.contract === selected) ?? CONTRACTS[0],
    [selected]
  );

  const copy = async (value: string) => {
    await navigator.clipboard.writeText(value);
  };

  return (
    <div className="min-h-screen bg-black/80 text-white p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-neon-cyan hover:text-neon-pink transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="mb-6">
          <h1 className="text-3xl font-black bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
            Contracts Playground (Admin + Ops)
          </h1>
          <p className="text-gray-400 mt-2">
            Exemplos de uso da UI para trabalhar em conjunto com TODAS as
            funções principais dos smart-contracts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {CONTRACTS.map(c => (
            <button
              key={c.contract}
              onClick={() => setSelected(c.contract)}
              className={`px-3 py-2 rounded text-sm border ${
                selected === c.contract
                  ? "bg-neon-cyan/20 border-neon-cyan text-neon-cyan"
                  : "bg-black/40 border-white/10 text-gray-300"
              }`}
            >
              {c.contract}
            </button>
          ))}
        </div>

        <motion.div
          key={current.contract}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-neon-cyan/20 bg-black/40 p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-neon-cyan" />
            <h2 className="text-xl font-bold text-neon-cyan">
              {current.contract}
            </h2>
          </div>
          <p className="text-gray-300 mb-4">{current.summary}</p>

          <div className="space-y-3">
            {current.functions.map(fn => (
              <div
                key={fn.signature}
                className="rounded border border-white/10 bg-black/30 p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <code className="text-neon-pink text-sm break-all">
                      {fn.signature}
                    </code>
                    <p className="text-xs mt-1 text-gray-400">{fn.purpose}</p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded border ${
                      fn.access === "onlyOwner"
                        ? "border-red-400/40 text-red-300"
                        : "border-neon-cyan/40 text-neon-cyan"
                    }`}
                  >
                    {fn.access}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <code className="text-xs text-gray-300 break-all">
                    {fn.example}
                  </code>
                  <button
                    onClick={() => copy(fn.example)}
                    className="p-1 rounded hover:bg-white/10"
                    title="Copy example"
                  >
                    <Copy className="w-4 h-4 text-gray-300" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
