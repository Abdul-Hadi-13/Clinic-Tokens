// ui.js: connects the page to logic.js. Saves data with localStorage (R7).

var STORAGE_KEY = "clinicTokens";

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


// Save the current list after every accepted action (R7).
function saveTokens() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clinic.getTokens()));
}

// Create the clinic with saved tokens (R7).
var clinic = createClinic({ tokens: loadTokens() });

// Find the page elements we need..
var nameInput = document.getElementById("name");
var phoneInput = document.getElementById("phone");
var bookBtn = document.getElementById("bookBtn");
var callNextBtn = document.getElementById("callNextBtn");
var messageEl = document.getElementById("message");
var listEl = document.getElementById("list");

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

// Show the full token list (including cancelled and called).
function render() {
  var tokens = clinic.getTokens();

  if (tokens.length === 0) {
    listEl.innerHTML = "<p>No tokens yet.</p>";
    return;
  }

  var html = "<table><thead><tr>" +
    "<th>Token</th><th>Name</th><th>Phone</th><th>Status</th><th>Action</th>" +
    "</tr></thead><tbody>";

  tokens.forEach(function (t) {
    html += "<tr>" +
      "<td>" + t.token + "</td>" +
      "<td>" + esc(t.name) + "</td>" +
      "<td>" + esc(t.phone) + "</td>" +
      "<td>" + esc(t.status) + "</td>" +
      "<td class=\"row-actions\">";

    // Only waiting tokens can be cancelled (R4).
    if (t.status === "waiting") {
      html += "<button type=\"button\" data-cancel=\"" + t.token + "\">Cancel</button>";
    }

    html += "</td></tr>";
  });

  html += "</tbody></table>";
  listEl.innerHTML = html;
}

// Book button (R1-R3, R6, R7).
bookBtn.addEventListener("click", function () {
  var result = clinic.book({
    name: nameInput.value,
    phone: phoneInput.value
  });

  if (result.ok) {
    showMessage("Token " + result.token + " booked.");
    nameInput.value = "";
    phoneInput.value = "";
    saveTokens(); // save after accepted action (R7)
  } else {
    // Refusal: show clear message, data stays the same (R6).
    showMessage(result.error);
  }

  render();
});

// Call next button (R5, R6, R7).
callNextBtn.addEventListener("click", function () {
  var result = clinic.callNext();

  if (result.ok) {
    showMessage("Token " + result.token + " called.");
    saveTokens(); // save after accepted action (R7)
  } else {
    showMessage(result.error);
  }

  render();
});

// Cancel buttons inside the list (R4, R6, R7).
listEl.addEventListener("click", function (event) {
  var btn = event.target.closest("[data-cancel]");
  if (!btn) {
    return;
  }

  var token = Number(btn.getAttribute("data-cancel"));
  var result = clinic.cancel(token);

  if (result.ok) {
    showMessage("Token " + token + " cancelled.");
    saveTokens(); // save after accepted action (R7)
  } else {
    showMessage(result.error);
  }

  render();
});

// Show the list when the page opens.
render();
