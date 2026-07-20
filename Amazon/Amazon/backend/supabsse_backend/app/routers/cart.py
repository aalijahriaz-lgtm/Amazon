from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..deps import get_user_client

router = APIRouter(prefix="/api/cart", tags=["cart"])


class CartAddRequest(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartUpdateRequest(BaseModel):
    quantity: int = Field(ge=1)


@router.get("")
def get_cart(ctx=Depends(get_user_client)):
    sb, user = ctx
    return (
        sb.table("cart_items")
        .select("*, product:products(*)")
        .eq("user_id", user.id)
        .execute()
        .data
    )


@router.post("")
def add_to_cart(body: CartAddRequest, ctx=Depends(get_user_client)):
    sb, user = ctx

    existing = (
        sb.table("cart_items")
        .select("*")
        .eq("user_id", user.id)
        .eq("product_id", body.product_id)
        .execute()
        .data
    )

    if existing:
        item = existing[0]
        sb.table("cart_items").update(
            {"quantity": item["quantity"] + body.quantity}
        ).eq("id", item["id"]).execute()
    else:
        sb.table("cart_items").insert(
            {"user_id": user.id, "product_id": body.product_id, "quantity": body.quantity}
        ).execute()

    return {"ok": True}


@router.put("/{item_id}")
def update_cart_item(item_id: int, body: CartUpdateRequest, ctx=Depends(get_user_client)):
    sb, user = ctx
    result = (
        sb.table("cart_items")
        .update({"quantity": body.quantity})
        .eq("id", item_id)
        .eq("user_id", user.id)
        .execute()
        .data
    )
    if not result:
        raise HTTPException(status_code=404, detail="Cart item not found")
    return {"ok": True}


@router.delete("/{item_id}")
def remove_cart_item(item_id: int, ctx=Depends(get_user_client)):
    sb, user = ctx
    sb.table("cart_items").delete().eq("id", item_id).eq("user_id", user.id).execute()
    return {"ok": True}


@router.delete("")
def clear_cart(ctx=Depends(get_user_client)):
    sb, user = ctx
    sb.table("cart_items").delete().eq("user_id", user.id).execute()
    return {"ok": True}
