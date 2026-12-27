// UI wiring and localStorage persistence for Clinic Tokens.

(function () {
  const STORAGE_KEY = "clinic_tokens_v1";
  const DAILY_LIMIT = 20;

  const bookForm = document.getElementById("book-form");
  const nameInput = document.getElementById("patient-name");
  const phoneInput = document.getElementById("patient-phone");
  const callNextBtn = document.getElementById("call-next-btn");
  const messageEl = document.getElementById("message");
  const tokensBody = document.getElementById("tokens-body");
  const nowCallingTokenEl = document.getElementById("now-calling-token");
  const nowCallingNameEl = document.getElementById("now-calling-name");
  const waitingCountEl = document.getElementById("waiting-count");
  const nextTokenLabelEl = document.getElementById("next-token-label");
  const dailyLimitCountEl = document.getElementById("daily-limit-count");

  function loadTokens() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(function (item) {
        return (
          item &&
          typeof item === "object" &&
          typeof item.token === "number" &&
          Number.isFinite(item.token) &&
          typeof item.name === "string" &&
          typeof item.phone === "string" &&
          (item.status === "waiting" || item.status === "called" || item.status === "cancelled")
        );
      });
    } catch (err) {
      return [];
    }
  }

  function saveTokens() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clinic.getTokens()));
      return true;
    } catch (err) {
      showMessage("Could not save data in browser storage.", "error");
      return false;
    }
  }

  function formatPhone(value) {
    const digits = String(value || "").replace(/\D/g, "").slice(0, 11);
    if (digits.length > 4) {
      return digits.slice(0, 4) + "-" + digits.slice(4);
    }
    return digits;
  }

  function isValidName(value) {
    const trimmed = String(value || "").trim();
    if (!trimmed) {
      return { ok: false, error: "Patient name is required." };
    }
    if (!/^[A-Za-z ]+$/.test(trimmed)) {
      return { ok: false, error: "Patient name must contain only letters and spaces." };
    }
    if (trimmed.length < 2 || trimmed.length > 50) {
      return { ok: false, error: "Patient name must be between 2 and 50 characters." };
    }
    return { ok: true };
  }

  function isValidPhone(value) {
    return /^03\d{2}-\d{7}$/.test(value);
  }

  function showMessage(text, type) {
    if (!text) {
      messageEl.textContent = "";
      messageEl.className = "message";
      messageEl.hidden = true;
      return;
    }
    messageEl.textContent = text;
    messageEl.className = "message " + (type || "success");
    messageEl.hidden = false;
  }

  const clinic = createClinic({
    limit: DAILY_LIMIT,
    tokens: loadTokens()
  });

  let lastCalledToken = null;
  const initialTokens = clinic.getTokens();
  for (let i = 0; i < initialTokens.length; i++) {
    if (
      initialTokens[i].status === "called" &&
      (lastCalledToken === null || initialTokens[i].token > lastCalledToken)
    ) {
      lastCalledToken = initialTokens[i].token;
    }
  }

  function findByToken(list, tokenNumber) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].token === tokenNumber) {
        return list[i];
      }
    }
    return null;
  }

  function render() {
    const tokens = clinic.getTokens();

    let waitingCount = 0;
    let activeCount = 0;
    let nextWaiting = null;

    for (let i = 0; i < tokens.length; i++) {
      const item = tokens[i];
      if (item.status === "waiting") {
        waitingCount += 1;
        activeCount += 1;
        if (nextWaiting === null || item.token < nextWaiting.token) {
          nextWaiting = item;
        }
      } else if (item.status === "called") {
        activeCount += 1;
      }
    }

    const lastCalled = lastCalledToken === null ? null : findByToken(tokens, lastCalledToken);
    if (lastCalled && lastCalled.status === "called") {
      nowCallingTokenEl.textContent = "#" + lastCalled.token;
      nowCallingNameEl.textContent = lastCalled.name;
    } else {
      nowCallingTokenEl.textContent = "None";
      nowCallingNameEl.textContent = "No patient called yet";
    }

    waitingCountEl.textContent = String(waitingCount);
    nextTokenLabelEl.textContent = nextWaiting ? "Next in line: #" + nextWaiting.token : "Next in line: —";
    dailyLimitCountEl.textContent = activeCount + " / " + DAILY_LIMIT;

    tokensBody.textContent = "";

    if (tokens.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = document.createElement("td");
      emptyCell.colSpan = 5;
      emptyCell.className = "empty-state";
      emptyCell.textContent = "No tokens booked yet.";
      emptyRow.appendChild(emptyCell);
      tokensBody.appendChild(emptyRow);
      return;
    }

    for (let i = 0; i < tokens.length; i++) {
      const item = tokens[i];
      const row = document.createElement("tr");

      const tokenCell = document.createElement("td");
      tokenCell.className = "token-num";
      tokenCell.textContent = "#" + item.token;
      row.appendChild(tokenCell);

      const nameCell = document.createElement("td");
      nameCell.textContent = item.name;
      row.appendChild(nameCell);

      const phoneCell = document.createElement("td");
      phoneCell.textContent = item.phone;
      row.appendChild(phoneCell);

      const statusCell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "badge " + item.status;
      badge.textContent = item.status;
      statusCell.appendChild(badge);
      row.appendChild(statusCell);

      const actionCell = document.createElement("td");
      if (item.status === "waiting") {
        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-cancel";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", (function (tokenNum) {
          return function () {
            handleCancel(tokenNum);
          };
        })(item.token));
        actionCell.appendChild(cancelBtn);
      } else {
        const dash = document.createElement("span");
        dash.className = "muted";
        dash.textContent = "—";
        actionCell.appendChild(dash);
      }
      row.appendChild(actionCell);

      tokensBody.appendChild(row);
    }
  }

  function handleBook(event) {
    event.preventDefault();
    const trimmedName = String(nameInput.value || "").trim();
    const formattedPhone = formatPhone(phoneInput.value);
    phoneInput.value = formattedPhone;

    if (!trimmedName && !formattedPhone) {
      showMessage("Name and phone number are required.", "error");
      return;
    }

    const nameCheck = isValidName(trimmedName);
    if (!nameCheck.ok) {
      showMessage(nameCheck.error, "error");
      return;
    }

    if (!formattedPhone) {
      showMessage("Phone number is required.", "error");
      return;
    }

    if (!isValidPhone(formattedPhone)) {
      showMessage("Phone number must start with 03 and be 11 digits (e.g. 0300-1234567).", "error");
      return;
    }

    const result = clinic.book({
      name: trimmedName,
      phone: formattedPhone
    });

    if (!result.ok) {
      showMessage(result.error, "error");
      return;
    }

    const bookedName = nameInput.value.trim();
    saveTokens();
    showMessage("Booked token #" + result.token + " for " + bookedName + ".", "success");
    bookForm.reset();
    nameInput.focus();
    render();
  }

  function handleCancel(tokenNum) {
    const result = clinic.cancel(tokenNum);
    if (!result.ok) {
      showMessage(result.error, "error");
      return;
    }

    saveTokens();
    showMessage("Token #" + tokenNum + " has been cancelled.", "success");
    render();
  }

  function handleCallNext() {
    const result = clinic.callNext();
    if (!result.ok) {
      showMessage(result.error, "error");
      return;
    }

    lastCalledToken = result.token;
    const called = findByToken(clinic.getTokens(), result.token);
    saveTokens();
    showMessage(
      "Calling token #" + result.token + (called ? " (" + called.name + ")" : "") + ".",
      "success"
    );
    render();
  }

  phoneInput.addEventListener("input", function () {
    phoneInput.value = formatPhone(phoneInput.value);
  });
  bookForm.addEventListener("submit", handleBook);
  callNextBtn.addEventListener("click", handleCallNext);

  render();
})();
