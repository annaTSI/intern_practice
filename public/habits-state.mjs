export const STORAGE_KEY = "daily-habits:v1";
export const HABIT_IDS = Object.freeze([
  "water",
  "move",
  "breathe",
  "plan",
  "reflect",
  "gratitude",
  "prepare",
  "unplug",
]);

/** @typedef {{date: string, checked: string[]}} HabitState */
/** @typedef {{getItem(key: string): string | null, setItem(key: string, value: string): void}} HabitStorage */

/** @param {Date} date */
export function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** @param {string} date @returns {HabitState} */
export function emptyState(date) {
  return { date, checked: [] };
}

/** @param {() => HabitStorage} storage @param {string} date
 * @returns {{state: HabitState, message: string}} */
export function readState(storage, date) {
  try {
    const raw = storage().getItem(STORAGE_KEY);
    if (raw === null) return { state: emptyState(date), message: "" };
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      typeof parsed.date !== "string" ||
      !Array.isArray(parsed.checked) ||
      parsed.checked.some(
        (/** @type {unknown} */ id) =>
          typeof id !== "string" || !HABIT_IDS.includes(id),
      ) ||
      new Set(parsed.checked).size !== parsed.checked.length
    )
      throw new Error("Invalid saved checklist");
    return {
      state:
        parsed.date === date
          ? { date, checked: [...parsed.checked] }
          : emptyState(date),
      message: "",
    };
  } catch {
    return {
      state: emptyState(date),
      message:
        "Saved progress could not be loaded. You can still use this checklist; changes will try to save again.",
    };
  }
}

/** @param {() => HabitStorage} storage @param {HabitState} state */
export function saveState(storage, state) {
  try {
    storage().setItem(STORAGE_KEY, JSON.stringify(state));
    return "";
  } catch {
    return "Progress cannot be saved in this browser. Keep this page open to use your checklist.";
  }
}

/** @param {HabitState} state @param {string} id @param {boolean} checked @returns {HabitState} */
export function setHabit(state, id, checked) {
  if (!HABIT_IDS.includes(id)) return state;
  const selected = new Set(state.checked);
  if (checked) selected.add(id);
  else selected.delete(id);
  return { date: state.date, checked: [...selected] };
}
