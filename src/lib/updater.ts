export interface UpdateResult {
  available: boolean;
  version?: string;
  body?: string;
  error: string | null;
}

/**
 * Check if the Tauri updater API is available.
 */
export async function isUpdaterAvailable(): Promise<boolean> {
  try {
    await import("@tauri-apps/plugin-updater");
    return true;
  } catch {
    return false;
  }
}

/**
 * Check for available updates using Tauri's auto-updater.
 * Returns update info or error message.
 */
export async function checkForUpdates(): Promise<UpdateResult> {
  try {
    const { check } = await import("@tauri-apps/plugin-updater");
    const update = await check();

    if (update) {
      return {
        available: true,
        version: update.version,
        body: update.body ?? undefined,
        error: null,
      };
    }

    return {
      available: false,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      available: false,
      error: message,
    };
  }
}

/**
 * Download and install an available update.
 * @param onProgress - Optional callback for download progress
 */
export async function downloadAndInstall(
  onProgress?: (progress: number) => void
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { check } = await import("@tauri-apps/plugin-updater");
    const update = await check();

    if (!update) {
      return { success: false, error: "No update available" };
    }

    await update.download((event) => {
      if (event.event === "progress" && onProgress) {
        const progress = (event.data.chunkLength / event.data.contentLength) * 100;
        onProgress(progress);
      }
    });

    await update.install();

    return { success: true, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}
