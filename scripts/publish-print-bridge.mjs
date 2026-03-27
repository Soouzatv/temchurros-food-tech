import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const bridgeDir = path.join(rootDir, "bridge", "windows-print-bridge");
const bridgePackagePath = path.join(bridgeDir, "package.json");
const bridgeEnvExamplePath = path.join(bridgeDir, ".env.example");
const bridgeReadmePath = path.join(bridgeDir, "README.md");
const publicDownloadsDir = path.join(rootDir, "public", "downloads");
const manifestPath = path.join(publicDownloadsDir, "temchurros-print-bridge.json");

function toPosixPath(value) {
  return value.replace(/\\/g, "/");
}

async function computeFileHash(filePath) {
  const buffer = await fs.readFile(filePath);
  return createHash("sha256").update(buffer).digest("hex");
}

async function main() {
  const bridgePackage = JSON.parse(await fs.readFile(bridgePackagePath, "utf8"));
  const version = bridgePackage.version;
  const artifactName = `TemChurros-Print-Bridge-${version}.exe`;
  const sourceArtifactPath = path.join(bridgeDir, "release", artifactName);

  try {
    await fs.access(sourceArtifactPath);
  } catch {
    throw new Error(
      `Artefato nao encontrado em ${sourceArtifactPath}. Rode o empacotamento do bridge antes de publicar.`,
    );
  }

  await fs.mkdir(publicDownloadsDir, { recursive: true });

  const targetArtifactPath = path.join(publicDownloadsDir, artifactName);
  const targetEnvPath = path.join(publicDownloadsDir, "TemChurros-Print-Bridge.env.example");
  const targetReadmePath = path.join(publicDownloadsDir, "TemChurros-Print-Bridge-README.md");

  await fs.copyFile(sourceArtifactPath, targetArtifactPath);
  await fs.copyFile(bridgeEnvExamplePath, targetEnvPath);
  await fs.copyFile(bridgeReadmePath, targetReadmePath);

  const stats = await fs.stat(targetArtifactPath);
  const sha256 = await computeFileHash(targetArtifactPath);

  const manifest = {
    version,
    platform: "windows-x64",
    publishedAt: new Date().toISOString(),
    artifact: {
      fileName: artifactName,
      href: `/downloads/${artifactName}`,
      sizeBytes: stats.size,
      sha256,
      contentType: "application/vnd.microsoft.portable-executable",
    },
    envExample: {
      fileName: "TemChurros-Print-Bridge.env.example",
      href: "/downloads/TemChurros-Print-Bridge.env.example",
    },
    readme: {
      fileName: "TemChurros-Print-Bridge-README.md",
      href: "/downloads/TemChurros-Print-Bridge-README.md",
    },
  };

  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  console.log(
    `Bridge publicado com sucesso: ${toPosixPath(path.relative(rootDir, targetArtifactPath))}`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
