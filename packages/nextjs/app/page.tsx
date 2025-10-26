"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { notification } from "~~/utils/scaffold-eth";

export default function Home() {
  const { address: connectedAddress } = useAccount();
  const [selectedProposal, setSelectedProposal] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number>(0);

  // Форма для создания голосования
  const [newProposal, setNewProposal] = useState({
    title: "",
    description: "",
    options: ["", ""],
    duration: "7",
  });

  // Читаем количество голосований
  const { data: proposalCount } = useScaffoldReadContract({
    contractName: "VotingSystem",
    functionName: "proposalCount",
  });

  // Читаем данные выбранного голосования
  const { data: proposalData } = useScaffoldReadContract({
    contractName: "VotingSystem",
    functionName: "getProposal",
    args: [BigInt(selectedProposal || 0)],
  });

  // Проверяем, голосовал ли текущий пользователь
  const { data: hasVotedData } = useScaffoldReadContract({
    contractName: "VotingSystem",
    functionName: "hasVoted",
    args: [BigInt(selectedProposal || 0), connectedAddress],
  });

  // Создание голосования
  const { writeContract: createProposal, isMining: isCreating } = useScaffoldWriteContract({
    contractName: "VotingSystem",
  });

  // Голосование
  const { writeContract: vote, isMining: isVoting } = useScaffoldWriteContract({
    contractName: "VotingSystem",
  });

  // Завершение голосования
  const { writeContract: endProposal, isMining: isEnding } = useScaffoldWriteContract({
    contractName: "VotingSystem",
  });

  // Автоматически выбираем первое голосование
  useEffect(() => {
    if (proposalCount && proposalCount > 0 && selectedProposal === null) {
      setSelectedProposal(0);
    }
  }, [proposalCount, selectedProposal]);

  const handleCreateProposal = async () => {
    try {
      await createProposal({
        functionName: "createProposal",
        args: [
          newProposal.title,
          newProposal.description,
          newProposal.options.filter(opt => opt.trim() !== ""),
          BigInt(parseInt(newProposal.duration) * 24 * 60 * 60),
        ],
      });
      notification.success("Голосование успешно создано!");
      setNewProposal({
        title: "",
        description: "",
        options: ["", ""],
        duration: "7",
      });
    } catch (error) {
      console.error("Ошибка создания голосования:", error);
    }
  };

  const handleVote = async () => {
    try {
      await vote({ functionName: "vote", args: [BigInt(selectedProposal || 0), BigInt(selectedOption)] });
      notification.success("Ваш голос учтен!");
    } catch (error) {
      console.error("Ошибка голосования:", error);
    }
  };

  const handleEndProposal = async () => {
    try {
      await endProposal({ functionName: "endProposal", args: [BigInt(selectedProposal || 0)] });
      notification.success("Голосование завершено!");
    } catch (error) {
      console.error("Ошибка завершения голосования:", error);
    }
  };

  const addOption = () => {
    if (newProposal.options.length < 10) {
      setNewProposal({
        ...newProposal,
        options: [...newProposal.options, ""],
      });
    }
  };

  const removeOption = (index: number) => {
    if (newProposal.options.length > 2) {
      setNewProposal({
        ...newProposal,
        options: newProposal.options.filter((_, i) => i !== index),
      });
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...newProposal.options];
    newOptions[index] = value;
    setNewProposal({ ...newProposal, options: newOptions });
  };

  const getTimeRemaining = (endTime: bigint) => {
    const now = BigInt(Math.floor(Date.now() / 1000));
    const remaining = endTime - now;
    if (remaining <= 0) return "Завершено";

    const days = Number(remaining / BigInt(86400));
    const hours = Number((remaining % BigInt(86400)) / BigInt(3600));
    const minutes = Number((remaining % BigInt(3600)) / BigInt(60));

    if (days > 0) return `${days}д ${hours}ч`;
    if (hours > 0) return `${hours}ч ${minutes}м`;
    return `${minutes}м`;
  };

  const getTotalVotes = (voteCounts: readonly bigint[]) => {
    return voteCounts.reduce((sum, count) => sum + Number(count), 0);
  };

  const getPercentage = (count: bigint, total: number) => {
    if (total === 0) return 0;
    return ((Number(count) / total) * 100).toFixed(1);
  };

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-7xl">
        <h1 className="text-center mb-8">
          <span className="block text-4xl font-bold mb-2">🗳️ Система голосования</span>
          <span className="block text-2xl">Децентрализованное голосование на Ethereum</span>
        </h1>

        {/* Создание нового голосования */}
        <div className="card bg-base-200 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title text-2xl mb-4">➕ Создать новое голосование</h2>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Заголовок</span>
              </label>
              <input
                type="text"
                placeholder="Введите заголовок голосования"
                className="input input-bordered"
                value={newProposal.title}
                onChange={e => setNewProposal({ ...newProposal, title: e.target.value })}
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Описание</span>
              </label>
              <textarea
                placeholder="Введите описание голосования"
                className="textarea textarea-bordered h-24"
                value={newProposal.description}
                onChange={e => setNewProposal({ ...newProposal, description: e.target.value })}
              />
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Варианты ответов</span>
              </label>
              {newProposal.options.map((option, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder={`Вариант ${index + 1}`}
                    className="input input-bordered flex-grow"
                    value={option}
                    onChange={e => updateOption(index, e.target.value)}
                  />
                  {newProposal.options.length > 2 && (
                    <button className="btn btn-error btn-square" onClick={() => removeOption(index)}>
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {newProposal.options.length < 10 && (
                <button className="btn btn-outline btn-sm mt-2" onClick={addOption}>
                  + Добавить вариант
                </button>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">Длительность (дни)</span>
              </label>
              <input
                type="number"
                min="1"
                placeholder="7"
                className="input input-bordered"
                value={newProposal.duration}
                onChange={e => setNewProposal({ ...newProposal, duration: e.target.value })}
              />
            </div>

            <button
              className={`btn btn-primary mt-4 ${isCreating ? "loading" : ""}`}
              onClick={handleCreateProposal}
              disabled={
                !connectedAddress ||
                !newProposal.title ||
                newProposal.options.filter(opt => opt.trim() !== "").length < 2 ||
                isCreating
              }
            >
              {isCreating ? "Создание..." : "Создать голосование"}
            </button>
          </div>
        </div>

        {/* Список голосований */}
        {proposalCount && Number(proposalCount) > 0 && (
          <div className="card bg-base-200 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">📊 Активные голосования</h2>

              <div className="flex gap-2 flex-wrap mb-4">
                {Array.from({ length: Number(proposalCount) }, (_, i) => i).map(id => (
                  <button
                    key={id}
                    className={`btn ${selectedProposal === id ? "btn-primary" : "btn-outline"}`}
                    onClick={() => setSelectedProposal(id)}
                  >
                    Голосование #{id + 1}
                  </button>
                ))}
              </div>

              {/* Детали выбранного голосования */}
              {proposalData && (
                <div className="mt-4">
                  <div className="alert mb-4">
                    <div className="flex-col items-start w-full">
                      <h3 className="font-bold text-xl mb-2">{proposalData[1]}</h3>
                      <p className="text-sm opacity-80">{proposalData[2]}</p>
                      <div className="flex gap-4 mt-2 text-sm">
                        <span>
                          ⏰ Осталось: <strong>{getTimeRemaining(proposalData[6])}</strong>
                        </span>
                        <span>
                          📊 Всего голосов: <strong>{getTotalVotes(proposalData[4])}</strong>
                        </span>
                        <span className={`badge ${proposalData[7] ? "badge-success" : "badge-error"}`}>
                          {proposalData[7] ? "Активно" : "Завершено"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Варианты для голосования */}
                  <div className="space-y-3">
                    {proposalData[3].map((option: string, index: number) => {
                      const voteCount = Number(proposalData[4][index]);
                      const totalVotes = getTotalVotes(proposalData[4]);
                      const percentage = getPercentage(proposalData[4][index], totalVotes);

                      return (
                        <div key={index} className="card bg-base-100 shadow">
                          <div className="card-body p-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3 flex-grow">
                                {!hasVotedData && proposalData[7] && (
                                  <input
                                    type="radio"
                                    name="vote-option"
                                    className="radio radio-primary"
                                    checked={selectedOption === index}
                                    onChange={() => setSelectedOption(index)}
                                  />
                                )}
                                <span className="font-medium">{option}</span>
                              </div>
                              <div className="text-right">
                                <span className="text-lg font-bold">{voteCount}</span>
                                <span className="text-sm opacity-60 ml-1">({percentage}%)</span>
                              </div>
                            </div>
                            <progress
                              className="progress progress-primary"
                              value={voteCount}
                              max={totalVotes || 1}
                            ></progress>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Кнопки действий */}
                  <div className="flex gap-4 mt-6">
                    {!hasVotedData && proposalData[7] && (
                      <button
                        className={`btn btn-primary flex-grow ${isVoting ? "loading" : ""}`}
                        onClick={handleVote}
                        disabled={!connectedAddress || isVoting}
                      >
                        {isVoting ? "Голосование..." : "Проголосовать"}
                      </button>
                    )}

                    {hasVotedData && (
                      <div className="alert alert-success flex-grow">
                        <span>✅ Вы уже проголосовали в этом голосовании</span>
                      </div>
                    )}

                    {connectedAddress === proposalData[8] && proposalData[7] && (
                      <button
                        className={`btn btn-error ${isEnding ? "loading" : ""}`}
                        onClick={handleEndProposal}
                        disabled={isEnding}
                      >
                        {isEnding ? "Завершение..." : "Завершить голосование"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Инструкции */}
        {(!proposalCount || Number(proposalCount) === 0) && (
          <div className="alert alert-info">
            <div>
              <h3 className="font-bold">👋 Добро пожаловать!</h3>
              <p className="text-sm mt-1">
                Создайте свое первое голосование, заполнив форму выше. Убедитесь, что ваш кошелек подключен.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
