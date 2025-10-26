import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

/**
 * Деплой VotingSystem контракта
 *
 * @param hre HardhatRuntimeEnvironment объект
 */
const deployVotingSystem: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  await deploy("VotingSystem", {
    from: deployer,
    // Аргументы конструктора (если есть)
    args: [],
    log: true,
    // autoMine: можно установить в true для ускорения деплоя в локальной сети
    autoMine: true,
  });

  // Получаем деплоеный контракт для взаимодействия
  const votingSystem = await hre.ethers.getContract("VotingSystem", deployer);

  console.log("✅ VotingSystem контракт задеплоен по адресу:", await votingSystem.getAddress());

  // Опционально: создать тестовое голосование для демонстрации
  if (hre.network.name === "localhost" || hre.network.name === "hardhat") {
    console.log("🗳️  Создаем тестовое голосование...");

    const testProposal = await votingSystem.createProposal(
      "Какую технологию изучать дальше?",
      "Выберите технологию для углубленного изучения в следующем семестре",
      ["Solidity и смарт-контракты", "Web3.js и DApps", "IPFS и децентрализованное хранилище", "Zero-Knowledge Proofs"],
      60 * 60 * 24 * 7, // 7 дней в секундах
    );

    await testProposal.wait();
    console.log("✅ Тестовое голосование создано!");
  }
};

export default deployVotingSystem;

// Теги полезны для выборочного запуска деплоя, например: yarn deploy --tags VotingSystem
deployVotingSystem.tags = ["VotingSystem"];
