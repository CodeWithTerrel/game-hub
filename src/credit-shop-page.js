// credit-shop-page.js
import {account, userId} from "./utilities/user-controller.js";
import {router} from "./main.js";
import {CARD_BACK_OPTION, getActiveModifiers, setActiveModifier, unlockItem} from "./utilities/modifier-controller.js";
import {updateNavBar} from "./components/navbar.js";


export default async function renderCreditShopPage(
  element = document.createElement('div'),
  params = { title: 'Credits Shop and Modifiers' }
) {
  updateNavBar({title: params.title, showBackButton: true});

  const user = await account;
  const credits = user?.credits ?? 0;
  const unlocked = user?.unlocks ?? {};
  unlocked.cardBack ??= [];
  unlocked.colorTheme ??= [];
  const activeModifiers = await getActiveModifiers();

  element.innerHTML = `
      <div class="container mt-4">
        <div class="row mt-4">

          <div class="col">
            <h3>Card Back</h3>
            <div class="d-flex flex-row">
              ${renderShopOption("black","Black Grid", 0, unlocked.cardBack, "cardBack")}
              ${renderShopOption("red","Red Grid", 200, unlocked.cardBack, "cardBack")}
            </div>
          </div>

          <div class="col">
            <h3>Color Theme</h3>
            <div>
             ${renderShopOption("purple","Purple", 0, unlocked.colorTheme, "colorTheme")}
             ${renderShopOption("blue","Blue", 200, unlocked.colorTheme, "colorTheme")}
             ${renderShopOption("green","Green", 200, unlocked.colorTheme, "colorTheme")}
             ${renderShopOption("orange","Orange", 200, unlocked.colorTheme, "colorTheme")}
             ${renderShopOption("pink","Pink", 200, unlocked.colorTheme, "colorTheme")}
            </div>
          </div>
        </div>
      </div>
    `;

  selectShopOption("cardBack", activeModifiers.cardBack);
  selectShopOption("colorTheme", activeModifiers.colorTheme);

  element.querySelectorAll('#credits, #pending').forEach(el => {
    el.style.cursor = "pointer";
    el.title = "Go to Credit Shop";
    el.addEventListener('click', () => {
      router.navigate('/credit-shop');
    });
  });

  element.querySelectorAll('.unlock-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const cost = parseInt(button.dataset.cost);
      const label = button.dataset.id;
      const category = button.dataset.category;
      button.textContent = 'Purchasing...';
      button.disabled = true;

      if (credits < cost) {
        button.textContent = 'Insufficient Credits';
        return;
      }

      const response = await unlockItem(user.id, category, label, cost);

      if (response) {
        router.navigate('/hub');
        window.history.back(); // Refresh shop view
      }
      else {
        button.textContent = 'Purchase Failed';
      }
    });
  });

  $('input.modifier-option').on('change', function () {
    setActiveModifier(userId, this.name, this.value);
  })

  return element;
}

/**
 *
 * @param {string} id
 * @param {string} label
 * @param {number} cost
 * @param {string[]} unlockedItems
 * @param {string} category
 * @returns {string}
 */
function renderShopOption(id, label, cost, unlockedItems, category) {
  const unlocked = cost === 0 || unlockedItems.includes(id);
  const inputDisabled = !unlocked ? 'disabled' : '';
  const unlockButton = cost > 0 && !unlocked
    ? ` - <button class="btn btn-sm btn-outline-success unlock-btn" data-cost="${cost}" data-id="${id}" data-category="${category}">Unlock for ${cost} Credits</button>`
    : '';
  if (category === "cardBack") {
    const cardBack = CARD_BACK_OPTION[id];
    label = `<img src="/images/cards/${cardBack}.svg" alt="${label}" width="200" /><br />`

  }
  return `
    <div class="form-check">
      <label class="form-check-label">
        <input class="form-check-input modifier-option" type="radio" name="${category}" value="${id}" ${inputDisabled}>
        ${label} ${unlockButton}
      </label>
    </div>
  `;
}

/**
 *
 * @param {string} category
 * @param {string} option
 */
function selectShopOption(category, option) {
  document.querySelector(`input.modifier-option[name="${category}"][value="${option}"]`).checked = true;
}


