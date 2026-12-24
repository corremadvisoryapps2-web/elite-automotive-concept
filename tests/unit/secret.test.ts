import { expect, test } from "vitest";
import { cleanKey } from "../../src/lib/secret";

test("a pasted key works even with line breaks or spaces in it", () => {
  expect(cleanKey("KEY", " sb_secret_abc\r\ndef_1-2 \n")).toBe("sb_secret_abcdef_1-2");
});

test("a missing or damaged key is refused without repeating it", () => {
  expect(() => cleanKey("KEY", " \n")).toThrow('Missing setting "KEY"');
  let message = "";
  try { cleanKey("KEY", "sb_secret_abc…def"); } catch (e) { message = String(e); }
  expect(message).toContain('Setting "KEY"');
  expect(message).not.toContain("abc");
});
