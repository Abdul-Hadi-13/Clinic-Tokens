// logic.js: the rules only (R1-R6). No page or localStorage here.

function createClinic(options) {
  // Read options. limit defaults to 20 (R3). tokens can be loaded saved data (R7).
  var opts = options || {};
  var limit = typeof opts.limit === "number" ? opts.limit : 20;
  // Copy saved tokens if given, otherwise start empty.
  var tokens = Array.isArray(opts.tokens) ? opts.tokens.map(function (t) {
    return { token: t.token, name: t.name, phone: t.phone, status: t.status };
  }) : [];

  // Return a copy so the page cannot change our data by accident.
  function getTokens() {
    return tokens.map(function (t) {
      return { token: t.token, name: t.name, phone: t.phone, status: t.status };
    });
  }

  // R1: book a token. Needs a name and a phone. Tokens start at 1 and go up by 1.
  // R2: refuse if this phone already has a waiting token..
  function book(info) {
    var data = info || {};
    var name = String(data.name || "").trim();
    var phone = String(data.phone || "").trim();

    if (!name) {
      return { ok: false, error: "Please enter a name." };
    }
    if (!phone) {
      return { ok: false, error: "Please enter a phone number." };
    }

    // R2: same phone cannot have two waiting tokens.
    var alreadyWaiting = tokens.some(function (t) {
      return t.phone === phone && t.status === "waiting";
    });
    if (alreadyWaiting) {
      return { ok: false, error: "This phone number already has a waiting token." };
    }

    // R3: daily limit counts waiting + called only. Cancelled do not count.
    var inCount = tokens.filter(function (t) {
      return t.status === "waiting" || t.status === "called";
    }).length;
    if (inCount >= limit) {
      return { ok: false, error: "The daily limit is reached." };
    }

    // Next token number is highest ever given + 1 (or 1 if empty).
    var next = tokens.length === 0 ? 1 : tokens[tokens.length - 1].token + 1;
    var entry = { token: next, name: name, phone: phone, status: "waiting" };
    tokens.push(entry);

    return { ok: true, token: next };
  }

  // R4: cancel only a waiting token. Cancelled tokens stay in the list (number never reused).
  function cancel(token) {
    // Token may arrive as text from a button; convert to number..
    var num = Number(token);
    var entry = tokens.find(function (t) {
      return t.token === num;
    });

    // Refuse if missing or not waiting (includes called/cancelled)..
    if (!entry || entry.status !== "waiting") {
      return { ok: false, error: "Only a waiting token can be cancelled." };
    }

    entry.status = "cancelled";
    return { ok: true };
  }

  // R5: call the lowest waiting token. R6: refuse clearly if nobody is waiting.
  function callNext() {
    // List is in token order, so the first waiting token is the lowest.
    var nextWaiting = tokens.find(function (t) {
      return t.status === "waiting";
    });

    if (!nextWaiting) {
      return { ok: false, error: "Nobody is waiting." };
    }

    nextWaiting.status = "called";
    return { ok: true, token: nextWaiting.token };
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    getTokens: getTokens
  };
}
