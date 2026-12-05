from sqlalchemy import select, text
from src.database.connection import AsyncSessionLocal, Base, engine
from src.database.models import Coupon, Plan


POSTGRES_MIGRATIONS = [
    # Extend existing public.users / public.profiles / public.subscriptions safely
    "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';",
    "ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;",
    "ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS target_companies TEXT DEFAULT 'Google, Stripe, Razorpay';",
    "ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS preferred_model TEXT DEFAULT 'anthropic/claude-3.5-sonnet';",
    "ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS sync_token TEXT;",
    "ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMPTZ;",
    "ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT;",
    # Re-enable Row Level Security on user-owned tables and replace open anon grants
    """
    DO $$
    DECLARE
        tbl TEXT;
    BEGIN
        FOREACH tbl IN ARRAY ARRAY[
            'users', 'profiles', 'subscriptions', 'interview_sessions',
            'question_analyses', 'coding_submissions', 'readiness_metrics',
            'resumes', 'documents', 'payments', 'usage_records', 'notifications'
        ]
        LOOP
            IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = tbl) THEN
                EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
                EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon;', tbl);
            END IF;
        END LOOP;
    END $$;
    """,
    # User-scoped RLS policies for authenticated Supabase clients
    """
    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='users' AND policyname='users_self_access') THEN
            CREATE POLICY users_self_access ON public.users FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_self_access') THEN
            CREATE POLICY profiles_self_access ON public.profiles FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='subscriptions' AND policyname='subscriptions_self_read') THEN
            CREATE POLICY subscriptions_self_read ON public.subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='interview_sessions' AND policyname='sessions_self_access') THEN
            CREATE POLICY sessions_self_access ON public.interview_sessions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='resumes' AND policyname='resumes_self_access') THEN
            CREATE POLICY resumes_self_access ON public.resumes FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='question_analyses' AND policyname='analyses_self_access') THEN
            CREATE POLICY analyses_self_access ON public.question_analyses FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='coding_submissions' AND policyname='codings_self_access') THEN
            CREATE POLICY codings_self_access ON public.coding_submissions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='readiness_metrics' AND policyname='readiness_self_access') THEN
            CREATE POLICY readiness_self_access ON public.readiness_metrics FOR SELECT TO authenticated USING (auth.uid() = user_id);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='notifications' AND policyname='notifications_self_access') THEN
            CREATE POLICY notifications_self_access ON public.notifications FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
        END IF;
    END $$;
    """,
]

DEFAULT_PLANS = [
    {
        "slug": "free",
        "name": "Free Community",
        "price_monthly_inr": 0,
        "price_annual_inr": 0,
        "monthly_credits": 25,
        "mock_interviews_limit": 5,
        "features_json": [
            "5 AI mock interview sessions per month",
            "Foundational DSA & General tracks",
            "3 algorithmic breakdowns per day",
            "Basic STAR response scoring",
        ],
    },
    {
        "slug": "starter",
        "name": "Starter Engineer",
        "price_monthly_inr": 1499,
        "price_annual_inr": 1199,
        "monthly_credits": 100,
        "mock_interviews_limit": 100,
        "features_json": [
            "100 AI interview sessions per month",
            "All 9 specialized interview tracks",
            "Deep Big-O algorithmic deconstruction",
            "Interactive multi-language IDE sandbox",
            "Resume ATS keyword intelligence",
            "Electron desktop application sync",
        ],
    },
    {
        "slug": "pro",
        "name": "Professional Career",
        "price_monthly_inr": 3999,
        "price_annual_inr": 3199,
        "monthly_credits": 9999,
        "mock_interviews_limit": 9999,
        "features_json": [
            "Unlimited AI mock interviews & coding tests",
            "Staff & Principal level system design tracks",
            "Priority OpenRouter Claude 3.5 Sonnet engine",
            "Unlimited resume targeted analyses",
            "Dedicated mentor review office hours",
        ],
    },
]


async def seed_defaults() -> None:
    async with AsyncSessionLocal() as session:
        for plan_data in DEFAULT_PLANS:
            existing = (
                await session.execute(select(Plan).where(Plan.slug == plan_data["slug"]))
            ).scalar_one_or_none()
            if existing is None:
                session.add(Plan(**plan_data))
            else:
                existing.name = plan_data["name"]
                existing.price_monthly_inr = plan_data["price_monthly_inr"]
                existing.price_annual_inr = plan_data["price_annual_inr"]
                existing.monthly_credits = plan_data["monthly_credits"]
                existing.mock_interviews_limit = plan_data["mock_interviews_limit"]
                existing.features_json = plan_data["features_json"]

        coupon = (
            await session.execute(select(Coupon).where(Coupon.code == "MEDHA20"))
        ).scalar_one_or_none()
        if coupon is None:
            session.add(
                Coupon(
                    code="MEDHA20",
                    discount_percent=20,
                    applies_to_cycle="annual",
                    max_uses=10000,
                    is_active=True,
                )
            )
        await session.commit()


async def init_db() -> None:
    import src.database.models  # noqa: F401

    if engine.dialect.name == "postgresql":
        # Fast-path: if core seeded plans & coupon already exist, skip heavy startup DDL
        try:
            async with AsyncSessionLocal() as session:
                plan_count = (await session.execute(select(Plan))).scalars().all()
                coupon = (
                    await session.execute(select(Coupon).where(Coupon.code == "MEDHA20"))
                ).scalar_one_or_none()
                if len(plan_count) >= 3 and coupon is not None:
                    return
        except Exception:
            pass

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        if engine.dialect.name == "postgresql":
            for stmt in POSTGRES_MIGRATIONS:
                await conn.execute(text(stmt))

    await seed_defaults()
