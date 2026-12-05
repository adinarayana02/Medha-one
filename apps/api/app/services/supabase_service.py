import httpx
from typing import Optional, Dict, Any, List
from app.core.config import settings

class SupabaseService:
    def __init__(self):
        self.base_url = f"{settings.SUPABASE_URL.rstrip('/')}/rest/v1"
        self.auth_url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1"
        self.headers = {
            "apikey": settings.SUPABASE_SECRET_KEY,
            "Authorization": f"Bearer {settings.SUPABASE_SECRET_KEY}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
            "User-Agent": "Medha-One-Backend/1.0"
        }

    async def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Fetch user data from Supabase Auth admin API"""
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                resp = await client.get(
                    f"{self.auth_url}/admin/users/{user_id}",
                    headers=self.headers
                )
                if resp.status_code == 200:
                    return resp.json()
                return None
            except Exception as e:
                print(f"Supabase get_user_by_id error: {e}")
                return None

    async def list_users(self, page: int = 1, per_page: int = 50) -> List[Dict[str, Any]]:
        """List registered users via Supabase Auth admin API"""
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                resp = await client.get(
                    f"{self.auth_url}/admin/users?page={page}&per_page={per_page}",
                    headers=self.headers
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return data.get("users", [])
                return []
            except Exception as e:
                print(f"Supabase list_users error: {e}")
                return []

    async def update_user_metadata(self, user_id: str, metadata: Dict[str, Any]) -> bool:
        """Update user metadata (e.g. plan, credits, role)"""
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                resp = await client.put(
                    f"{self.auth_url}/admin/users/{user_id}",
                    headers=self.headers,
                    json={"user_metadata": metadata}
                )
                return resp.status_code == 200
            except Exception as e:
                print(f"Supabase update_user_metadata error: {e}")
                return False

    async def query_table(self, table: str, query_params: Optional[Dict[str, str]] = None) -> List[Dict[str, Any]]:
        """Query any public table in Supabase bypassing RLS using secret key"""
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                resp = await client.get(
                    f"{self.base_url}/{table}",
                    headers=self.headers,
                    params=query_params or {}
                )
                if resp.status_code == 200:
                    return resp.json()
                return []
            except Exception as e:
                print(f"Supabase query_table {table} error: {e}")
                return []

    async def insert_record(self, table: str, record: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Insert a record into a Supabase table"""
        async with httpx.AsyncClient(timeout=10) as client:
            try:
                resp = await client.post(
                    f"{self.base_url}/{table}",
                    headers=self.headers,
                    json=record
                )
                if resp.status_code in (200, 201):
                    data = resp.json()
                    return data[0] if isinstance(data, list) and data else data
                return None
            except Exception as e:
                print(f"Supabase insert_record {table} error: {e}")
                return None

supabase_service = SupabaseService()
