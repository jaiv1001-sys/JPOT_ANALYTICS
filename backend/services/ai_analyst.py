import pandas as pd
import json
import os
from core.ai_provider import generate_completion

async def generate_dataset_insights(file_path: str, schema_info: dict) -> str:
    """
    Reads the dataset, generates statistical summaries, and uses the AI
    to generate an automated EDA and executive summary.
    """
    if not os.path.exists(file_path):
        return "Error: Dataset file not found."

    _, ext = os.path.splitext(file_path)
    ext = ext.lower()

    try:
        if ext == '.csv':
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)
            
        # Get descriptive statistics
        numeric_desc = df.describe().to_json()
        
        # Take a small sample to show the AI what the data looks like
        sample_data = df.head(5).to_json(orient="records")

        system_prompt = (
            "You are an expert Data Scientist and AI Data Analyst. "
            "Your job is to analyze dataset schemas, descriptive statistics, and sample data to provide "
            "a highly professional, structured executive summary. Include potential data quality issues, "
            "key trends, and recommended next steps for analysis."
        )

        user_prompt = f"""
        Please perform an automated Exploratory Data Analysis (EDA) based on the following metadata:
        
        **Schema (Columns & Types):**
        {json.dumps(schema_info, indent=2)}
        
        **Descriptive Statistics (Numeric Columns):**
        {numeric_desc}
        
        **Sample Data (First 5 rows):**
        {sample_data}
        
        Output your analysis in beautiful, readable Markdown. Include:
        1. **Executive Summary** (What is this data?)
        2. **Key Insights & Observations**
        3. **Potential Anomalies / Data Quality Issues**
        4. **Recommended Next Steps / Deep Dive Areas**
        """

        analysis_md = await generate_completion(prompt=user_prompt, system=system_prompt)
        return analysis_md

    except Exception as e:
        return f"Error during automated analysis: {str(e)}"
