import { useState } from "react";
import { useAccount } from "wagmi";

interface CreateProposalFormProps {
  onCreate: (title: string, description: string, options: string[], duration: number) => Promise<void>;
  isCreating: boolean;
}

export const CreateProposalForm: React.FC<CreateProposalFormProps> = ({ onCreate, isCreating }) => {
  const { address: connectedAddress } = useAccount();
  const [isExpanded, setIsExpanded] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    options: ["", ""],
    duration: "7",
  });

  const [errors, setErrors] = useState({
    title: "",
    description: "",
    options: "",
    duration: "",
  });

  const validateForm = () => {
    const newErrors = {
      title: "",
      description: "",
      options: "",
      duration: "",
    };

    if (!formData.title.trim()) {
      newErrors.title = "Заголовок обязателен";
    } else if (formData.title.length > 100) {
      newErrors.title = "Заголовок слишком длинный (макс. 100 символов)";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Описание обязательно";
    } else if (formData.description.length > 500) {
      newErrors.description = "Описание слишком длинное (макс. 500 символов)";
    }

    const validOptions = formData.options.filter(opt => opt.trim() !== "");
    if (validOptions.length < 2) {
      newErrors.options = "Минимум 2 варианта обязательны";
    } else if (validOptions.length > 10) {
      newErrors.options = "Максимум 10 вариантов";
    }

    const duration = parseInt(formData.duration);
    if (isNaN(duration) || duration < 1) {
      newErrors.duration = "Длительность должна быть минимум 1 день";
    } else if (duration > 365) {
      newErrors.duration = "Длительность не может превышать 365 дней";
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const validOptions = formData.options.filter(opt => opt.trim() !== "");
    const durationInSeconds = parseInt(formData.duration) * 24 * 60 * 60;

    await onCreate(formData.title, formData.description, validOptions, durationInSeconds);

    // Сброс формы после успешного создания
    setFormData({
      title: "",
      description: "",
      options: ["", ""],
      duration: "7",
    });
    setIsExpanded(false);
  };

  const addOption = () => {
    if (formData.options.length < 10) {
      setFormData({
        ...formData,
        options: [...formData.options, ""],
      });
    }
  };

  const removeOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData({
        ...formData,
        options: formData.options.filter((_, i) => i !== index),
      });
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const presetDurations = [
    { label: "1 день", value: "1" },
    { label: "3 дня", value: "3" },
    { label: "1 неделя", value: "7" },
    { label: "2 недели", value: "14" },
    { label: "1 месяц", value: "30" },
  ];

  if (!isExpanded) {
    return (
      <div className="card bg-gradient-to-br from-primary to-secondary text-primary-content shadow-xl">
        <div className="card-body">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="card-title text-2xl mb-2">✨ Создать новое голосование</h2>
              <p className="opacity-90">Запустите свое голосование за несколько кликов</p>
            </div>
            <button className="btn btn-neutral btn-lg" onClick={() => setIsExpanded(true)} disabled={!connectedAddress}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Создать
            </button>
          </div>
          {!connectedAddress && (
            <div className="alert alert-warning mt-4">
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
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span>Подключите кошелек для создания голосования</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-200 shadow-xl">
      <div className="card-body">
        <div className="flex justify-between items-center mb-4">
          <h2 className="card-title text-2xl">➕ Создать новое голосование</h2>
          <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setIsExpanded(false)}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Заголовок */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold text-lg">📝 Заголовок голосования</span>
              <span className="label-text-alt">{formData.title.length}/100</span>
            </label>
            <input
              type="text"
              placeholder="Например: Выбор технологии для изучения"
              className={`input input-bordered input-lg ${errors.title ? "input-error" : ""}`}
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              maxLength={100}
            />
            {errors.title && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.title}</span>
              </label>
            )}
          </div>

          {/* Описание */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold text-lg">📄 Описание</span>
              <span className="label-text-alt">{formData.description.length}/500</span>
            </label>
            <textarea
              placeholder="Опишите детали голосования..."
              className={`textarea textarea-bordered textarea-lg h-32 ${errors.description ? "textarea-error" : ""}`}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              maxLength={500}
            />
            {errors.description && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.description}</span>
              </label>
            )}
          </div>

          {/* Варианты */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold text-lg">🎯 Варианты ответов (2-10)</span>
            </label>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex items-center justify-center w-10 h-12 bg-base-300 rounded-lg font-bold">
                    {index + 1}
                  </div>
                  <input
                    type="text"
                    placeholder={`Вариант ${index + 1}`}
                    className="input input-bordered flex-grow"
                    value={option}
                    onChange={e => updateOption(index, e.target.value)}
                  />
                  {formData.options.length > 2 && (
                    <button type="button" className="btn btn-error btn-square" onClick={() => removeOption(index)}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            {errors.options && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.options}</span>
              </label>
            )}
            {formData.options.length < 10 && (
              <button type="button" className="btn btn-outline btn-sm mt-3" onClick={addOption}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Добавить вариант
              </button>
            )}
          </div>

          {/* Длительность */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold text-lg">⏰ Длительность голосования</span>
            </label>
            <div className="flex gap-2 mb-2">
              {presetDurations.map(preset => (
                <button
                  key={preset.value}
                  type="button"
                  className={`btn btn-sm ${formData.duration === preset.value ? "btn-primary" : "btn-outline"}`}
                  onClick={() => setFormData({ ...formData, duration: preset.value })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                min="1"
                max="365"
                placeholder="Дни"
                className={`input input-bordered flex-grow ${errors.duration ? "input-error" : ""}`}
                value={formData.duration}
                onChange={e => setFormData({ ...formData, duration: e.target.value })}
              />
              <span className="text-lg font-semibold">дней</span>
            </div>
            {errors.duration && (
              <label className="label">
                <span className="label-text-alt text-error">{errors.duration}</span>
              </label>
            )}
          </div>

          <div className="divider"></div>

          {/* Кнопки */}
          <div className="flex gap-4">
            <button
              type="button"
              className="btn btn-ghost flex-1"
              onClick={() => setIsExpanded(false)}
              disabled={isCreating}
            >
              Отмена
            </button>
            <button
              type="submit"
              className={`btn btn-primary flex-1 ${isCreating ? "loading" : ""}`}
              disabled={isCreating}
            >
              {isCreating ? (
                <>
                  <span className="loading loading-spinner"></span>
                  Создание...
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Создать голосование
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
