
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy.engine import URL


class Settings(BaseSettings):

    # ==========================================
    # APPLICATION CONFIGURATION
    # ==========================================

    APP_NAME: str = "Student AI OS"
    APP_VERSION: str = "1.0.0"
    APP_ENV: str = "development"
    DEBUG: bool = False

    # ==========================================
    # JWT CONFIGURATION
    # ==========================================

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ==========================================
    # DATABASE CONFIGURATION
    # ==========================================

    DB_HOST: str
    DB_PORT: int = 3306
    DB_USER: str
    DB_PASSWORD: str
    DB_NAME: str

    # ==========================================
    # MIGRATION CONFIGURATION
    # ==========================================

    MIGRATION_DB_USER: str | None = None
    MIGRATION_DB_PASSWORD: str | None = None

    # ==========================================
    # LLM CONFIGURATION
    # ==========================================

    LLM_PROVIDER: str = "openai_compatible"
    LLM_BASE_URL: str = ""
    LLM_API_KEY: str = ""
    LLM_MODEL: str = ""
    LLM_TIMEOUT_SECONDS: float = 60.0
    LLM_MAX_TOKENS: int = 2048
    LLM_TEMPERATURE: float = 0.3
    LLM_ENABLED: bool = False

    # ==========================================
    # SECURITY CONFIGURATION
    # ==========================================

    CORS_ORIGINS: str = (
        "http://localhost:5173,"
        "http://127.0.0.1:5173"
    )

    RATE_LIMIT_ENABLED: bool = True

    # ==========================================
    # PYDANTIC CONFIGURATION
    # ==========================================

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8"
    )

    # ==========================================
    # APPLICATION DATABASE URL
    # ==========================================

    @property
    def DATABASE_URL(self) -> URL:

        return URL.create(
            drivername="mysql+pymysql",
            username=self.DB_USER,
            password=self.DB_PASSWORD,
            host=self.DB_HOST,
            port=self.DB_PORT,
            database=self.DB_NAME,
            query={"charset": "utf8mb4"}
        )

    # ==========================================
    # MIGRATION DATABASE URL
    # ==========================================

    @property
    def MIGRATION_DATABASE_URL(self) -> URL:

        if not self.MIGRATION_DB_USER or not self.MIGRATION_DB_PASSWORD:

            raise ValueError(
                "Migration database credentials are missing"
            )

        return URL.create(
            drivername="mysql+pymysql",
            username=self.MIGRATION_DB_USER,
            password=self.MIGRATION_DB_PASSWORD,
            host=self.DB_HOST,
            port=self.DB_PORT,
            database=self.DB_NAME,
            query={"charset": "utf8mb4"}
        )


settings = Settings()
