import os
import openai

# Initialize the OpenAI client
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    api_key = "dummy_key_for_local"

client = openai.AsyncOpenAI(
    api_key=api_key,
)

async def generate_completion(prompt: str, system: str = "", model: str = "gpt-4o-mini", max_tokens: int = 4096) -> str:
    """
    Generates a text completion using OpenAI's models.
    """
    if api_key == "dummy_key_for_local":
        return "Warning: OPENAI_API_KEY is not set. Please configure your API key in the backend environment."

    try:
        messages = []
        if system:
            messages.append({"role": "system", "content": system})
            
        messages.append({"role": "user", "content": prompt})

        response = await client.chat.completions.create(
            model=model,
            max_tokens=max_tokens,
            messages=messages
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error calling OpenAI API: {e}")
        return f"Error: Failed to generate AI response. Details: {str(e)}"
