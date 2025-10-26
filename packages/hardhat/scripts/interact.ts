import { ethers } from "hardhat";

/**
 * Скрипт для взаимодействия с задеплоенным контрактом VotingSystem
 * Используйте: yarn hardhat run scripts/interact.ts --network localhost
 */

async function main() {
  console.log("🚀 Начинаем взаимодействие с VotingSystem...\n");

  // Получаем аккаунты
  const [deployer, voter1, voter2, voter3] = await ethers.getSigners();
  console.log("📝 Используемые аккаунты:");
  console.log("Deployer:", deployer.address);
  console.log("Voter1:", voter1.address);
  console.log("Voter2:", voter2.address);
  console.log("Voter3:", voter3.address);
  console.log("");

  // Подключаемся к контракту
  const votingSystem = await ethers.getContract("VotingSystem", deployer);
  console.log("✅ Подключились к контракту:", await votingSystem.getAddress());
  console.log("");

  // Создаем новое голосование
  console.log("📊 Создаем новое голосование...");
  const createTx = await votingSystem.createProposal(
    "Любимый язык программирования",
    "Выберите ваш любимый язык программирования для разработки смарт-контрактов",
    ["Solidity", "Vyper", "Rust", "Move"],
    60 * 60 * 24 * 14, // 14 дней
  );
  await createTx.wait();

  const proposalId = 0;
  console.log("✅ Голосование создано с ID:", proposalId);
  console.log("");

  // Получаем информацию о голосовании
  console.log("📋 Информация о голосовании:");
  const proposal = await votingSystem.getProposal(proposalId);
  console.log("Заголовок:", proposal.title);
  console.log("Описание:", proposal.description);
  console.log("Варианты:", proposal.options);
  console.log("Активно:", proposal.isActive);
  console.log("");

  // Голосуем от разных аккаунтов
  console.log("🗳️  Голосуем от разных аккаунтов...");

  const vote1Tx = await votingSystem.connect(voter1).vote(proposalId, 0);
  await vote1Tx.wait();
  console.log("✅ Voter1 проголосовал за:", proposal.options[0]);

  const vote2Tx = await votingSystem.connect(voter2).vote(proposalId, 0);
  await vote2Tx.wait();
  console.log("✅ Voter2 проголосовал за:", proposal.options[0]);

  const vote3Tx = await votingSystem.connect(voter3).vote(proposalId, 1);
  await vote3Tx.wait();
  console.log("✅ Voter3 проголосовал за:", proposal.options[1]);
  console.log("");

  // Проверяем результаты
  console.log("📊 Промежуточные результаты:");
  const updatedProposal = await votingSystem.getProposal(proposalId);

  updatedProposal.options.forEach((option: string, index: number) => {
    const votes = updatedProposal.voteCounts[index];
    console.log(`${option}: ${votes.toString()} голосов`);
  });
  console.log("");

  // Получаем победившую опцию
  const [winningOption, winningVoteCount] = await votingSystem.getWinningOption(proposalId);
  console.log("🏆 Текущий лидер:", updatedProposal.options[Number(winningOption)]);
  console.log("   Голосов:", winningVoteCount.toString());
  console.log("");

  // Проверяем, голосовал ли адрес
  const hasVoted = await votingSystem.hasVoted(proposalId, voter1.address);
  console.log("✅ Voter1 голосовал:", hasVoted);

  if (hasVoted) {
    const voterChoice = await votingSystem.getVoterChoice(proposalId, voter1.address);
    console.log("   Выбор Voter1:", updatedProposal.options[Number(voterChoice)]);
  }
  console.log("");

  // Общее количество голосов
  const totalVotes = await votingSystem.getTotalVotes(proposalId);
  console.log("📊 Всего голосов:", totalVotes.toString());
  console.log("");

  // Создаем еще одно голосование
  console.log("📊 Создаем еще одно голосование...");
  const createTx2 = await votingSystem.createProposal(
    "Лучший фреймворк для DApps",
    "Какой фреймворк лучше всего подходит для разработки децентрализованных приложений?",
    ["Scaffold-ETH", "Hardhat", "Truffle", "Foundry"],
    60 * 60 * 24 * 7, // 7 дней
  );
  await createTx2.wait();
  console.log("✅ Второе голосование создано с ID: 1");
  console.log("");

  // Общее количество голосований
  const proposalCount = await votingSystem.proposalCount();
  console.log("📊 Всего голосований на платформе:", proposalCount.toString());
  console.log("");

  console.log("🎉 Взаимодействие завершено успешно!");
  console.log("");
  console.log("💡 Совет: Откройте фронтенд на http://localhost:3000 чтобы увидеть результаты");
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
