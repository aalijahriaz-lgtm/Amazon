from fastapi import Header, HTTPException, Depends
from .supabase_client import supabase_admin, client_for_user


def get_current_user(authorization: str = Header(..., description="Bearer <supabase_access_token>")):
    """
    Validates the Supabase access token sent by the frontend
    (issued by supabase.auth.signInWithPassword / signUp) and
    returns the authenticated user + raw token.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")

    token = authorization.split(" ", 1)[1]

    try:
        user_resp = supabase_admin.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if not user_resp or not user_resp.user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return {"user": user_resp.user, "token": token}


def get_user_client(ctx: dict = Depends(get_current_user)):
    """
    Returns (supabase_client_scoped_to_user, user).
    Use this in routes that read/write user-owned data (cart, orders, profile)
    so Row Level Security policies are enforced correctly.
    """
    return client_for_user(ctx["token"]), ctx["user"]
