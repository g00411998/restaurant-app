import { ORDER_STEPS } from '../constants.js';
import { formatClockTime } from '../utils/formatters.js';

function describeStep(stepIndex, currentStepIndex) {
  if (stepIndex < currentStepIndex) {
    return 'done';
  }

  return stepIndex === currentStepIndex ? 'current' : 'upcoming';
}

export default function StatusTimeline({ status, statusHistory = [] }) {
  const currentStepIndex = ORDER_STEPS.findIndex((step) => step.status === status);
  const reachedAt = new Map(statusHistory.map((change) => [change.status, change.changedAt]));

  return (
    <ol className="status-timeline">
      {ORDER_STEPS.map((step, stepIndex) => {
        const stepState = describeStep(stepIndex, currentStepIndex);

        return (
          <li
            key={step.status}
            className={`status-timeline__step is-${stepState}`}
            aria-current={stepState === 'current' ? 'step' : undefined}
          >
            <span className="status-timeline__icon" aria-hidden="true">
              {step.icon}
            </span>
            <span className="status-timeline__label">{step.label}</span>
            <span className="status-timeline__time">
              {reachedAt.has(step.status) ? formatClockTime(reachedAt.get(step.status)) : 'Waiting'}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
