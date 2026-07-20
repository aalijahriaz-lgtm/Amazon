from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from ..supabase_client import supabase_admin

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("")
def list_products(
    category: Optional[str] = Query(None, description="Filter by category, e.g. 'electronics'"),
    search: Optional[str] = Query(None, description="Case-insensitive name search"),
):
    """Public product catalog. No auth required."""
    q = supabase_admin.table("products").select("*")

    if category and category != "deals":
        q = q.eq("category", category)

    if search:
        q = q.ilike("name", f"%{search}%")

    result = q.execute().data

    if category == "deals":
        result = [p for p in result if p["price"] <= 100]

    return result


@router.get("/{product_id}")
def get_product(product_id: int):
    result = (
        supabase_admin.table("products")
        .select("*")
        .eq("id", product_id)
        .execute()
        .data
    )
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    return result[0]


@router.get("/{product_id}/related")
def get_related_products(product_id: int, limit: int = 4):
    product = get_product(product_id)
    related = (
        supabase_admin.table("products")
        .select("*")
        .eq("category", product["category"])
        .neq("id", product_id)
        .limit(limit)
        .execute()
        .data
    )
    return related
