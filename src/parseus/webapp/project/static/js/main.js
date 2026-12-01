// Site-wide behaviour for every page (loaded from base.html as a module).
//
// Runs after the document is parsed. Each feature looks up its own elements and
// does nothing when they are absent, because base.html renders only the parts
// that apply to the visitor: the settings modal and datastore status for signed
// in users, the sign-in modal for anonymous ones.
//
// The toast* helpers and `bootstrap` are page globals from classic scripts.

const csrfToken =
  document.querySelector('meta[name="csrf-token"]')?.content ?? "";

// Swap a button's content for a spinner + label. Returns a function that
// restores the original content. Labels are static strings, never user input.
function setButtonBusy(button, label) {
  const original = button.innerHTML;
  button.disabled = true;
  button.innerHTML = `
    <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
    <span role="status">${label}</span>
  `;
  return () => {
    button.disabled = false;
    button.innerHTML = original;
  };
}

// ---------------------------------------------------------------------------
// Datastore status (signed-in users)
// ---------------------------------------------------------------------------

const POLL_INTERVAL_MS = 10000;
const STATUS_TIMEOUT_MS = 8000;

const userButton = document.getElementById("user-console-button");
const statusUrl = userButton?.dataset.statusUrl;
let statusController = null;

// Last status that was written to the DOM. Re-applying an identical state would
// remove and re-add the status classes, which restarts the CSS animations on the
// status dot and can flash the chip for a frame.
let lastRenderedStatus = null;

function updateDatastoreStatus(isOnline, labelOverride = null) {
  const statusDot = document.getElementById("user-icon");
  const statusText = document.getElementById("database-status-text");
  if (!userButton || !statusDot) return;

  const statusClass = isOnline ? "is-datastore-online" : "is-datastore-offline";
  const statusLabel =
    labelOverride || (isOnline ? "Datastore live" : "Datastore offline");

  const rendered = `${statusClass}|${statusLabel}`;
  if (lastRenderedStatus === rendered) return;
  lastRenderedStatus = rendered;

  for (const element of [userButton, statusDot]) {
    element.classList.remove("is-datastore-online", "is-datastore-offline");
    element.classList.add(statusClass);
  }
  userButton.setAttribute("aria-label", `User menu. ${statusLabel}.`);
  if (statusText) statusText.textContent = statusLabel;

  // The home page repeats the status in its hero (home.html); same poll, no extra request.
  const homeStatus = document.querySelector("[data-home-status]");
  if (homeStatus) {
    homeStatus.classList.toggle("is-online", isOnline);
    homeStatus.classList.toggle("is-offline", !isOnline);
    const homeText = homeStatus.querySelector("[data-home-status-text]");
    if (homeText) homeText.textContent = statusLabel;
  }
}

