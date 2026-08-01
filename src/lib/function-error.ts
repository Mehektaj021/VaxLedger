export const getFunctionErrorMessage = async (
  error: unknown,
  fallback: string,
): Promise<string> => {
  if (error && typeof error === "object" && "context" in error) {
    const context = error.context;
    if (context instanceof Response) {
      try {
        const payload = await context.clone().json() as { error?: string; message?: string };
        if (payload.error || payload.message) return payload.error || payload.message || fallback;
      } catch {
        // Keep the fallback when the function response is not JSON.
      }
    }
  }

  return error instanceof Error ? error.message : fallback;
};
