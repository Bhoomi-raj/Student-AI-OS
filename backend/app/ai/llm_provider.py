
import os
import time

from urllib.parse import urlparse

import httpx

from dotenv import load_dotenv

from app.ai.base_provider import (
    BaseLLMProvider,
    LLMResponse,
    LLMProviderError,
    LLMConfigurationError,
    LLMAuthenticationError,
    LLMRateLimitError,
    LLMTimeoutError,
    LLMResponseError
)


load_dotenv()


# ==========================================
# PROVIDER IMPLEMENTATION
# ==========================================

class OpenAICompatibleProvider(BaseLLMProvider):

    def __init__(
        self,
        api_key: str,
        base_url: str,
        model: str,
        timeout: float = 60,
        max_tokens: int = 2048,
        temperature: float = 0.3
    ):

        if not api_key:
            raise LLMConfigurationError(
                "LLM API key is missing"
            )

        if not base_url:
            raise LLMConfigurationError(
                "LLM base URL is missing"
            )

        if not model:
            raise LLMConfigurationError(
                "LLM model is missing"
            )

        parsed_url = urlparse(base_url)

        if (
            parsed_url.scheme != "https"
            or not parsed_url.hostname
            or parsed_url.username
            or parsed_url.password
            or parsed_url.query
            or parsed_url.fragment
        ):
            raise LLMConfigurationError(
                "LLM requires a valid HTTPS base URL"
            )

        if timeout <= 0:
            raise LLMConfigurationError(
                "Timeout must be positive"
            )

        if max_tokens <= 0:
            raise LLMConfigurationError(
                "Max tokens must be positive"
            )

        if not 0 <= temperature <= 2:
            raise LLMConfigurationError(
                "Temperature must be between 0 and 2"
            )

        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.model = model
        self.timeout = timeout
        self.max_tokens = max_tokens
        self.temperature = temperature


    # ======================================
    # GENERATE RESPONSE
    # ======================================

    def generate(
        self,
        messages: list[dict[str, str]],
        temperature: float | None = None,
        max_tokens: int | None = None
    ) -> LLMResponse:

        if not messages:
            raise LLMResponseError(
                "Messages cannot be empty"
            )

        selected_temperature = (
            self.temperature
            if temperature is None
            else temperature
        )

        selected_max_tokens = (
            self.max_tokens
            if max_tokens is None
            else max_tokens
        )

        if not 0 <= selected_temperature <= 2:
            raise LLMConfigurationError(
                "Invalid temperature"
            )

        if not 1 <= selected_max_tokens <= self.max_tokens:
            raise LLMConfigurationError(
                "Invalid max tokens"
            )

        endpoint = (
            f"{self.base_url}/chat/completions"
        )

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": selected_temperature,
            "max_tokens": selected_max_tokens,
            "stream": False
        }

        start_time = time.perf_counter()

        try:

            with httpx.Client(
                timeout=self.timeout,
                follow_redirects=False
            ) as client:

                response = client.post(
                    endpoint,
                    headers=headers,
                    json=payload
                )

        except httpx.TimeoutException as error:

            raise LLMTimeoutError(
                "AI provider request timed out"
            ) from error

        except httpx.RequestError as error:

            raise LLMProviderError(
                "Unable to connect to AI provider"
            ) from error

        response_time_ms = int(
            (time.perf_counter() - start_time)
            * 1000
        )

        if response.status_code in (401, 403):

            raise LLMAuthenticationError(
                "AI provider authentication failed"
            )

        if response.status_code == 429:

            raise LLMRateLimitError(
                "AI provider rate limit exceeded"
            )

        if not response.is_success:

            raise LLMProviderError(
                f"AI provider returned HTTP "
                f"{response.status_code}"
            )

        return self.parse_response(
            response,
            response_time_ms
        )


    # ======================================
    # PARSE RESPONSE
    # ======================================

    def parse_response(
        self,
        response,
        response_time_ms
    ):

        try:

            data = response.json()

            choice = data["choices"][0]

            content = choice["message"]["content"]

            if not isinstance(content, str):
                raise ValueError("Invalid content")

            content = content.strip()

            if not content:
                raise ValueError("Empty content")

            usage = data.get("usage") or {}

            def valid_token_count(key):

                value = usage.get(key)

                if (
                    type(value) is int
                    and value >= 0
                ):
                    return value

                return None

            model_name = data.get("model") or self.model

            if not isinstance(model_name, str):
                model_name = self.model

            return LLMResponse(

                content=content,

                model_name=model_name[:255],

                prompt_tokens=valid_token_count(
                    "prompt_tokens"
                ),

                completion_tokens=valid_token_count(
                    "completion_tokens"
                ),

                total_tokens=valid_token_count(
                    "total_tokens"
                ),

                response_time_ms=response_time_ms,

                finish_reason=choice.get(
                    "finish_reason"
                )
            )

        except (
            KeyError,
            IndexError,
            ValueError,
            TypeError,
            AttributeError
        ) as error:

            raise LLMResponseError(
                "Invalid response from AI provider"
            ) from error


# ==========================================
# PROVIDER FACTORY
# ==========================================

def get_llm_provider() -> BaseLLMProvider:

    enabled = os.getenv(
        "LLM_ENABLED",
        "false"
    ).lower() == "true"

    if not enabled:

        raise LLMConfigurationError(
            "LLM integration is disabled"
        )

    provider = os.getenv(
        "LLM_PROVIDER",
        "openai_compatible"
    ).lower()

    if provider != "openai_compatible":

        raise LLMConfigurationError(
            "Unsupported LLM provider"
        )

    try:

        return OpenAICompatibleProvider(

            api_key=os.getenv(
                "LLM_API_KEY",
                ""
            ),

            base_url=os.getenv(
                "LLM_BASE_URL",
                ""
            ),

            model=os.getenv(
                "LLM_MODEL",
                ""
            ),

            timeout=float(
                os.getenv(
                    "LLM_TIMEOUT_SECONDS",
                    "60"
                )
            ),

            max_tokens=int(
                os.getenv(
                    "LLM_MAX_TOKENS",
                    "2048"
                )
            ),

            temperature=float(
                os.getenv(
                    "LLM_TEMPERATURE",
                    "0.3"
                )
            )
        )

    except ValueError as error:

        raise LLMConfigurationError(
            "Invalid LLM configuration"
        ) from error
