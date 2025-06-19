import "/public/css/account-registration.css";
import { updateNavBar } from "./components/navbar.js";
import { account, updateUser, deleteUser } from "./utilities/user-controller.js";
import { deleteStats, hasStats } from "./utilities/stats-controller.js";
import {hashPassword, verifyPasswordToHash} from "./utilities/encrypt-util.js";

// TODO:
export default async function renderAccountPage(
  element = document.createElement("div")
) {
  updateNavBar({
    showBackButton: true,
    title: "Account"
  });

  element.classList.add("account-page");

  element.innerHTML = `
    <div class="account-container">
      <div class="card">
        <h1>Account Settings</h1>
        <p>View your profile and update your password.</p>

        <label>Username</label>
        <input type="text" id="username-display" value="loading..." disabled />

        <label>Current Password</label>
        <div class="reveal-row">
          <input type="password" id="password-display" />
          <button id="togglePassword" type="button">Show</button>
        </div>

        <label for="new-password">New Password</label>
        <input type="password" id="new-password" placeholder="Enter new password" />

        <label for="confirm-password">Confirm New Password</label>
        <input type="password" id="confirm-password" placeholder="Confirm new password" />

        <button id="save-btn" class="btn-login">Save Changes</button>
        <button id="delete-btn" class="btn-delete">Delete Account</button>
      </div>
    </div>

    <div id="deleteModal" class="modal-overlay hidden">
    <div class="modal-content">
      <h2>Confirm Account Deletion</h2>
      <p>This will permanently delete your account and all associated statistics. Are you sure?</p>
      <div class="modal-actions">
        <button id="cancelDelete" class="btn-cancel">Cancel</button>
        <button id="confirmDelete" class="btn-confirm-delete">Delete</button>
      </div>
    </div>
  </div>

  <div id="nukeAnimation" class="nuke-container hidden">
  <div class="nuke-blast"></div>
  <p class="nuke-text">Account Terminated 💥</p>
</div>
  `;

  account.then(account => loadAccount(account));

  return element;
}

function loadAccount(account) {
  const toggleBtn = document.getElementById("togglePassword");
  const usernameInput = document.getElementById("username-display");
  const passwordInput = document.getElementById("password-display");

  usernameInput.value = account.username;

  toggleBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    toggleBtn.textContent = isHidden ? "Hide" : "Show";
  });

  document.getElementById("save-btn").addEventListener("click", async () => {
    const newPassword = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (!newPassword || !confirmPassword) {
      alert("Please enter and confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      account.password = hashPassword(newPassword);
      await updateUser(account, "PUT");
      alert("Password updated successfully.");
      location.reload();
    } catch (err) {
      console.error(err);
      alert("Failed to update password.");
    }
  });


  document.getElementById("delete-btn").addEventListener("click", () => {
    document.getElementById("deleteModal").classList.remove("hidden");
  });

  document.getElementById("cancelDelete").addEventListener("click", () => {
    document.getElementById("deleteModal").classList.add("hidden");
  });



  document.getElementById("confirmDelete").addEventListener("click", async () => {
    const enteredPassword = document.getElementById("password-display").value;

    if (!enteredPassword) {
      alert("Please enter your current password to confirm account deletion.");
      return;
    }

    if (!verifyPasswordToHash(enteredPassword, account.password)) {
      alert("Incorrect password. Account deletion aborted.");
      return;
    }

    try {
      const userHasStats = await hasStats(account.id);
      if (userHasStats) {
        await deleteStats(account.id);
      }
      await deleteUser(account.id);

      // Show animation
      const nuke = document.getElementById("nukeAnimation");
      nuke.classList.remove("hidden");

      // Delay for dramatic effect, then redirect
      setTimeout(() => {
        window.location.href = "/login";
      }, 3000); // 3 seconds
    } catch (error) {
      console.error(error);
      alert("An error occurred while deleting your account.");
    }
  });


}
