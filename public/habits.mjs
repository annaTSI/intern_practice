import {
  HABIT_IDS,
  emptyState,
  localDateKey,
  readState,
  saveState,
  setHabit,
} from "./habits-state.mjs";

/** @typedef {import('./habits-state.mjs').HabitStorage} HabitStorage */
/** @param {Document} document
 * @param {{storage: () => HabitStorage, now?: () => Date}} options */
export function mountTracker(document, { storage, now = () => new Date() }) {
  const inputs = [...document.querySelectorAll("input[type=checkbox]")];
  const checkboxes = inputs.map(
    (input) => /** @type {HTMLInputElement} */ (input),
  );
  const dateLabel = /** @type {HTMLTimeElement} */ (
    document.querySelector("#today")
  );
  const count = /** @type {HTMLElement} */ (
    document.querySelector("#completed")
  );
  const percent = /** @type {HTMLElement} */ (
    document.querySelector("#percent")
  );
  const progress = /** @type {HTMLProgressElement} */ (
    document.querySelector("#day-progress")
  );
  const storageLabel = /** @type {HTMLElement} */ (
    document.querySelector("#storage-status")
  );
  let { state, message } = readState(storage, localDateKey(now()));

  function render() {
    for (const input of checkboxes)
      input.checked = state.checked.includes(input.id);
    dateLabel.dateTime = state.date;
    dateLabel.textContent = now().toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    count.textContent = `${state.checked.length} of ${HABIT_IDS.length} habits complete`;
    percent.textContent = `${Math.round((state.checked.length / HABIT_IDS.length) * 100)}%`;
    progress.value = state.checked.length;
    storageLabel.textContent =
      message || "Progress saved in this browser · A fresh start every day";
    for (const section of ["morning", "evening"]) {
      const group = checkboxes.filter(
        (input) => input.dataset.section === section,
      );
      const label = /** @type {HTMLElement} */ (
        document.querySelector(`#${section}-count`)
      );
      label.textContent = `${group.filter((input) => input.checked).length} / ${group.length}`;
    }
  }

  function refresh() {
    const date = localDateKey(now());
    if (state.date !== date) {
      state = emptyState(date);
      message = saveState(storage, state);
    }
    render();
  }

  /** @param {Event} event */
  function onChange(event) {
    const input = /** @type {HTMLInputElement} */ (event.target);
    const checked = input.checked;
    const date = localDateKey(now());
    if (state.date !== date) state = emptyState(date);
    state = setHabit(state, input.id, checked);
    message = saveState(storage, state);
    render();
  }

  for (const input of checkboxes) input.addEventListener("change", onChange);
  document.addEventListener("visibilitychange", refresh);
  document.defaultView?.addEventListener("focus", refresh);
  render();
  return {
    refresh,
    destroy() {
      for (const input of checkboxes)
        input.removeEventListener("change", onChange);
      document.removeEventListener("visibilitychange", refresh);
      document.defaultView?.removeEventListener("focus", refresh);
    },
  };
}
