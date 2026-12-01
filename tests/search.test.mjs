import test from "node:test";
import assert from "node:assert/strict";
import {
  filterEntries,
  searchDocuments,
  highlightParts,
} from "../src/services/search.js";
import { validateBackup } from "../src/services/backup.js";
test("Japanese search handles PDF spacing and compatibility characters", () => {
  const results = searchDocuments(
    [
      {
        id: "pdf",
        name: "notes.pdf",
        sections: [
          { label: "Page 2", page: 2, text: "地域の安全に貢 献する。" },
        ],
      },
    ],
    "貢献",
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].section.page, 2);
  assert.deepEqual(
    highlightParts("ＡＢＣ 貢 献", "貢献").filter((x) => x.match),
    [{ text: "貢 献", match: true }],
  );
});
test("Sinhala entry search and saved filter survive extracted seed shape", () => {
  const entries = [
    {
      jp: "貢献",
      reading: "こうけん",
      meaning: "දායක වීම",
      type: "word",
      saved: true,
      created: 1,
    },
  ];
  assert.equal(
    filterEntries(entries, { view: "saved", query: "දායක" }).length,
    1,
  );
  assert.equal(filterEntries(entries, { view: "grammar" }).length, 0);
});
test("Document notes are searchable when document content has no matching word", () => {
  assert.equal(
    searchDocuments(
      [
        {
          name: "scan.pdf",
          sections: [],
          manualText: "著しい",
          meaning: "කැපී පෙනෙන",
        },
      ],
      "著しい",
    ).length,
    1,
  );
});
test("Previous backup version is accepted and malformed document sections are rejected", () => {
  const old = { app: "kotoba", version: 1, entries: [], docs: [] };
  assert.equal(validateBackup(old), old);
  assert.throws(() =>
    validateBackup({
      ...old,
      docs: [
        {
          id: "d",
          name: "d.pdf",
          data: "data:application/pdf;base64,AA==",
          sections: "invalid",
        },
      ],
    }),
  );
});

test("Popup quotes include matching sentences without unrelated page text", async () => {
  const { extractQuotes } = await import("../src/services/search.js");
  assert.deepEqual(
    extractQuotes("これは別の話。地域の安全に貢献する。次の話。", "貢献"),
    ["地域の安全に貢献する。"],
  );
  assert.deepEqual(extractQuotes("前の文。地域の安全に貢 献する。", "貢献"), [
    "地域の安全に貢 献する。",
  ]);
  assert.deepEqual(extractQuotes("No match here.", "貢献"), []);
});

test("Actionable errors explain storage and password failures", async () => {
  const { friendlyError } = await import("../src/services/errors.js");
  assert.match(friendlyError({ name: "QuotaExceededError" }), /Backup/);
  assert.match(
    friendlyError({ name: "PasswordException", message: "Password needed" }),
    /Password/,
  );
  assert.match(
    friendlyError({ message: "Failed to fetch dynamically imported module" }),
    /Connection/,
  );
});

test('popup quotes and excerpts agree with normalized search for combining kana and astral kanji', async () => {
  const { extractQuotes, excerpt, matches } = await import('../src/services/search.js');
  const text = '別の文。ｶﾞｸｾｲと𠮷田が話す。最後の文。';
  assert.equal(matches(text, 'ガクセイ'), true);
  assert.deepEqual(extractQuotes(text, 'ガクセイ'), ['ｶﾞｸｾｲと𠮷田が話す。']);
  assert.deepEqual(highlightParts(text, 'ガクセイ').filter(x => x.match), [{ text: 'ｶﾞｸｾｲ', match: true }]);
  assert.deepEqual(highlightParts(text, '𠮷田').filter(x => x.match), [{ text: '𠮷田', match: true }]);
  assert.equal(highlightParts(text, '𠮷田').map(x => x.text).join(''), text);
  assert.match(excerpt('あ'.repeat(400) + 'ｶﾞｸｾｲ。', 'ガクセイ'), /ｶﾞｸｾｲ/);
});
test('Sinhala search ignores invisible PDF shaping separators but preserves source text', async () => {
  const { matches, extractQuotes } = await import('../src/services/search.js');
  const text = 'වෙනත් වාක්‍යයක්. මත\u200bක තබාගන්න.';
  assert.equal(matches(text, 'මතක'), true);
  assert.deepEqual(extractQuotes(text, 'මතක'), ['මත\u200bක තබාගන්න.']);
});
