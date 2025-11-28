# main.py
import os
from typing import List, Optional
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import pandas as pd
from data_loader import load_parquet_data
from fastapi.responses import StreamingResponse
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
import io
from datetime import datetime
import plotly.express as px
import plotly.graph_objects as go

from pdf_report import build_professional_pdf

app = FastAPI(title="Hospital Pharmacy API")

# CORS: allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # in prod: restrict to your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------- Load Data Once ----------
df = load_parquet_data("parquet_files")  # adjust path if needed


# ---------- Helper: apply same filters as Streamlit ----------
def apply_filters(
    base: pd.DataFrame,
    years: Optional[List[int]] = None,
    stores: Optional[List[int]] = None,
    depts: Optional[List[int]] = None,
    wards: Optional[List[int]] = None,
    movtypes: Optional[List[str]] = None,
    cats: Optional[List[int]] = None,
    age_groups: Optional[List[str]] = None,
    article_query: Optional[str] = None,
) -> pd.DataFrame:
    f = base

    # --------------------------
    # YEAR FILTER LOGIC
    # --------------------------
    DEFAULT_YEARS = [2019, 2022, 2023, 2024]

    if years is None:
        years_to_use = DEFAULT_YEARS  # initial load → show everything
    elif isinstance(years, list) and len(years) == 0:
        return f.iloc[0:0]  # empty → return nothing
    else:
        years_to_use = years

    # Apply year filter
    if years_to_use and "YEAR" in f:
        f = f[f["YEAR"].isin(years_to_use)]

    # --------------------------
    # OTHER FILTERS
    # --------------------------
    if stores and "M" in f:
        f = f[f["M"].isin(stores)]
    if depts and "C.S" in f:
        f = f[f["C.S"].isin(depts)]
    if wards and "R" in f:
        f = f[f["R"].isin(wards)]
    if movtypes and "MOV DES" in f:
        f = f[f["MOV DES"].isin(movtypes)]
    if cats and "CAT" in f:
        f = f[f["CAT"].isin(cats)]
    if age_groups and "AGE_GROUP" in f:
        f = f[f["AGE_GROUP"].isin(age_groups)]
    if article_query and "ARTICLE" in f:
        f = f[f["ARTICLE"].str.contains(article_query, case=False, na=False, regex=False)]

    return f


# ---------- Root ----------
@app.get("/")
def root():
    return {"message": "Hospital Pharmacy API is running"}


# ---------- Filters endpoint (sidebar options) ----------
@app.get("/filters")
def get_filters():
    out = {}

    if "YEAR" in df:
        out["years"] = sorted(int(x) for x in df["YEAR"].dropna().unique())
    if "M" in df:
        out["stores"] = sorted(pd.Series(df["M"]).dropna().astype(int).unique().tolist())
    if "C.S" in df:
        out["depts"] = sorted(pd.Series(df["C.S"]).dropna().astype(int).unique().tolist())
    if "R" in df:
        out["wards"] = sorted(pd.Series(df["R"]).dropna().astype(int).unique().tolist())
    if "MOV DES" in df:
        out["movtypes"] = sorted(df["MOV DES"].dropna().astype(str).unique().tolist())
    if "CAT" in df:
        out["cats"] = sorted(pd.Series(df["CAT"]).dropna().astype(int).unique().tolist())
    if "AGE_GROUP" in df:
        out["age_groups"] = sorted(df["AGE_GROUP"].dropna().astype(str).unique().tolist())

    return out


