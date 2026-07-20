from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from ..deps import get_user_client

router = APIRouter(prefix="/api/profile", tags=["profile"])


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


@router.get("")
def get_profile(ctx=Depends(get_user_client)):
    sb, user = ctx
    data = sb.table("profiles").select("*").eq("id", user.id).execute().data
    extra = data[0] if data else {"phone": "", "address": ""}

    return {
        "id": user.id,
        "email": user.email,
        "name": (user.user_metadata or {}).get("name", ""),
        "phone": extra.get("phone", ""),
        "address": extra.get("address", ""),
    }


@router.put("")
def update_profile(body: ProfileUpdate, ctx=Depends(get_user_client)):
    sb, user = ctx

    # phone/address live in our own `profiles` table
    profile_fields = body.dict(exclude_none=True, exclude={"name"})
    if profile_fields:
        sb.table("profiles").upsert({"id": user.id, **profile_fields}).execute()

    # name lives in Supabase Auth's user_metadata - update via the admin client
    if body.name:
        from ..supabase_client import supabase_admin
        supabase_admin.auth.admin.update_user_by_id(
            user.id, {"user_metadata": {"name": body.name}}
        )

    return {"ok": True}
