import apiClient, {
  getApiError,
} from "./apiClient";

export async function getMLInsights() {
  try {
    const response = await apiClient.get(
      "/api/v1/ml/insights"
    );

    return response.data;
  } catch (error) {
    throw new Error(getApiError(error));
  }
}