// Gets status of the datastore connection. A newer request supersedes one that
// is still in flight, so slow responses can never pile up or land out of order.
async function getDatabaseStatus() {
  // Don't poll from a backgrounded tab; the visibilitychange handler below
  // refreshes immediately when the tab becomes visible again.
  if (document.hidden || !statusUrl) return;

  statusController?.abort();
  const controller = new AbortController();
  statusController = controller;
  const timeout = setTimeout(() => controller.abort(), STATUS_TIMEOUT_MS);

  try {
    const response = await fetch(statusUrl, {
      method: "POST",
      headers: { "X-CSRFToken": csrfToken },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Status request failed (${response.status})`);
    const data = await response.json();
    updateDatastoreStatus(data.status === true);
  } catch (error) {
    // A superseded request is aborted on purpose; the newer one reports.
    if (statusController !== controller) return;
    console.error("Datastore status check failed:", error.message);
    updateDatastoreStatus(false, "Status unavailable");
  } finally {
    clearTimeout(timeout);
    if (statusController === controller) statusController = null;
  }
}

if (statusUrl) {
  getDatabaseStatus();
  setInterval(getDatabaseStatus, POLL_INTERVAL_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) getDatabaseStatus();
  });
}

// ---------------------------------------------------------------------------
// Settings modal: datastore form (signed-in users)
// ---------------------------------------------------------------------------

const elasticForm = document.getElementById("elastic-form");

// Display a server message, given as a [type, text] pair.
function displayMessage([type, text]) {
  switch (type) {
    case "error":
      toastError(text, 5000);
      break;
    case "success":
      toastSuccess(text, 5000);
      break;
    case "warning":
      toastWarning(text, 5000);
      break;
    default:
      toastInfo(text, 5000);
  }
}

function clearValidation(form) {
  form.classList.remove("was-validated");
  form
    .querySelectorAll(".is-valid, .is-invalid")
    .forEach((element) => element.classList.remove("is-valid", "is-invalid"));
  form
    .querySelectorAll(".invalid-feedback")
    .forEach((element) => (element.textContent = ""));
}

// Apply a 400 response of the form {field: [{message, code}, ...]}.
function showFieldErrors(form, errors) {
  for (const [name, fieldErrors] of Object.entries(errors)) {
    const message = fieldErrors?.[0]?.message ?? "Invalid value.";
    const field = form.elements.namedItem(name);
    const feedback = document.getElementById(`elastic-${name}-invalid`);
    if (!field && !feedback) {
      // A form-level error with nowhere to render inline.
      toastError(message, 5000);
      continue;
    }
    if (feedback) feedback.textContent = message;
    field?.classList.add("is-invalid");
  }
  // Mark every other visible field valid.
  form
    .querySelectorAll(
      "input:not(.is-invalid):not([type=hidden]), select:not(.is-invalid)"
    )
    .forEach((element) => element.classList.add("is-valid"));
}

async function handleElasticSave(event) {
  event.preventDefault();
  const form = elasticForm;

  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    return;
  }
  clearValidation(form);

  const restoreButton = setButtonBusy(event.currentTarget, "Checking connection...");
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "X-CSRFToken": csrfToken },
      body: new URLSearchParams(new FormData(form)),
      signal: AbortSignal.timeout(10000),
    });

    if (response.status === 400) {
      // Bad request: put the field errors next to their inputs.
      showFieldErrors(form, await response.json());
      return;
    }
    if (!response.ok) {
      toastError(`Error ${response.status}: ${response.statusText}`, 5000);
      return;
    }

    const data = await response.json();
    if (data.messages.length > 0) {
      data.messages.forEach(displayMessage);
      return;
    }
    toastSuccess("Saved Datastore settings", 3000);
    bootstrap.Modal.getOrCreateInstance("#settings-modal").hide();
    getDatabaseStatus();
    // Never leave the password sitting in the form.
    const password = form.elements.namedItem("datastore_password");
    if (password) password.value = "";
  } catch (error) {
    const reason =
      error.name === "TimeoutError" ? "the request timed out" : error.message;
    toastError(`Error saving datastore settings: ${reason}`, 5000);
  } finally {
    restoreButton();
  }
}

// The username/password fields only apply when authentication is switched on.
function toggleAuthFields() {
  const enabled = document.getElementById("id_datastore_authenticate").checked;
  document
    .querySelectorAll(
      "#opensearch-group input[type=text], #opensearch-group input[type=password]"
    )
    .forEach((input) => (input.disabled = !enabled));
  document.getElementById("os-username").hidden = !enabled;
  document.getElementById("os-password").hidden = !enabled;
}

if (elasticForm) {
  document
    .getElementById("id_datastore_authenticate")
    .addEventListener("change", toggleAuthFields);
  document
    .getElementById("elastic-form-save")
    .addEventListener("click", handleElasticSave);
  toggleAuthFields();
}

// ---------------------------------------------------------------------------
// Sign-in modal (anonymous visitors)
// ---------------------------------------------------------------------------

async function submitLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const loginMessage = document.getElementById("loginMessage");
  const restoreButton = setButtonBusy(
    document.getElementById("login-modal-submit"),
    "Unlocking workspace..."
  );
  loginMessage.textContent = "";

  let reloading = false;
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
    const data = await response.json();
    if (data.success) {
      // Keep the busy state on screen until the reload replaces the page.
      reloading = true;
      window.location.reload();
    } else {
      loginMessage.textContent = data.message;
    }
  } catch (error) {
    console.error("Sign-in failed:", error);
    loginMessage.textContent =
      "Something interrupted the sign-in handshake. Please try again.";
  } finally {
    if (!reloading) restoreButton();
  }
}

const signInForm = document.getElementById("sign-in-form");
if (signInForm) {
  signInForm.addEventListener("submit", submitLogin);
  // Put the cursor in the first field as soon as the modal is usable.
  document
    .getElementById("login-modal")
    .addEventListener("shown.bs.modal", () =>
      document.getElementById("login-modal-username").focus()
    );
}

// ---------------------------------------------------------------------------
// Tooltips
// ---------------------------------------------------------------------------

document
  .querySelectorAll('[data-bs-toggle="tooltip"]')
  .forEach((element) => bootstrap.Tooltip.getOrCreateInstance(element));
