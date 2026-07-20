from fastapi import APIRouter, Depends, HTTPException

from ..deps import get_user_client

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("")
def list_orders(ctx=Depends(get_user_client)):
    sb, user = ctx
    return (
        sb.table("orders")
        .select("*, items:order_items(*)")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
        .data
    )


@router.get("/{order_id}")
def get_order(order_id: int, ctx=Depends(get_user_client)):
    sb, user = ctx
    result = (
        sb.table("orders")
        .select("*, items:order_items(*)")
        .eq("id", order_id)
        .eq("user_id", user.id)
        .execute()
        .data
    )
    if not result:
        raise HTTPException(status_code=404, detail="Order not found")
    return result[0]


@router.post("")
def checkout(ctx=Depends(get_user_client)):
    """Creates an order + order_items from the user's current cart, then empties the cart."""
    sb, user = ctx

    cart = (
        sb.table("cart_items")
        .select("*, product:products(*)")
        .eq("user_id", user.id)
        .execute()
        .data
    )
    if not cart:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total = sum(item["product"]["price"] * item["quantity"] for item in cart)

    order = (
        sb.table("orders")
        .insert({"user_id": user.id, "total": total})
        .execute()
        .data[0]
    )

    items_payload = [
        {
            "order_id": order["id"],
            "product_id": item["product_id"],
            "product_name": item["product"]["name"],
            "product_image": item["product"]["image"],
            "price": item["product"]["price"],
            "quantity": item["quantity"],
        }
        for item in cart
    ]
    sb.table("order_items").insert(items_payload).execute()

    sb.table("cart_items").delete().eq("user_id", user.id).execute()

    return {"order_id": order["id"], "total": total}
