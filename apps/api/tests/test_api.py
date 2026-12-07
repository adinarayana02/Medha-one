import uuid
import pytest
from fastapi.testclient import TestClient

from src.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_endpoint(client: TestClient):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "healthy"
    assert body["service"] == "Medha-One API"
    assert body["database"] == "connected"
    assert "X-Request-ID" in response.headers


def test_subscriptions_plans_and_coupon(client: TestClient):
    plans_res = client.get("/api/v1/subscriptions/plans")
    assert plans_res.status_code == 200
    plans = plans_res.json()["plans"]
    slugs = [p["slug"] for p in plans]
    assert {"free", "starter", "pro"}.issubset(set(slugs))

    coupon_res = client.post(
        "/api/v1/coupons/validate",
        json={"code": "MEDHA20", "plan_slug": "starter", "billing_cycle": "annual"},
    )
    assert coupon_res.status_code == 200
    assert coupon_res.json()["valid"] is True
    assert coupon_res.json()["discount_percent"] == 20


def test_end_to_end_authenticated_flow(client: TestClient):
    unique_email = f"pytest_{uuid.uuid4().hex[:8]}@medha-one.com"

    # 1. Register
    reg_res = client.post(
        "/api/v1/auth/register",
        json={"name": "Test Engineer", "email": unique_email, "password": "Password123!"},
    )
    assert reg_res.status_code == 200
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Login
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": unique_email, "password": "Password123!"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["user"]["email"] == unique_email

    # 3. Profile & Credits & Dashboard & Streaks
    me_res = client.get("/api/v1/users/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == unique_email

    credits_res = client.get("/api/v1/credits/balance", headers=headers)
    assert credits_res.status_code == 200
    assert credits_res.json()["credits_remaining"] == 25

    dash_res = client.get("/api/v1/dashboard/metrics", headers=headers)
    assert dash_res.status_code == 200
    assert "overallReadiness" in dash_res.json()

    # 4. AI Question Analysis & Interview Evaluation
    q_res = client.post(
        "/api/v1/ai/analyze-question",
        headers=headers,
        json={"question": "Implement LRU Cache in O(1)", "topic": "Data Structures", "language": "Python"},
    )
    assert q_res.status_code == 200
    assert "Hash Map" in q_res.json()["pattern"]

    eval_res = client.post(
        "/api/v1/ai/interview/evaluate",
        headers=headers,
        json={
            "question": "Design an idempotent payment API",
            "candidate_answer": "In my role I used Redis distributed locks with 60s TTL and Postgres state transitions reducing duplicate charges by 100%.",
            "category": "Backend Engineering",
        },
    )
    assert eval_res.status_code == 200
    assert eval_res.json()["accuracy_score"] >= 60

    # 5. Python Coding Execution
    code_res = client.post(
        "/api/v1/coding/execute",
        headers=headers,
        json={
            "problem_title": "Two Sum",
            "language": "Python",
            "submit": True,
            "code": (
                "def two_sum(nums, target):\n"
                "    seen = {}\n"
                "    for i, n in enumerate(nums):\n"
                "        if target - n in seen:\n"
                "            return [seen[target - n], i]\n"
                "        seen[n] = i\n"
                "    return []\n"
            ),
        },
    )
    assert code_res.status_code == 200
    assert code_res.json()["passed_count"] == 3
    assert code_res.json()["review"]["passedAll"] is True

    # 6. Admin Route Blocked for Regular User
    admin_res = client.get("/api/v1/platform/analytics", headers=headers)
    assert admin_res.status_code == 403


def test_unverified_supabase_token_blocked(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    from src.middleware.auth_middleware import is_supabase_email_verified
    import src.middleware.auth_middleware as auth_mw

    assert is_supabase_email_verified({"sub": "u1", "email": "a@b.com", "email_confirmed_at": None}) is False
    assert is_supabase_email_verified({"sub": "u1", "email": "a@b.com", "user_metadata": {"email_verified": False}}) is False
    assert is_supabase_email_verified({"sub": "u1", "email": "a@b.com", "user_metadata": {"email_verified": True}}) is True
    assert is_supabase_email_verified({"sub": "u1", "email": "a@b.com", "email_confirmed_at": "2026-01-01T00:00:00Z"}) is True

    async def fake_decode_unverified(_token: str):
        return {
            "sub": str(uuid.uuid4()),
            "email": "unverified@medha-one.com",
            "provider": "supabase",
            "user_metadata": {"email_verified": False},
            "email_confirmed_at": None,
        }

    monkeypatch.setattr(auth_mw, "decode_token", fake_decode_unverified)
    res = client.get("/api/v1/users/me", headers={"Authorization": "Bearer fake-unverified-token"})
    assert res.status_code == 403
    assert "EMAIL_NOT_VERIFIED" in res.json()["detail"]
