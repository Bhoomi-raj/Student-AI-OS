
from abc import ABC, abstractmethod
from dataclasses import dataclass


# ==========================================
# PROVIDER RESPONSE
# ==========================================

@dataclass
class LLMResponse:

    content: str

    model_name: str

    prompt_tokens: int | None = None

    completion_tokens: int | None = None

    total_tokens: int | None = None

    response_time_ms: int | None = None

    finish_reason: str | None = None


# ==========================================
# PROVIDER EXCEPTIONS
# ==========================================

class LLMProviderError(Exception):
    pass


class LLMConfigurationError(LLMProviderError):
    pass


class LLMAuthenticationError(LLMProviderError):
    pass


class LLMRateLimitError(LLMProviderError):
    pass


class LLMTimeoutError(LLMProviderError):
    pass


class LLMResponseError(LLMProviderError):
    pass


# ==========================================
# ABSTRACT PROVIDER
# ==========================================

class BaseLLMProvider(ABC):

    @abstractmethod
    def generate(
        self,
        messages: list[dict[str, str]],
        temperature: float | None = None,
        max_tokens: int | None = None
    ) -> LLMResponse:

        raise NotImplementedError
