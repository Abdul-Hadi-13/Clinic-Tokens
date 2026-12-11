// The 8 given tests. Do not change them. Add your own at the bottom.
function p(n) { return { name: "Patient " + n, phone: "0300-" + n }; }
function clinic(n) { const c = createClinic({ limit: 3 }); for (let i = 1; i <= n; i++) accepted(c.book(p(i)), "Booking " + i); return c; }
function statusOf(c, token) { const t = c.getTokens().find(x => x.token === token); return t ? t.status : "missing"; }

test("T1 (R1) The first patient gets token 1", () => {
  const r = clinic(0).book(p(1)); accepted(r); equal(r.token, 1, "Token");
});
test("T2 (R1) The second patient gets token 2", () => {
  const r = clinic(1).book(p(2)); accepted(r); equal(r.token, 2, "Token");
});
test("T3 (R2) The same phone cannot have two waiting tokens", () => {
  const c = clinic(1); refused(c.book(p(1))); equal(c.getTokens().length, 1, "Number of tokens");
});
test("T4 (R3) With a limit of 3, the fourth booking is refused", () => {
  const c = clinic(3); refused(c.book(p(4))); equal(c.getTokens().length, 3, "Number of tokens");
});
test("T5 (R4) Token 2 can be cancelled", () => {
  const c = clinic(3); accepted(c.cancel(2)); equal(statusOf(c, 2), "cancelled", "Status");
});
test("T6 (R3, R4) After token 2 is cancelled, the next booking gets token 4, not 2", () => {
  const c = clinic(3); refused(c.book(p(4)), "Booking when full"); c.cancel(2); const r = c.book(p(4)); accepted(r); equal(r.token, 4, "Token");
});
test("T7 (R5) Call next picks the lowest waiting token", () => {
  const c = clinic(3); c.cancel(1); const r = c.callNext(); accepted(r); equal(r.token, 2, "Token"); equal(statusOf(c, 2), "called", "Status");
});
test("T8 (R6) Nobody waiting gives a clear message", () => {
  refused(clinic(0).callNext());
});

// MY TESTS (write these after the client change)
test("T9 (R8) A phone with 11 digits starting with 03 is accepted", () => {
  const c = createClinic({ checkFormat: true });
  const r = c.book({ name: "Ali", phone: "03001234567" });
  accepted(r);
  equal(r.token, 1, "Token");
});

test("T10 (R8) A phone with 10 or 12 digits is refused", () => {
  const c = createClinic({ checkFormat: true });
  refused(c.book({ name: "Ali", phone: "0300123456" }));   // 10 digits
  refused(c.book({ name: "Ali", phone: "030012345678" })); // 12 digits
  equal(c.getTokens().length, 0, "Number of tokens");
});

test("T11 (R8) A phone that does not start with 03 is refused", () => {
  const c = createClinic({ checkFormat: true });
  refused(c.book({ name: "Ali", phone: "04001234567" }));
  equal(c.getTokens().length, 0, "Number of tokens");
});

test("T12 (R9) Name must be letters and spaces only", () => {
  const c = createClinic({ checkFormat: true });
  const ok = c.book({ name: "Ali Khan", phone: "03001234567" });
  accepted(ok);
  const bad = c.book({ name: "Ali2", phone: "03001234568" });
  refused(bad);
  equal(c.getTokens().length, 1, "Number of tokens");
});

test("T13 (R10) Editing name is accepted and token/status stay the same", () => {
  const c = createClinic({ checkFormat: true });
  c.book({ name: "Ali", phone: "03001234567" });
  const r = c.editToken(1, { name: "Ali Khan", phone: "03001234567" });
  accepted(r);
  const t = c.getTokens()[0];
  equal(t.token, 1, "Token");
  equal(t.status, "waiting", "Status");
  equal(t.name, "Ali Khan", "Name");
});

test("T14 (R10, R2) Edit refuses duplicate waiting phone but allows keeping own phone", () => {
  const c = createClinic({ checkFormat: true });
  c.book({ name: "Ali", phone: "03001234567" });
  c.book({ name: "Sara", phone: "03001234568" });
  refused(c.editToken(2, { name: "Sara", phone: "03001234567" })); // other waiting phone
  accepted(c.editToken(2, { name: "Sara", phone: "03001234568" })); // keep own phone
  equal(c.getTokens()[1].phone, "03001234568", "Phone");
});

test("T15 (R11) Deleted token number is never reused", () => {
  const c = createClinic({ checkFormat: true });
  c.book({ name: "A", phone: "03000000001" });
  c.book({ name: "B", phone: "03000000002" });
  c.book({ name: "C", phone: "03000000003" });
  accepted(c.deleteToken(3));
  const r = c.book({ name: "D", phone: "03000000004" });
  accepted(r);
  equal(r.token, 4, "Token");
});

test("T16 (R11) clearAll empties list and restarts numbering at 1", () => {
  const c = createClinic({ checkFormat: true });
  c.book({ name: "A", phone: "03000000001" });
  c.book({ name: "B", phone: "03000000002" });
  accepted(c.clearAll());
  equal(c.getTokens().length, 0, "Number of tokens");
  const r = c.book({ name: "C", phone: "03000000003" });
  accepted(r);
  equal(r.token, 1, "Token");
});

test("T17 (R12) Booking saves bookedAt from now()", () => {
  const fixed = new Date("2026-12-11T10:30:00.000Z");
  const c = createClinic({ checkFormat: true, now: function () { return fixed; } });
  c.book({ name: "Ali", phone: "03001234567" });
  equal(c.getTokens()[0].bookedAt, "2026-12-11T10:30:00.000Z", "bookedAt");
});
