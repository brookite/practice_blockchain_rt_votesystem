"use client";

import { useEffect, useState } from "react";
import { Address } from "~~/components/scaffold-eth";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

export default function StatsPage() {
  const [allProposals, setAllProposals] = useState<any[]>([]);

  // Читаем общее количество голосований
  const { data: proposalCount } = useScaffoldReadContract({
    contractName: "VotingSystem",
    functionName: "proposalCount",
  });

  // Загружаем все голосования
  useEffect(() => {
    const loadProposals = async () => {
      if (!proposalCount) return;

      const proposals = [];
      for (let i = 0; i < Number(proposalCount); i++) {
        // Здесь бы делали запросы через useScaffoldContractRead
        // Но для примера используем простую структуру
        proposals.push({ id: i });
      }
      setAllProposals(proposals);
    };

    loadProposals();
  }, [proposalCount]);

  const getTotalVotes = () => {
    // Подсчет общего количества голосов из всех голосований
    return allProposals.reduce((sum, proposal) => sum + (proposal.totalVotes || 0), 0);
  };

  const getActiveProposals = () => {
    return allProposals.filter(p => p.isActive).length;
  };

  const getCompletedProposals = () => {
    return allProposals.filter(p => !p.isActive).length;
  };

  return (
    <div className="flex items-center flex-col flex-grow pt-10">
      <div className="px-5 w-full max-w-7xl">
        <h1 className="text-center mb-8">
          <span className="block text-4xl font-bold mb-2">📊 Статистика платформы</span>
          <span className="block text-2xl opacity-70">Аналитика голосований</span>
        </h1>

        {/* Карточки с общей статистикой */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Всего голосований */}
          <div className="stats shadow-xl bg-primary text-primary-content">
            <div className="stat">
              <div className="stat-figure text-4xl">🗳️</div>
              <div className="stat-title text-primary-content opacity-70">Всего голосований</div>
              <div className="stat-value">{proposalCount ? Number(proposalCount) : 0}</div>
              <div className="stat-desc text-primary-content opacity-70">На платформе</div>
            </div>
          </div>

          {/* Активные голосования */}
          <div className="stats shadow-xl bg-success text-success-content">
            <div className="stat">
              <div className="stat-figure text-4xl">🟢</div>
              <div className="stat-title text-success-content opacity-70">Активных</div>
              <div className="stat-value">{getActiveProposals()}</div>
              <div className="stat-desc text-success-content opacity-70">Можно голосовать</div>
            </div>
          </div>

          {/* Завершенные голосования */}
          <div className="stats shadow-xl bg-error text-error-content">
            <div className="stat">
              <div className="stat-figure text-4xl">🔴</div>
              <div className="stat-title text-error-content opacity-70">Завершенных</div>
              <div className="stat-value">{getCompletedProposals()}</div>
              <div className="stat-desc text-error-content opacity-70">Архив голосований</div>
            </div>
          </div>

          {/* Всего голосов */}
          <div className="stats shadow-xl bg-accent text-accent-content">
            <div className="stat">
              <div className="stat-figure text-4xl">✅</div>
              <div className="stat-title text-accent-content opacity-70">Всего голосов</div>
              <div className="stat-value">{getTotalVotes()}</div>
              <div className="stat-desc text-accent-content opacity-70">Подано голосов</div>
            </div>
          </div>
        </div>

        {/* График активности */}
        <div className="card bg-base-200 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title text-2xl mb-4">📈 Активность платформы</h2>

            <div className="alert alert-info">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                className="h-6 w-6 shrink-0 stroke-current"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
              <div>
                <h3 className="font-bold">Статистика в реальном времени</h3>
                <div className="text-xs">Данные обновляются автоматически при новых голосованиях</div>
              </div>
            </div>

            {proposalCount && Number(proposalCount) > 0 ? (
              <div className="mt-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold">Распределение голосований</span>
                  <span className="text-sm opacity-60">Всего: {Number(proposalCount)}</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>🟢 Активные</span>
                      <span>{getActiveProposals()}</span>
                    </div>
                    <progress
                      className="progress progress-success w-full"
                      value={getActiveProposals()}
                      max={Number(proposalCount)}
                    ></progress>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>🔴 Завершенные</span>
                      <span>{getCompletedProposals()}</span>
                    </div>
                    <progress
                      className="progress progress-error w-full"
                      value={getCompletedProposals()}
                      max={Number(proposalCount)}
                    ></progress>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 opacity-60">
                <div className="text-6xl mb-4">📊</div>
                <p>Пока нет данных для отображения</p>
                <p className="text-sm mt-2">Создайте первое голосование!</p>
              </div>
            )}
          </div>
        </div>

        {/* Топ голосований */}
        <div className="card bg-base-200 shadow-xl mb-8">
          <div className="card-body">
            <h2 className="card-title text-2xl mb-4">🏆 Популярные голосования</h2>

            {proposalCount && Number(proposalCount) > 0 ? (
              <div className="overflow-x-auto">
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Голосование</th>
                      <th>Статус</th>
                      <th>Голосов</th>
                      <th>Создатель</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allProposals.slice(0, 10).map((proposal, index) => (
                      <tr key={proposal.id}>
                        <td>{index + 1}</td>
                        <td>
                          <div className="font-bold">Голосование #{proposal.id + 1}</div>
                          <div className="text-sm opacity-50">ID: {proposal.id}</div>
                        </td>
                        <td>
                          <span className={`badge ${proposal.isActive ? "badge-success" : "badge-error"}`}>
                            {proposal.isActive ? "Активно" : "Завершено"}
                          </span>
                        </td>
                        <td className="font-bold">{proposal.totalVotes || 0}</td>
                        <td>{proposal.creator && <Address address={proposal.creator} />}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 opacity-60">
                <p>Нет голосований для отображения</p>
              </div>
            )}
          </div>
        </div>

        {/* Интересные факты */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-xl">
            <div className="card-body">
              <h2 className="card-title">💡 Знаете ли вы?</h2>
              <p>Все голосования хранятся в блокчейне Ethereum и не могут быть изменены или удалены.</p>
              <p className="text-sm opacity-80 mt-2">Это гарантирует прозрачность и неизменность результатов.</p>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500 to-teal-600 text-white shadow-xl">
            <div className="card-body">
              <h2 className="card-title">🔒 Безопасность</h2>
              <p>Каждый адрес может проголосовать только один раз в каждом голосовании.</p>
              <p className="text-sm opacity-80 mt-2">Смарт-контракт автоматически проверяет уникальность голосов.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
