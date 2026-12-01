// Shared toast notifications.
//
// Classic (non-module) script: the toast* helpers are page globals called from
// app scripts and inline template scripts. Messages are rendered as plain text,
// never HTML, so callers must not pre-escape them and cannot inject markup.

function createToast(bgType, messageType, message, length = 5000) {
  // bgType should be one of the bootstrap bg types (e.g. bg-primary, bg-success, bg-danger)
  const container = document.getElementById("toasts");
  if (!container) return;

  const element = document.createElement("div");
  element.className = "toast";
  element.setAttribute("role", "alert");
  element.setAttribute("aria-live", "assertive");
  element.setAttribute("aria-atomic", "true");
  element.dataset.bsDelay = String(length);
  element.innerHTML = `
    <div class="toast-header ${bgType}">
      <strong class="me-auto"></strong>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
    <div class="toast-body"></div>
  `;
  element.querySelector("strong").textContent = messageType;
  element.querySelector(".toast-body").textContent = String(message ?? "");

  // Dismissed toasts would otherwise pile up in the DOM for the life of the page.
  element.addEventListener("hidden.bs.toast", () => element.remove());
  container.append(element);
  bootstrap.Toast.getOrCreateInstance(element).show();
}

function toastError(message, length) {
  createToast("bg-danger", "Error", message, length);
}

function toastSuccess(message, length) {
  createToast("bg-success", "Success", message, length);
}

function toastWarning(message, length) {
  createToast("bg-warning", "Warning", message, length);
}

function toastInfo(message, length) {
  createToast("bg-secondary", "Info", message, length);
}
