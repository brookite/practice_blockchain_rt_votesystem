import { expect } from "chai";
import { ethers } from "hardhat";
import { VotingSystem } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("VotingSystem", function () {
  let votingSystem: VotingSystem;
  let owner: SignerWithAddress;
  let voter1: SignerWithAddress;
  let voter2: SignerWithAddress;
  let voter3: SignerWithAddress;

  beforeEach(async function () {
    // Получаем аккаунты для тестирования
    [owner, voter1, voter2, voter3] = await ethers.getSigners();

    // Деплоим контракт
    const VotingSystemFactory = await ethers.getContractFactory("VotingSystem");
    votingSystem = await VotingSystemFactory.deploy();
    await votingSystem.waitForDeployment();
  });

  describe("Создание голосования", function () {
    it("Должно успешно создать голосование с корректными параметрами", async function () {
      const title = "Тестовое голосование";
      const description = "Описание тестового голосования";
      const options = ["Вариант 1", "Вариант 2", "Вариант 3"];
      const duration = 3600; // 1 час

      const tx = await votingSystem.createProposal(title, description, options, duration);
      const receipt = await tx.wait();

      // Проверяем событие
      expect(receipt).to.emit(votingSystem, "ProposalCreated");

      // Проверяем количество голосований
      expect(await votingSystem.proposalCount()).to.equal(1);

      // Проверяем данные голосования
      const proposal = await votingSystem.getProposal(0);
      expect(proposal.title).to.equal(title);
      expect(proposal.description).to.equal(description);
      expect(proposal.options).to.deep.equal(options);
      expect(proposal.isActive).to.equal(true);
      expect(proposal.creator).to.equal(owner.address);
    });

    it("Должно отклонить создание с менее чем 2 вариантами", async function () {
      await expect(votingSystem.createProposal("Тест", "Описание", ["Только один вариант"], 3600)).to.be.revertedWith(
        "Minimum 2 options required",
      );
    });

    it("Должно отклонить создание с более чем 10 вариантами", async function () {
      const tooManyOptions = Array(11).fill("Вариант");
      await expect(votingSystem.createProposal("Тест", "Описание", tooManyOptions, 3600)).to.be.revertedWith(
        "Maximum 10 options allowed",
      );
    });

    it("Должно отклонить создание с длительностью менее 60 секунд", async function () {
      await expect(votingSystem.createProposal("Тест", "Описание", ["Вариант 1", "Вариант 2"], 30)).to.be.revertedWith(
        "Minimum duration is 60 seconds",
      );
    });

    it("Должно отклонить создание с пустым заголовком", async function () {
      await expect(votingSystem.createProposal("", "Описание", ["Вариант 1", "Вариант 2"], 3600)).to.be.revertedWith(
        "Title cannot be empty",
      );
    });
  });

  describe("Голосование", function () {
    beforeEach(async function () {
      // Создаем тестовое голосование перед каждым тестом
      await votingSystem.createProposal(
        "Тестовое голосование",
        "Описание",
        ["Вариант A", "Вариант B", "Вариант C"],
        3600,
      );
    });

    it("Должно позволить пользователю проголосовать", async function () {
      const tx = await votingSystem.connect(voter1).vote(0, 1);
      const receipt = await tx.wait();

      // Проверяем событие
      expect(receipt).to.emit(votingSystem, "Voted").withArgs(0, voter1.address, 1);

      // Проверяем, что голос засчитан
      expect(await votingSystem.hasVoted(0, voter1.address)).to.equal(true);

      // Проверяем выбор пользователя
      expect(await votingSystem.getVoterChoice(0, voter1.address)).to.equal(1);

      // Проверяем количество голосов
      const proposal = await votingSystem.getProposal(0);
      expect(proposal.voteCounts[1]).to.equal(1);
    });

    it("Должно отклонить повторное голосование от одного адреса", async function () {
      await votingSystem.connect(voter1).vote(0, 0);

      await expect(votingSystem.connect(voter1).vote(0, 1)).to.be.revertedWith("Already voted");
    });

    it("Должно отклонить голосование за несуществующий вариант", async function () {
      await expect(votingSystem.connect(voter1).vote(0, 99)).to.be.revertedWith("Invalid option");
    });

    it("Должно корректно подсчитывать голоса от нескольких пользователей", async function () {
      await votingSystem.connect(voter1).vote(0, 0);
      await votingSystem.connect(voter2).vote(0, 1);
      await votingSystem.connect(voter3).vote(0, 1);

      const proposal = await votingSystem.getProposal(0);
      expect(proposal.voteCounts[0]).to.equal(1);
      expect(proposal.voteCounts[1]).to.equal(2);
      expect(proposal.voteCounts[2]).to.equal(0);

      // Проверяем общее количество голосов
      expect(await votingSystem.getTotalVotes(0)).to.equal(3);
    });
  });

  describe("Завершение голосования", function () {
    beforeEach(async function () {
      await votingSystem.createProposal("Тестовое голосование", "Описание", ["Вариант A", "Вариант B"], 3600);
    });

    it("Должно позволить создателю завершить голосование досрочно", async function () {
      const tx = await votingSystem.connect(owner).endProposal(0);
      const receipt = await tx.wait();

      expect(receipt).to.emit(votingSystem, "ProposalEnded").withArgs(0);

      const proposal = await votingSystem.getProposal(0);
      expect(proposal.isActive).to.equal(false);
    });

    it("Должно отклонить завершение не создателем до истечения времени", async function () {
      await expect(votingSystem.connect(voter1).endProposal(0)).to.be.revertedWith(
        "Only creator can end early or wait for time to expire",
      );
    });

    it("Должно отклонить голосование после завершения", async function () {
      await votingSystem.connect(owner).endProposal(0);

      await expect(votingSystem.connect(voter1).vote(0, 0)).to.be.revertedWith("Proposal is not active");
    });
  });

  describe("Получение результатов", function () {
    beforeEach(async function () {
      await votingSystem.createProposal(
        "Тестовое голосование",
        "Описание",
        ["Вариант A", "Вариант B", "Вариант C"],
        3600,
      );

      // Голосуем
      await votingSystem.connect(voter1).vote(0, 1);
      await votingSystem.connect(voter2).vote(0, 1);
      await votingSystem.connect(voter3).vote(0, 0);
    });

    it("Должно корректно определить победившую опцию", async function () {
      const [winningOption, winningVoteCount] = await votingSystem.getWinningOption(0);

      expect(winningOption).to.equal(1); // Вариант B
      expect(winningVoteCount).to.equal(2);
    });

    it("Должно корректно подсчитать общее количество голосов", async function () {
      const totalVotes = await votingSystem.getTotalVotes(0);
      expect(totalVotes).to.equal(3);
    });
  });
});
