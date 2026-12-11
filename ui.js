// ui.js: connects the page to logic.js. Saves data with localStorage (R7).

var STORAGE_KEY = "clinicTokens";
var LAST_TOKEN_KEY = "clinicLastToken"; // Version 2 (R11/R7)

// Load saved tokens (R7). If missing or broken, start with an empty list.
function loadTokens() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    var data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      return [];
    }
    return data;
  } catch (e) {
    return [];
  }
}

// Load saved lastToken counter (R11/R7). Missing/broken means undefined (logic falls back).
function loadLastToken() {
  try {
    var raw = localStorage.getItem(LAST_TOKEN_KEY);
    if (raw === null || raw === "") {
      return undefined;
    }
    var num = Number(raw);
    if (!isFinite(num)) {
      return undefined;
    }
    return num;
  } catch (e) {
    return undefined;
  }
}

// Save the current list and counter after every accepted action (R7, R11).
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clinic.getTokens()));
  localStorage.setItem(LAST_TOKEN_KEY, String(clinic.getLastToken()));
}

// Create the clinic with saved data (R7). Version 2 uses checkFormat: true.
var clinic = createClinic({ tokens: loadTokens(), lastToken: loadLastToken(), checkFormat: true });

// Find the page elements we need.
var nameInput = document.getElementById("name");
var phoneInput = document.getElementById("phone");
var bookBtn = document.getElementById("bookBtn");
var stopEditBtn = document.getElementById("stopEditBtn");
var callNextBtn = document.getElementById("callNextBtn");
var clearAllBtn = document.getElementById("clearAllBtn");
var messageEl = document.getElementById("message");
var listEl = document.getElementById("list");

// Edit mode state (R10). null means normal booking mode.
var editingToken = null;

// Show a message (success or refusal).
function showMessage(text) {
  messageEl.textContent = text;
}

// Escape text before putting it into HTML.
function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Show date/time (R12). Old tokens without bookedAt show "-".
function formatDateTime(iso) {
  if (!iso) {
    return "-";
  }
  var d = new Date(iso);
  if (isNaN(d.getTime())) {
    return "-";
  }
  return d.toLocaleString();
}

// Switch between book mode and edit mode (R10).
function setEditMode(token) {
  editingToken = token;
  if (token === null) {
    bookBtn.textContent = "Book token";
    stopEditBtn.style.display = "none";
    nameInput.value = "";
    phoneInput.value = "";
  } else {
    bookBtn.textContent = "Save changes";
    stopEditBtn.style.display = "inline-block";
  }
}

// Show the full token list (including cancelled and called).
function render() {
  var tokens = clinic.getTokens();

  if (tokens.length === 0) {
    listEl.innerHTML = "<p>No tokens yet.</p>";
    return;
  }

  var html = "<table><thead><tr>" +
    "<th>Token</th><th>Name</th><th>Phone</th><th>Status</th><th>Date/Time</th><th>Action</th>" +
    "</tr></thead><tbody>";

  tokens.forEach(function (t) {
    html += "<tr>" +
      "<td>" + t.token + "</td>" +
      "<td>" + esc(t.name) + "</td>" +
      "<td>" + esc(t.phone) + "</td>" +
      "<td>" + esc(t.status) + "</td>" +
      "<td>" + esc(formatDateTime(t.bookedAt)) + "</td>" +
      "<td class=\"row-actions\">";

    // Only waiting tokens can be cancelled (R4).
    if (t.status === "waiting") {
      html += "<button type=\"button\" data-cancel=\"" + t.token + "\">Cancel</button> ";
    }

    // Edit and delete available on rows (R10, R11).
    html += "<button type=\"button\" data-edit=\"" + t.token + "\">Edit</button> ";
    html += "<button type=\"button\" data-delete=\"" + t.token + "\">Delete</button>";

    html += "</td></tr>";
  });

  html += "</tbody></table>";
  listEl.innerHTML = html;
}

// Book / Save changes button (R1-R3, R6, R7, R8-R10).
bookBtn.addEventListener("click", function () {
  var payload = { name: nameInput.value, phone: phoneInput.value };

  if (editingToken !== null) {
    // R10: edit existing token.
    var editResult = clinic.editToken(editingToken, payload);
    if (editResult.ok) {
      showMessage("Token " + editingToken + " updated.");
      setEditMode(null);
      saveState();
    } else {
      // Refusal: show message, keep edit mode open (plan).
      showMessage(editResult.error);
    }
    render();
    return;
  }

  var result = clinic.book(payload);
  if (result.ok) {
    showMessage("Token " + result.token + " booked.");
    nameInput.value = "";
    phoneInput.value = "";
    saveState(); // save after accepted action (R7)
  } else {
    // Refusal: show clear message, data stays the same (R6).
    showMessage(result.error);
  }

  render();
});

// Stop editing button (R10).
stopEditBtn.addEventListener("click", function () {
  setEditMode(null);
  showMessage("Editing stopped.");
  render();
});

// Call next button (R5, R6, R7).
callNextBtn.addEventListener("click", function () {
  var result = clinic.callNext();
  if (result.ok) {
    showMessage("Token " + result.token + " called.");
    saveState(); // save after accepted action (R7)
  } else {
    showMessage(result.error);
  }
  render();
});

// Delete all history button (R11, R7).
clearAllBtn.addEventListener("click", function () {
  var sure = confirm("Are you sure?");
  if (!sure) {
    return;
  }
  var result = clinic.clearAll();
  if (result.ok) {
    showMessage("All history deleted.");
    setEditMode(null);
    saveState();
  } else {
    showMessage(result.error);
  }
  render();
});

// Buttons inside the list: cancel, edit, delete (R4, R6, R7, R10, R11).
listEl.addEventListener("click", function (event) {
  var cancelBtn = event.target.closest("[data-cancel]");
  var editBtn = event.target.closest("[data-edit]");
  var deleteBtn = event.target.closest("[data-delete]");

  if (cancelBtn) {
    var tokenToCancel = Number(cancelBtn.getAttribute("data-cancel"));
    var cancelResult = clinic.cancel(tokenToCancel);
    if (cancelResult.ok) {
      showMessage("Token " + tokenToCancel + " cancelled.");
      saveState();
    } else {
      showMessage(cancelResult.error);
    }
    render();
    return;
  }

  if (editBtn) {
    var tokenToEdit = Number(editBtn.getAttribute("data-edit"));
    var tokens = clinic.getTokens();
    var entry = tokens.find(function (t) { return t.token === tokenToEdit; });
    if (!entry) {
      showMessage("This token does not exist.");
      render();
      return;
    }
    // Put token values in form and switch to edit mode (R10).
    nameInput.value = entry.name;
    phoneInput.value = entry.phone;
    setEditMode(tokenToEdit);
    showMessage("Editing token " + tokenToEdit + ".");
    render();
    return;
  }

  if (deleteBtn) {
    var tokenToDelete = Number(deleteBtn.getAttribute("data-delete"));
    var sureDelete = confirm("Are you sure?");
    if (!sureDelete) {
      return;
    }
    var deleteResult = clinic.deleteToken(tokenToDelete);
    if (deleteResult.ok) {
      showMessage("Token " + tokenToDelete + " deleted.");
      // If we were editing this token, stop edit mode.
      if (editingToken === tokenToDelete) {
        setEditMode(null);
      }
      saveState();
    } else {
      showMessage(deleteResult.error);
    }
    render();
  }
});

// Show the list when the page opens.
render();
