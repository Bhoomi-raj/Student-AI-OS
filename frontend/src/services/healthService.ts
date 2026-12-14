import apiClient from "../api/client";

export const healthService = {

    async checkServer() {

        const response = await apiClient.get(
            "/api/v1/health/server"
        );

        return response.data;
    },

    async checkDatabase() {

        const response = await apiClient.get(
            "/api/v1/health/database"
        );

        return response.data;
    },

    async checkConnection() {

        const [server, database] =
            await Promise.allSettled([
                this.checkServer(),
                this.checkDatabase()
            ]);

        return {
            serverConnected:
                server.status === "fulfilled",

            databaseConnected:
                database.status === "fulfilled",

            server,
            database
        };
    }
};