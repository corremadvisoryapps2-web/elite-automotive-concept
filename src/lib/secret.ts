/**
 * Tidies a key pasted into the hosting settings. Copying can add spaces or line breaks, and an unusable
 * key would otherwise be repeated in full inside the error log. Errors here never include the value.
 */
export function cleanKey(name: string, value: string | undefined): string {
  const key = (value ?? "").replace(/\s+/g, "");
  if (!key) throw new Error(`Missing setting "${name}". See docs/SETUP.md.`);
  if (!/^[A-Za-z0-9._-]+$/.test(key)) throw new Error(`Setting "${name}" contains characters that do not belong in a key. Copy it again. See docs/SETUP.md.`);
  return key;
}
