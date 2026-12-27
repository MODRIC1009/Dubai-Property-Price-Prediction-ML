import assert from "node:assert/strict";
import test from "node:test";
import { findGuideAnswers } from "../lib/guide";

test("unsupported requests abstain rather than invent an answer", () => {
  for (const query of ["", "   ", "Tell me tomorrow's lottery numbers", "x".repeat(501)]) assert.deepEqual(findGuideAnswers(query), []);
});
test("missing emirate coverage and model limits remain explicit", () => {
  assert.match(findGuideAnswers("Sharjah data")[0].text, /still missing/);
  assert.match(findGuideAnswers("property valuation")[0].text, /unavailable/);
});
test("community names retrieve catalogue entries without reflecting input as markup", () => {
  const answers = findGuideAnswers("Tell me about Dubai Marina <script>alert(1)</script>");
  assert.equal(answers[0].href, "/communities/dubai-marina");
  assert.ok(answers.every(answer => !answer.text.includes("<script>")));
  assert.ok(answers.length <= 4);
});
