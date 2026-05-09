import json
from core.ai_provider import generate_completion

async def chat_with_dataset(query: str, schema_info: dict, chat_history: list = []) -> str:
    """
    Answers a user's question about their dataset based on the schema and history.
    """
    
    system_prompt = (
        "You are an AI Data Assistant integrated into an Enterprise Analytics Platform. "
        "You help users understand their datasets. You have access to the dataset schema, "
        "but not the full raw data rows (unless explicitly provided). Answer questions accurately "
        "based on the schema. If a user asks for an operation that requires code (like 'plot this' "
        "or 'predict that'), explain what steps they or the platform would need to take."
    )

    history_text = ""
    for msg in chat_history:
        history_text += f"{msg['role'].capitalize()}: {msg['content']}\n"

    user_prompt = f"""
    **Dataset Schema:**
    {json.dumps(schema_info, indent=2)}
    
    **Chat History:**
    {history_text}
    
    **User Query:** {query}
    """

    response = await generate_completion(prompt=user_prompt, system=system_prompt)
    return response
