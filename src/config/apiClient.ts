export async function apiRequest<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
      ...options,
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        result?.message ||
        ("Something went wrong. Please try again." as string);

      throw new Error(message);
    }

    return result.data;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : ("Network error occurred" as string);

    throw new Error(message);
  }
}
