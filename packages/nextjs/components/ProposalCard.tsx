import { useState } from "react";
import { useAccount } from "wagmi";
import { Address } from "~~/components/scaffold-eth";

interface ProposalCardProps {
  proposalId: number;
  title: string;
  description: string;
  options: readonly string[];
  voteCounts: readonly bigint[];
  startTime: bigint;
  endTime: bigint;
  isActive: boolean;
  creator: string;
  hasVoted: boolean;
  onVote: (optionIndex: number) => Promise<void>;
  onEnd: () => Promise<void>;
  isVoting: boolean;
  isEnding: boolean;
}

export const ProposalCard: React.FC<ProposalCardProps> = ({
  proposalId,
  title,
  description,
  options,
  voteCounts,
  endTime,
  isActive,
  creator,
  hasVoted,
  onVote,
  onEnd,
  isVoting,
  isEnding,
}) => {
  const { address: connectedAddress } = useAccount();
  const [selectedOption, setSelectedOption] = useState<number>(0);

  const getTotalVotes = () => {
    return voteCounts.reduce((sum, count) => sum + Number(count), 0);
  };

  const getPercentage = (count: bigint) => {
    const total = getTotalVotes();
    if (total === 0) return 0;
    return ((Number(count) / total) * 100).toFixed(1);
  };

  const getTimeRemaining = () => {
    const now = BigInt(Math.floor(Date.now() / 1000));
    const remaining = endTime - now;

    if (remaining <= 0) return { text: "Завершено", className: "text-error" };

    const days = Number(remaining / BigInt(86400));
    const hours = Number((remaining % BigInt(86400)) / BigInt(3600));
    const minutes = Number((remaining % BigInt(3600)) / BigInt(60));

    if (days > 0) return { text: `${days}д ${hours}ч`, className: "text-success" };
    if (hours > 0) return { text: `${hours}ч ${minutes}м`, className: "text-warning" };
    return { text: `${minutes}м`, className: "text-error" };
  };

  const getWinningOption = () => {
    let maxVotes = 0n;
    let winningIndex = 0;

    voteCounts.forEach((count, index) => {
      if (count > maxVotes) {
        maxVotes = count;
        winningIndex = index;
      }
    });

    return winningIndex;
  };

  const timeRemaining = getTimeRemaining();
  const totalVotes = getTotalVotes();
  const winningIndex = getWinningOption();
  const isCreator = connectedAddress?.toLowerCase() === creator.toLowerCase();

  return (
    <div className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
      <div className="card-body">
        {/* Заголовок */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-grow">
            <h2 className="card-title text-2xl mb-2">{title}</h2>
            <p className="text-sm opacity-70 mb-3">{description}</p>
            <div className="flex flex-wrap gap-2">
              <div className="badge badge-primary">ID: {proposalId}</div>
              <div className={`badge ${isActive ? "badge-success" : "badge-error"}`}>
                {isActive ? "🟢 Активно" : "🔴 Завершено"}
              </div>
              <div className={`badge ${timeRemaining.className}`}>⏰ {timeRemaining.text}</div>
              <div className="badge badge-ghost">📊 {totalVotes} голосов</div>
            </div>
          </div>
        </div>

        {/* Создатель */}
        <div className="flex items-center gap-2 mb-4 text-sm">
          <span className="opacity-60">Создатель:</span>
          <Address address={creator} />
          {isCreator && <span className="badge badge-accent badge-sm">Вы</span>}
        </div>

        <div className="divider my-2"></div>

        {/* Варианты голосования */}
        <div className="space-y-3">
          {options.map((option, index) => {
            const voteCount = Number(voteCounts[index]);
            const percentage = getPercentage(voteCounts[index]);
            const isWinning = index === winningIndex && totalVotes > 0;

            return (
              <div key={index} className={`card bg-base-200 ${isWinning && !isActive ? "ring-2 ring-success" : ""}`}>
                <div className="card-body p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3 flex-grow">
                      {!hasVoted && isActive && (
                        <input
                          type="radio"
                          name={`vote-option-${proposalId}`}
                          className="radio radio-primary"
                          checked={selectedOption === index}
                          onChange={() => setSelectedOption(index)}
                        />
                      )}
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{option}</span>
                        {isWinning && !isActive && <span className="badge badge-success badge-sm">👑 Победитель</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{voteCount}</div>
                      <div className="text-xs opacity-60">{percentage}%</div>
                    </div>
                  </div>

                  {/* Прогресс-бар */}
                  <div className="relative">
                    <progress
                      className={`progress ${isWinning ? "progress-success" : "progress-primary"} w-full`}
                      value={voteCount}
                      max={totalVotes || 1}
                    ></progress>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Действия */}
        <div className="card-actions justify-end mt-6">
          {hasVoted && (
            <div className="alert alert-success flex-grow">
              <div className="flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 shrink-0 stroke-current"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Ваш голос учтен!</span>
              </div>
            </div>
          )}

          {!hasVoted && isActive && (
            <button
              className={`btn btn-primary ${isVoting ? "loading" : ""}`}
              onClick={() => onVote(selectedOption)}
              disabled={!connectedAddress || isVoting}
            >
              {isVoting ? (
                <>
                  <span className="loading loading-spinner"></span>
                  Голосование...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                    <path
                      fillRule="evenodd"
                      d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Проголосовать
                </>
              )}
            </button>
          )}

          {isCreator && isActive && (
            <button className={`btn btn-error ${isEnding ? "loading" : ""}`} onClick={onEnd} disabled={isEnding}>
              {isEnding ? (
                <>
                  <span className="loading loading-spinner"></span>
                  Завершение...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Завершить
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
