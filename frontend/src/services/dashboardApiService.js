import apiClient, { getApiError } from "./apiClient";

const DASHBOARD_URL = "/api/v1/dashboard";

export async function getStudentDashboard(upcomingDays = 30) {
    try {
        const response = await apiClient.get(
            DASHBOARD_URL,
            {
                params: {
                    upcoming_days: upcomingDays
                }
            }
        );

        return response.data;

    } catch (error) {
        throw new Error(getApiError(error));
    }
}