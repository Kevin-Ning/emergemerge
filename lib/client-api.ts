export async function readApiResponse<T>(
  response: Response,
  fallbackMessage = "请求失败，请稍后重试",
): Promise<T> {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  const isJson = contentType.includes("application/json") || contentType.includes("+json");

  if (response.redirected || !isJson) {
    if (response.url.includes("/sign-in") || response.redirected) {
      throw new Error("登录状态可能已失效，请重新登录后再操作。");
    }
    if (!response.ok) {
      throw new Error(`服务器处理失败（HTTP ${response.status}），请稍后重试。`);
    }
    throw new Error("服务器返回了非预期内容，请刷新页面后重试。");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("服务器响应格式异常，请稍后重试。");
  }

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : fallbackMessage;
    throw new Error(message);
  }

  return payload as T;
}
