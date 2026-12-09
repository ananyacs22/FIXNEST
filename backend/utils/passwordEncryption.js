
const crypto = require("crypto");

function getEncryptionKey() {
  const keyHex = process.env.PASSWORD_ENCRYPTION_KEY;

  if (!keyHex || !/^[0-9a-fA-F]{64}$/.test(keyHex)) {
    throw new Error("Invalid PASSWORD_ENCRYPTION_KEY in .env");
  }

  return Buffer.from(keyHex, "hex");
}

function encryptPassword(password) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([
    cipher.update(password, "utf8"),
    cipher.final(),
  ]);

  const tag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    tag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

function decryptPassword(encryptedValue) {
  const key = getEncryptionKey();

  const [ivHex, tagHex, encryptedHex] = encryptedValue.split(":");

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

module.exports = { encryptPassword, decryptPassword };
