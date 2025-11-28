import os 
import re
import pandas as pd
import numpy as np
from datetime import datetime

# -----------------------------------------
# Expected Columns
# -----------------------------------------
EXPECTED_COLS = [
    "DOC","LINE","CAT","C.R","DATE","MOV#","MOV DES","CODE","ARTICLE",
    "M","C.S","QTY","U.P","T.P","AD DATE","R","U","AGE"
]

# -----------------------------------------
# Helper Functions
# -----------------------------------------

def norm_col(c):
    """Normalize column: remove extra spaces."""
    return re.sub(r"\s+", " ", str(c)).strip()

def canon(s):
    """Canonical key for column matching: lowercase, remove non-alphanumeric."""
    return re.sub(r"\W+", "", str(s)).casefold()

def coerce_num(s: pd.Series) -> pd.Series:
    """Convert Arabic decimals, commas, etc. into floats."""
    return pd.to_numeric(
        s.astype(str)
         .str.replace("\u066B", ".", regex=False)
         .str.replace(",", ".", regex=False),
        errors="coerce",
    )

# -----------------------------------------
# MAIN LOADER
# -----------------------------------------

def load_parquet_data(folder_path="parquet_files"):
    """
    Loads and processes all parquet files in the folder.
    Equivalent to your Streamlit loader but backend-friendly.
    """
    frames = []

    # ------------------------------------------------
    # Load ALL parquet files
    # ------------------------------------------------
    for fname in os.listdir(folder_path):
        if not fname.endswith(".parquet"):
            continue

        full_path = os.path.join(folder_path, fname)

        try:
            df = pd.read_parquet(full_path)
        except Exception as e:
            print(f"Failed to load {fname}: {e}")
            continue

        # ---------------------------------------------
        # Ensure unique columns + normalize names
        # ---------------------------------------------
        cols = list(df.columns)
        seen, unique_cols = {}, []

        for col in cols:
            if col in seen:
                seen[col] += 1
                unique_cols.append(f"{col}_{seen[col]}")
            else:
                seen[col] = 0
                unique_cols.append(col)

        df.columns = [norm_col(c) for c in unique_cols]

        # Fix MOV # → MOV#
        df.columns = [c.replace("MOV #", "MOV#") for c in df.columns]

        # ---------------------------------------------
        # Map columns to expected names
        # ---------------------------------------------
        name_map = {}
        for want in EXPECTED_COLS:
            wkey = canon(want)
            for have in df.columns:
                if canon(have) == wkey:
                    name_map[have] = want
                    break

        df = df.rename(columns=name_map)

        frames.append(df)

    # If no files found
    if not frames:
        print("No data files found.")
        return pd.DataFrame()

    # ---------------------------------------------
    # Combine all data
    # ---------------------------------------------
    data = pd.concat(frames, ignore_index=True, sort=False)
    data = data.loc[:, ~data.columns.duplicated(keep='first')]

    # ---------------------------------------------
    # Strip whitespace from strings
    # ---------------------------------------------
    for c in data.columns:
        if data[c].dtype == object:
            data[c] = data[c].astype(str).str.strip()

    # ---------------------------------------------
    # Date parsing
    # ---------------------------------------------
    for dt in ["DATE", "AD DATE"]:
        if dt in data.columns:
            data[dt] = pd.to_datetime(data[dt], errors="coerce", dayfirst=True)

    # ---------------------------------------------
    # Numeric conversions
    # ---------------------------------------------
    for nc in ["QTY","U.P","T.P","LINE","CAT","MOV#","M","C.S","R"]:
        if nc in data.columns:
            data[nc] = coerce_num(data[nc])

    # ---------------------------------------------
    # YEAR & MONTH
    # ---------------------------------------------
    if "DATE" in data.columns:
        data["YEAR"] = data["DATE"].dt.year
        data["MONTH"] = data["DATE"].dt.to_period("M").astype(str)

    # ---------------------------------------------
    # AGE → AGE_YEARS → AGE_GROUP
    # ---------------------------------------------
    data["AGE_YEARS"] = pd.NA
    if "AGE" in data.columns and "DATE" in data.columns:
        try:
            age_series = pd.to_datetime(data["AGE"], errors="coerce", dayfirst=True)
            age_days = (data["DATE"] - age_series).dt.days
            data.loc[age_days.notna() & (age_days >= 0), "AGE_YEARS"] = (
                age_days / 365.25
            ).round().astype("Int64")
        except:
            pass

    def age_group(s):
        bins = [-1,0,17,40,60,80,150]
        labels = ["Newborn","Child (1–17)","Adult (18–40)","Middle (41–60)","Senior (61–80)","Elderly (80+)"]
        s_float = pd.to_numeric(s, errors='coerce')
        return pd.cut(s_float, bins=bins, labels=labels)

    if "AGE_YEARS" in data.columns:
        data["AGE_GROUP"] = age_group(data["AGE_YEARS"])

    # ---------------------------------------------
    # SALES & QTY_ABS
    # ---------------------------------------------
    if "T.P" in data.columns:
        data["SALES"] = data["T.P"].abs()

    if "QTY" in data.columns:
        data["QTY_ABS"] = data["QTY"].abs()

    return data