# ---------- KPIs ----------
@app.get("/kpis")
def get_kpis(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if f.empty:
        return {
            "total_sales": 0.0,
            "total_qty": 0.0,
            "unique_docs": 0,
            "avg_unit_price": 0.0,
        }

    total_sales = float(f["SALES"].sum()) if "SALES" in f else 0.0
    total_qty = float(f["QTY_ABS"].sum()) if "QTY_ABS" in f else 0.0
    unique_docs = int(f["DOC"].nunique()) if "DOC" in f else 0
    avg_unit_price = total_sales / total_qty if total_qty else 0.0

    return {
        "total_sales": total_sales,
        "total_qty": total_qty,
        "unique_docs": unique_docs,
        "avg_unit_price": avg_unit_price,
    }


# ---------- Monthly Sales ----------
@app.get("/monthly-sales")
def monthly_sales(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"MONTH", "SALES"} - set(f.columns):
        return []

    g = f.groupby("MONTH", as_index=False)["SALES"].sum().sort_values("MONTH")
    return g.to_dict(orient="records")


# ---------- Sales by Store ----------
@app.get("/sales-by-store")
def sales_by_store(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"M", "SALES"} - set(f.columns):
        return []

    g = f.groupby("M", as_index=False)["SALES"].sum().sort_values("SALES", ascending=False)
    return g.to_dict(orient="records")


# ---------- Movement Distribution ----------
@app.get("/movement-distribution")
def movement_distribution(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if "MOV DES" not in f.columns:
        return []

    g = f["MOV DES"].value_counts(dropna=True).reset_index()
    g.columns = ["movement_type", "count"]
    return g.to_dict(orient="records")


# ---------- Top Departments ----------
@app.get("/top-departments")
def top_departments(
    topn: int = 20,
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"C.S", "SALES"} - set(f.columns):
        return []

    g = (
        f.dropna(subset=["C.S", "SALES"])
        .groupby("C.S", as_index=False)["SALES"]
        .sum()
        .sort_values("SALES", ascending=False)
        .head(topn)
    )
    g["C.S"] = g["C.S"].astype("Int64")

    return g.to_dict(orient="records")


# ---------- Category × Store ----------
@app.get("/cat-store-sales")
def cat_store_sales(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"CAT", "M", "SALES"} - set(f.columns):
        return []

    g = f.groupby(["CAT", "M"], as_index=False)["SALES"].sum()
    return g.to_dict(orient="records")


# ---------- Top Articles ----------
@app.get("/top-articles")
def top_articles(
    topn: int = 15,
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"ARTICLE", "SALES"} - set(f.columns):
        return []

    g = (
        f.groupby("ARTICLE", as_index=False)["SALES"]
        .sum()
        .sort_values("SALES", ascending=False)
        .head(topn)
    )
    return g.to_dict(orient="records")


# ---------- Age Sales ----------
@app.get("/age-sales")
def age_sales(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"AGE_GROUP", "SALES"} - set(f.columns):
        return []

    g = f.groupby("AGE_GROUP", as_index=False)["SALES"].sum().sort_values("SALES", ascending=False)
    return g.to_dict(orient="records")


# ---------- Age Distribution ----------
@app.get("/age-distribution")
def age_distribution(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if "AGE_YEARS" not in f.columns:
        return []

    ages = f["AGE_YEARS"].dropna().astype(int)
    if ages.empty:
        return []

    # Define custom 5-year bins
    max_age = ages.max()
    bin_edges = list(range(0, max_age + 5, 5))
    counts, edges = np.histogram(ages, bins=bin_edges)

    result = []
    for i in range(len(counts)):
        label = f"{edges[i]}-{edges[i+1]-1}"
        result.append({"range": label, "count": int(counts[i])})

    return result


# ---------- Year Compare ----------
@app.get("/year-compare")
def year_compare(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    if {"DATE", "SALES"} - set(f.columns):
        return []

    f2 = f.copy()
    f2["MONTH"] = f2["DATE"].dt.to_period("M").astype(str)

    g = f2.groupby(["MONTH", "YEAR"], as_index=False)["SALES"].sum()
    return g.to_dict(orient="records")


# ---------- Correlation ----------
@app.get("/correlation")
def correlation(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    numeric_cols = [c for c in ["QTY", "U.P", "T.P", "SALES"] if c in f.columns]
    if len(numeric_cols) < 2:
        return {"columns": numeric_cols, "matrix": []}

    corr = f[numeric_cols].corr()
    matrix = corr.to_dict()

    return {"columns": numeric_cols, "matrix": matrix}


# ---------- Table (Paginated) ----------
@app.get("/table")
def table_data(
    offset: int = 0,
    limit: int = 1000,
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    cols = [
        "DATE", "YEAR", "DOC", "LINE", "ARTICLE", "CODE", "CAT", "MOV DES", "M", "C.S", "R",
        "QTY", "U.P", "T.P", "SALES", "AGE_YEARS", "AGE_GROUP", "__sourcefile"
    ]
    cols = [c for c in cols if c in f.columns]

    total_rows = len(f)

    page = f.loc[:, cols].iloc[offset: offset + limit].copy()

    if "DATE" in page.columns:
        page["DATE"] = page["DATE"].astype(str)

    return {
        "total_rows": total_rows,
        "offset": offset,
        "limit": limit,
        "rows": page.to_dict(orient="records"),
    }


@app.get("/pdf-report")
def pdf_report(
    years: Optional[List[int]] = Query(None),
    stores: Optional[List[int]] = Query(None),
    depts: Optional[List[int]] = Query(None),
    wards: Optional[List[int]] = Query(None),
    movtypes: Optional[List[str]] = Query(None),
    cats: Optional[List[int]] = Query(None),
    age_groups: Optional[List[str]] = Query(None),
    article_query: Optional[str] = None,
):
    f = apply_filters(df, years, stores, depts, wards, movtypes, cats, age_groups, article_query)

    # --------------------
    # KPIs (same as /kpis)
    # --------------------
    if f.empty:
        kpis = {
            "total_sales": 0.0,
            "total_qty": 0.0,
            "unique_docs": 0,
            "avg_unit_price": 0.0,
            "yoy": None,
        }
    else:
        total_sales = float(f["SALES"].sum()) if "SALES" in f else 0.0
        total_qty = float(f["QTY_ABS"].sum()) if "QTY_ABS" in f else 0.0
        unique_docs = int(f["DOC"].nunique()) if "DOC" in f else 0
        avg_unit_price = (total_sales / total_qty) if total_qty else 0.0

        yoy = None
        if "YEAR" in f.columns and "SALES" in f.columns:
            yearly = f.groupby("YEAR")["SALES"].sum().sort_index()
            if len(yearly) > 1 and yearly.iloc[-2] != 0:
                yoy = (yearly.iloc[-1] / yearly.iloc[-2] - 1.0) * 100.0

        kpis = {
            "total_sales": total_sales,
            "total_qty": total_qty,
            "unique_docs": unique_docs,
            "avg_unit_price": avg_unit_price,
            "yoy": yoy,
        }

    # --------------------
    # Filters summary
    # --------------------
    filters_summary = {
        "Years": years,
        "Stores (M)": stores,
        "Departments (C.S)": depts,
        "Wards (R)": wards,
        "Movement (MOV DES)": movtypes,
        "Categories (CAT)": cats,
        "Age Groups": age_groups,
        "Article Search": article_query,
    }

    # --------------------
    # Build Plotly charts
    # --------------------
    charts = {}

    # 1) Monthly Sales Trend
    if {"MONTH", "SALES"} <= set(f.columns) and not f.empty:
        g = f.groupby("MONTH", as_index=False)["SALES"].sum().sort_values("MONTH")
        fig = px.line(g, x="MONTH", y="SALES", markers=True, title="Monthly Sales Trend")
        fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
        charts["monthly_sales"] = fig

    # 2) Top Departments by Sales
    if {"C.S", "SALES"} <= set(f.columns) and not f.empty:
        g = (
            f.dropna(subset=["C.S", "SALES"])
            .groupby("C.S", as_index=False)["SALES"].sum()
            .sort_values("SALES", ascending=False)
            .head(20)
        )
        if not g.empty:
            g["C.S"] = g["C.S"].astype("Int64").astype(str)
            fig = px.bar(g, x="C.S", y="SALES", title="Top Departments by Sales", text_auto=".2s")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
            charts["dept_sales"] = fig

    # 3) Store Treemap
    if {"M", "SALES"} <= set(f.columns) and not f.empty:
        g = f.groupby("M", as_index=False)["SALES"].sum()
        if not g.empty:
            g["M"] = g["M"].astype("Int64").astype(str)
            fig = px.treemap(g, path=["M"], values="SALES", title="Sales by Store (M)")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=10, r=10, t=60, b=10))
            charts["store_treemap"] = fig

    # 4) Category × Store Heatmap
    if {"CAT", "M", "SALES"} <= set(f.columns) and not f.empty:
        g = f.groupby(["CAT", "M"], as_index=False)["SALES"].sum()
        if not g.empty:
            piv = g.pivot(index="CAT", columns="M", values="SALES").fillna(0)
            piv.index = piv.index.astype("Int64").astype(str)
            piv.columns = piv.columns.astype("Int64").astype(str)
            fig = px.imshow(piv, aspect="auto", title="Category × Store (Sales)")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
            charts["cat_store_heatmap"] = fig

    # 5) Movement Pie
    if "MOV DES" in f.columns and not f.empty:
        g = f["MOV DES"].value_counts(dropna=True).reset_index()
        g.columns = ["movement_type", "count"]
        if not g.empty:
            fig = px.pie(g, names="movement_type", values="count", title="Movement Type Distribution")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=10, r=10, t=60, b=10))
            charts["movement_pie"] = fig

    # 6) Top Drugs (Articles) by Sales
    if {"ARTICLE", "SALES"} <= set(f.columns) and not f.empty:
        g = (
            f.groupby("ARTICLE", as_index=False)["SALES"].sum()
            .sort_values("SALES", ascending=False)
            .head(10)
        )
        if not g.empty:
            fig = px.bar(g, x="SALES", y="ARTICLE", orientation="h", title="Top 10 Drugs by Sales")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
            charts["top_drugs"] = fig

    # 7) Age Group Sales
    if {"AGE_GROUP", "SALES"} <= set(f.columns) and not f.empty:
        g = f.groupby("AGE_GROUP", as_index=False)["SALES"].sum().sort_values("SALES", ascending=False)
        if not g.empty:
            g["AGE_GROUP"] = g["AGE_GROUP"].astype(str)
            fig = px.bar(g, x="AGE_GROUP", y="SALES", title="Sales by Age Group")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
            charts["age_sales"] = fig

    # 8) Age Distribution Histogram
    if "AGE_YEARS" in f.columns and not f.empty:
        h = f[f["AGE_YEARS"].notna()].copy()
        if not h.empty:
            fig = px.histogram(h, x="AGE_YEARS", nbins=40, title="Age Distribution")
            fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
            charts["age_hist"] = fig

    # 9) Correlation Heatmap
    numeric_cols = [c for c in ["QTY", "U.P", "T.P", "SALES"] if c in f.columns]
    if len(numeric_cols) >= 2 and not f.empty:
        corr = f[numeric_cols].corr()
        fig = px.imshow(corr, text_auto=True, title="Correlation Between Metrics")
        fig.update_layout(template="plotly_white", title_x=0.5, margin=dict(l=20, r=20, t=60, b=20))
        charts["corr_heatmap"] = fig

    # --------------------
    # Build PDF (multi-page)
    # --------------------
    buf = io.BytesIO()
    build_professional_pdf(
        output_stream=buf,
        report_title="Hospital Pharmacy Report",
        generated_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        filters_summary=filters_summary,
        kpis=kpis,
        charts=charts,
    )
    buf.seek(0)

    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=Hospital_Pharmacy_Report.pdf"},
    )
