// Browser-side crypto for the Assessment tab. Passphrases never leave the browser.
// - authToken(pass): proves who you are; the server keeps only its hash.
// - keyFrom(pass, salt): AES key that unwraps record keys (DEKs).
// - Each person's record has a random DEK; it is wrapped for the admin and for the person.
const te = new TextEncoder();
const td = new TextDecoder();
export const ITER = 250000;
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function pbkdf2Bits(pass, salt) {
  const base = await crypto.subtle.importKey("raw", te.encode(pass), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, 256);
}
export async function authToken(pass) {
  return hex(await pbkdf2Bits(pass.trim(), te.encode("le-competency/auth/v1")));
}
export function newSalt() { return b64(crypto.getRandomValues(new Uint8Array(16))); }
export async function keyFrom(pass, saltB64) {
  const bits = await pbkdf2Bits(pass.trim(), unb64(saltB64));
  return crypto.subtle.importKey("raw", bits, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function seal(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes);
  return `${b64(iv)}.${b64(ct)}`;
}
async function open(key, s) {
  const [iv, ct] = s.split(".");
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, key, unb64(ct)));
}
export async function newDek() {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  return { raw, key: await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]) };
}
export const wrapDek = (wrapKey, raw) => seal(wrapKey, raw);
export async function unwrapDek(wrapKey, wrapped) {
  const raw = await open(wrapKey, wrapped);
  return { raw, key: await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]) };
}
export const sealJSON = (key, obj) => seal(key, te.encode(JSON.stringify(obj)));
export async function openJSON(key, s) { return JSON.parse(td.decode(await open(key, s))); }

const WORDS = "amber anchor arrow aspen badge banyan basil beacon birch bloom breeze brook cedar chalk cinder clover cobalt comet coral crane delta dune ember falcon fern fjord flint frost garnet ginger glade granite harbor hazel heron indigo iris jasmine juniper kestrel lagoon lantern laurel lilac linen lotus maple marble meadow mesa mint monsoon moss nectar nova oasis olive onyx orbit orchid otter pebble pepper pine plume prism quartz quill raven reef ridge river saffron sage sapphire shore sierra slate sparrow spruce summit tamarind teak thistle thunder tide timber topaz tulip tundra valley velvet willow zephyr".split(" ");
export function newPassphrase() {
  const r = crypto.getRandomValues(new Uint32Array(5));
  return `${WORDS[r[0] % WORDS.length]}-${WORDS[r[1] % WORDS.length]}-${WORDS[r[2] % WORDS.length]}-${WORDS[r[3] % WORDS.length]}-${10 + (r[4] % 90)}`;
}
