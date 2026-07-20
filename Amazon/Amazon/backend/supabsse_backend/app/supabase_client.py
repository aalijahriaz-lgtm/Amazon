from supabase import create_client, Client
from .config import SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

# Service-role client: bypasses Row Level Security.
# Used for public reads (products) and for validating tokens.
supabase_admin: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def client_for_user(access_token: str) -> Client:
    """
    Returns a Supabase client that acts AS the logged-in user
    (using the anon key + their JWT), so Row Level Security
    policies apply correctly to every query it makes.
    """
    sb = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
    sb.postgrest.auth(access_token)
    return sb
