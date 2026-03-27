import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

const SECRET_VERSION = "v1";

function readEncryptionSeed() {
  return (
    process.env.STORE_SECRETS_ENCRYPTION_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    ""
  );
}

function getEncryptionKey() {
  const seed = readEncryptionSeed();

  if (!seed) {
    throw new Error(
      "O cofre seguro da plataforma nao esta configurado para salvar credenciais por loja.",
    );
  }

  return createHash("sha256").update(seed).digest();
}

export function isStoreSecretsEncryptionConfigured() {
  return Boolean(readEncryptionSeed());
}

export function encryptStoreSecret(secret: string) {
  const value = secret.trim();

  if (!value) {
    throw new Error("Nao e possivel criptografar um segredo vazio.");
  }

  const key = getEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [
    SECRET_VERSION,
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptStoreSecret(payload: string) {
  const [version, ivEncoded, authTagEncoded, encryptedEncoded] = payload.split(".");

  if (
    version !== SECRET_VERSION ||
    !ivEncoded ||
    !authTagEncoded ||
    !encryptedEncoded
  ) {
    throw new Error("Credencial armazenada em formato invalido.");
  }

  const key = getEncryptionKey();
  const iv = Buffer.from(ivEncoded, "base64url");
  const authTag = Buffer.from(authTagEncoded, "base64url");
  const encrypted = Buffer.from(encryptedEncoded, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key, iv);

  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
