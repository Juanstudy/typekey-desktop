#!/usr/bin/env bun
/**
 * Generate latest.json for Tauri auto-updater.
 * Fetches the latest GitHub release and constructs the JSON manifest.
 *
 * Required env: GITHUB_TOKEN
 * Usage: bun run scripts/generate-latest-json.ts
 */

interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  name: string;
  body: string;
  assets: ReleaseAsset[];
}

interface PlatformUpdate {
  version: string;
  date: string;
  title: string;
  notes: string;
  pub_date: string;
  platforms: Record<string, { signature: string; url: string }>;
}

const PLATFORM_MAP: Record<string, string> = {
  "linux-x86_64": ".AppImage.tar.gz",
  "linux-x86_64-deb": ".deb",
  "darwin-x86_64": "-x86_64-apple-darwin.tar.gz",
  "darwin-aarch64": "-aarch64-apple-darwin.tar.gz",
  "windows-x86_64": "-x86_64-pc-windows-msvc.zip",
};

async function fetchLatestRelease(): Promise<GitHubRelease> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN environment variable is required");
  }

  const response = await fetch(
    "https://api.github.com/repos/juan-arch/typekey-desktop/releases/latest",
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as GitHubRelease;
}

function findAssetUrl(assets: ReleaseAsset[], suffix: string): string | null {
  const asset = assets.find((a) => a.name.endsWith(suffix));
  return asset?.browser_download_url ?? null;
}

function findSignatureUrl(assets: ReleaseAsset[], suffix: string): string {
  const sigAsset = assets.find((a) => a.name.endsWith(`${suffix}.sig`));
  return sigAsset?.browser_download_url ?? "";
}

async function main(): Promise<void> {
  console.log("Fetching latest release...");
  const release = await fetchLatestRelease();

  const version = release.tag_name.replace(/^v/, "");
  const date = new Date().toISOString().split("T")[0] ?? "";
  const pubDate = new Date().toUTCString();

  const platforms: Record<string, { signature: string; url: string }> = {};

  for (const [platform, suffix] of Object.entries(PLATFORM_MAP)) {
    const url = findAssetUrl(release.assets, suffix);
    if (url) {
      const sigUrl = findSignatureUrl(release.assets, suffix);
      let signature = "";
      if (sigUrl) {
        try {
          const sigResponse = await fetch(sigUrl);
          if (sigResponse.ok) {
            signature = await sigResponse.text();
          }
        } catch {
          console.warn(`Could not fetch signature for ${platform}`);
        }
      }
      platforms[platform] = { signature, url };
    }
  }

  const latestJson: PlatformUpdate = {
    version,
    date,
    title: release.name || `TypeKey Desktop v${version}`,
    notes: release.body || "",
    pub_date: pubDate,
    platforms,
  };

  await Bun.write("latest.json", JSON.stringify(latestJson, null, 2));
  console.log(`Generated latest.json for v${version}`);
  console.log(`Platforms: ${Object.keys(platforms).join(", ")}`);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
