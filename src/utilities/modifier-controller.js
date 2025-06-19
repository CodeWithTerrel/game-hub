import {account, getUser, updateUser} from './user-controller.js';

export const CARD_BACK_OPTION = {
  black: "1b",
  red: "2b",
};

/**
 * This method will unlock a given item for the user.
 * @param {number} userId
 * @param {string} category
 * @param {string} option
 * @param {number} cost
 * @returns {Promise<Account | null>}
 */
export async function unlockItem(userId, category, option, cost) {
  const user = await getUser(userId);

  if (!user.unlocks) user.unlocks = {};
  if (!user.unlocks[category]) user.unlocks[category] = [];

  if (!user.unlocks[category].includes(option) && user.credits >= cost) {
    user.credits -= cost;
    user.unlocks[category].push(option);

    return updateUser(user);
  }

  return null;
}

/**
 * Sets the active modifier for the given user.
 * @param {number} userId
 * @param {string} category
 * @param {string} option
 * @returns {Promise<any>}
 */
export async function setActiveModifier(userId, category, option) {
  const user = await getUser(userId);

  user.activeModifiers ??= {};
  user.activeModifiers[category] = option;

  await updateUser(user);
  return updateActiveModifiers();
}

/**
 * Gets the current user's active modifiers, using defaults if nothing else is selected.
 * @returns {Promise<Record<string, string>>}
 */
export async function getActiveModifiers() {
  return {
    "cardBack": "black",
    "colorTheme": "purple",
    ...((await account)?.activeModifiers ?? {})
  }
}

/**
 * Apply the user's active modifiers to the page.
 */
export async function updateActiveModifiers() {
  const modifiers = await getActiveModifiers();

  // set theme color
  const BG_COLORS = {
    purple: '#EBE7F0',
    blue: '#D4EEF4',
    green: '#E3EECC',
    orange: '#FFE9CC',
    pink: '#FFE0EE',
  };
  document.documentElement.style.setProperty("--primary-color", `var(--sp-${modifiers.colorTheme})`);
  document.documentElement.style.setProperty("--primary-bg", BG_COLORS[modifiers.colorTheme]);
}

window.addEventListener('load', updateActiveModifiers);
