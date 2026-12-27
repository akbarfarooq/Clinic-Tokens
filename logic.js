// Clinic token rules only. Must not touch the DOM or localStorage.

function createClinic(options) {
  const opts = options || {};
  const limit = opts.limit === undefined ? 20 : opts.limit;
  const saved = Array.isArray(opts.tokens) ? opts.tokens : [];

  const tokens = saved.map(function (item) {
    return {
      token: item.token,
      name: item.name,
      phone: item.phone,
      status: item.status
    };
  });

  let maxToken = 0;
  for (let i = 0; i < tokens.length; i++) {
    const num = Number(tokens[i].token);
    if (Number.isFinite(num) && num > maxToken) {
      maxToken = num;
    }
  }
  let nextToken = maxToken + 1;

  function book(input) {
    const raw = input || {};
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    const phone = typeof raw.phone === "string" ? raw.phone.trim() : "";

    if (!name && !phone) {
      return { ok: false, error: "Name and phone number are required." };
    }
    if (!name) {
      return { ok: false, error: "Patient name is required." };
    }
    if (!phone) {
      return { ok: false, error: "Phone number is required." };
    }

    const alreadyWaiting = tokens.some(function (item) {
      return item.phone === phone && item.status === "waiting";
    });
    if (alreadyWaiting) {
      return { ok: false, error: "This phone number already has a waiting token." };
    }

    const activeCount = tokens.filter(function (item) {
      return item.status === "waiting" || item.status === "called";
    }).length;
    if (activeCount >= limit) {
      return { ok: false, error: "Daily limit of " + limit + " patients has been reached." };
    }

    const assignedToken = nextToken;
    nextToken += 1;

    tokens.push({
      token: assignedToken,
      name: name,
      phone: phone,
      status: "waiting"
    });

    return { ok: true, token: assignedToken };
  }

  function cancel(tokenNumber) {
    const num = typeof tokenNumber === "number" ? tokenNumber : Number(tokenNumber);
    if (!Number.isFinite(num)) {
      return { ok: false, error: "Please provide a valid token number." };
    }

    const found = tokens.find(function (item) {
      return item.token === num;
    });
    if (!found) {
      return { ok: false, error: "Token " + num + " was not found." };
    }
    if (found.status === "called") {
      return { ok: false, error: "Token " + num + " has already been called and cannot be cancelled." };
    }
    if (found.status === "cancelled") {
      return { ok: false, error: "Token " + num + " is already cancelled." };
    }
    if (found.status !== "waiting") {
      return { ok: false, error: "Only a waiting token can be cancelled." };
    }

    found.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    let lowest = null;
    for (let i = 0; i < tokens.length; i++) {
      const item = tokens[i];
      if (item.status === "waiting" && (lowest === null || item.token < lowest.token)) {
        lowest = item;
      }
    }

    if (lowest === null) {
      return { ok: false, error: "No patients are waiting." };
    }

    lowest.status = "called";
    return { ok: true, token: lowest.token };
  }

  function getTokens() {
    return tokens.map(function (item) {
      return {
        token: item.token,
        name: item.name,
        phone: item.phone,
        status: item.status
      };
    });
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    getTokens: getTokens
  };
}
