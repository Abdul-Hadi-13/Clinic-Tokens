// logic.js: the rules only (R1-R6, R8-R12). No page or localStorage here.

function createClinic(options) {
  // Read options. limit defaults to 20 (R3). tokens can be loaded saved data (R7).
  var opts = options || {};
  var limit = typeof opts.limit === "number" ? opts.limit : 20;
  // R8/R9: when true, book checks name and phone format. Default false (T1-T8).
  var checkFormat = opts.checkFormat === true;
  // R12: now() gives the current time. Tests can pass a fixed time.
  var nowFn = typeof opts.now === "function" ? opts.now : function () { return new Date(); };

  // Copy saved tokens if given, otherwise start empty. Keep bookedAt if present (R12).
  var tokens = Array.isArray(opts.tokens) ? opts.tokens.map(function (t) {
    var copy = { token: t.token, name: t.name, phone: t.phone, status: t.status };
    if (t.bookedAt !== undefined) {
      copy.bookedAt = t.bookedAt;
    }
    return copy;
  }) : [];

  // R11: lastToken is the highest token number ever given (counter). 
  // If not given, start from highest token in the list (supports Version 1 saved data).
  var lastToken = 0;
  if (typeof opts.lastToken === "number") {
    lastToken = opts.lastToken;
  } else {
    tokens.forEach(function (t) {
      if (typeof t.token === "number" && t.token > lastToken) {
        lastToken = t.token;
      }
    });
  }

  // Return a copy so the page cannot change our data by accident.
  function getTokens() {
    return tokens.map(function (t) {
      var copy = { token: t.token, name: t.name, phone: t.phone, status: t.status };
      if (t.bookedAt !== undefined) {
        copy.bookedAt = t.bookedAt;
      }
      return copy;
    });
  }

  // R1: book a token. Needs a name and a phone. Tokens start at 1 and go up by 1.
  // R2: refuse if this phone already has a waiting token.
  // R8/R9: when checkFormat is true, validate name and phone format.
  function book(info) {
    var data = info || {};
    var name = String(data.name || "").trim();
    var phone = String(data.phone || "").trim();

    // Check order (plan): name empty, phone empty, name format, phone format, duplicate, limit.
    if (!name) {
      return { ok: false, error: "Please enter a name." };
    }
    if (!phone) {
      return { ok: false, error: "Please enter a phone number." };
    }

    // R9: name must be letters and spaces only (when checkFormat is true).
    if (checkFormat && !/^[A-Za-z ]+$/.test(name)) {
      return { ok: false, error: "Name can only contain letters and spaces." };
    }
    // R8: phone must be exactly 11 digits and start with 03 (when checkFormat is true).
    if (checkFormat && !/^03\d{9}$/.test(phone)) {
      return { ok: false, error: "Phone number must be 11 digits and start with 03." };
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

    // Next token number is lastToken + 1 (R11 counter). R12 saves bookedAt.
    var next = lastToken + 1;
    lastToken = next;
    var entry = { token: next, name: name, phone: phone, status: "waiting", bookedAt: nowFn().toISOString() };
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

  // R10: edit name/phone of an existing token. Token number, status, bookedAt never change.
  function editToken(token, info) {
    var num = Number(token);
    var entry = tokens.find(function (t) {
      return t.token === num;
    });
    if (!entry) {
      return { ok: false, error: "This token does not exist." };
    }

    var data = info || {};
    var name = String(data.name || "").trim();
    var phone = String(data.phone || "").trim();

    // Same check order as book: name empty, phone empty, name format, phone format, duplicate, (no limit).
    if (!name) {
      return { ok: false, error: "Please enter a name." };
    }
    if (!phone) {
      return { ok: false, error: "Please enter a phone number." };
    }
    if (checkFormat && !/^[A-Za-z ]+$/.test(name)) {
      return { ok: false, error: "Name can only contain letters and spaces." };
    }
    if (checkFormat && !/^03\d{9}$/.test(phone)) {
      return { ok: false, error: "Phone number must be 11 digits and start with 03." };
    }

    // R2 applies only when the edited token is waiting. Ignore the token itself.
    if (entry.status === "waiting") {
      var duplicate = tokens.some(function (t) {
        return t.token !== num && t.phone === phone && t.status === "waiting";
      });
      if (duplicate) {
        return { ok: false, error: "This phone number already has a waiting token." };
      }
    }

    entry.name = name;
    entry.phone = phone;
    return { ok: true };
  }

  // R11: delete one token. lastToken does not go down (number never reused).
  function deleteToken(token) {
    var num = Number(token);
    var index = tokens.findIndex(function (t) {
      return t.token === num;
    });
    if (index === -1) {
      return { ok: false, error: "This token does not exist." };
    }
    tokens.splice(index, 1);
    return { ok: true };
  }

  // R11: delete all history. Resets counter so numbering restarts at 1.
  function clearAll() {
    if (tokens.length === 0) {
      return { ok: false, error: "There is nothing to delete." };
    }
    tokens = [];
    lastToken = 0;
    return { ok: true };
  }

  // R11/R7: expose counter so ui.js can save it.
  function getLastToken() {
    return lastToken;
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    editToken: editToken,
    deleteToken: deleteToken,
    clearAll: clearAll,
    getLastToken: getLastToken,
    getTokens: getTokens
  };
}
