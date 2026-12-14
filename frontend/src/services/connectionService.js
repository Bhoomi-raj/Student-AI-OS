import apiClient, { getApiError } from "./apiClient";

export async function testBackendConnection() {
  try {
    const response = await apiClient.get("/openapi.json");

    return {
      connected: true,
      application: response.data.info?.title,
      version: response.data.info?.version,
      endpoints: Object.keys(response.data.paths || {}).length,
    };
  } catch (error) {
    return {
      connected: false,
      error: getApiError(error),
    };
  }
}