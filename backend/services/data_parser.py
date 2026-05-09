import pandas as pd
from typing import Dict, Any, Tuple
import os

def parse_dataset(file_path: str) -> Tuple[int, int, Dict[str, str]]:
    """
    Parses a CSV or Excel dataset using pandas.
    Returns: (row_count, column_count, schema_info)
    """
    _, ext = os.path.splitext(file_path)
    ext = ext.lower()

    if ext == '.csv':
        df = pd.read_csv(file_path)
    elif ext in ['.xls', '.xlsx']:
        df = pd.read_excel(file_path)
    else:
        raise ValueError(f"Unsupported file extension: {ext}")

    row_count = len(df)
    column_count = len(df.columns)
    
    # Extract schema: column name -> data type string
    schema_info = {col: str(dtype) for col, dtype in df.dtypes.items()}

    return row_count, column_count, schema_info
