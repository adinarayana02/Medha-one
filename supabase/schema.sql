-- ==========================================================
-- Medha-One — Production Supabase PostgreSQL Schema & Security
-- Project Ref: orjajmwdyzmqatphowxg
-- ==========================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (Linked directly to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    target_role TEXT DEFAULT 'Senior Backend Engineer',
    experience_level TEXT DEFAULT 'Mid-Level',
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SUBSCRIPTION PLANS TABLE
CREATE TABLE IF NOT EXISTS public.plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    price_monthly INTEGER NOT NULL,
    price_annual INTEGER NOT NULL,
    currency TEXT DEFAULT 'INR',
    credits_per_month INTEGER NOT NULL,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Default Medha-One Plans if not exists
INSERT INTO public.plans (slug, name, price_monthly, price_annual, credits_per_month, features)
VALUES 
    ('free', 'Free Community', 0, 0, 5, '["Core AI mock interview (General track)", "3 algorithmic breakdowns/day", "Community Discord access"]'::jsonb),
    ('starter', 'Starter Engineer', 1499, 1199, 100, '["All 9 specialized interview tracks", "Deep Big-O algorithmic breakdown", "Interactive multi-language IDE runner", "Resume ATS intelligence", "Electron desktop app sync"]'::jsonb),
    ('pro', 'Professional Career', 3999, 3199, 9999, '["Unlimited AI mock interviews & coding tests", "Staff & Principal level system design tracks", "Priority Claude 3.5 Sonnet engine", "Dedicated mentor office hours"]'::jsonb)
ON CONFLICT (slug) DO UPDATE 
SET 
    price_monthly = EXCLUDED.price_monthly,
    price_annual = EXCLUDED.price_annual,
    credits_per_month = EXCLUDED.credits_per_month;

-- 3. USER SUBSCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_slug TEXT NOT NULL REFERENCES public.plans(slug) DEFAULT 'free',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'canceled', 'trialing')),
    billing_cycle TEXT DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'annual')),
    current_period_start TIMESTAMPTZ DEFAULT NOW(),
    current_period_end TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    credits_remaining INTEGER DEFAULT 50,
    credits_total INTEGER DEFAULT 100,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. INTERVIEW SESSIONS TABLE
CREATE TABLE IF NOT EXISTS public.interview_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    track TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    title TEXT NOT NULL,
    question_prompt TEXT NOT NULL,
    candidate_answer TEXT,
    evaluation JSONB,
    score INTEGER,
    duration_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. QUESTION ANALYSES TABLE
CREATE TABLE IF NOT EXISTS public.question_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    problem_title TEXT NOT NULL,
    topic TEXT NOT NULL,
    input_prompt TEXT NOT NULL,
    pattern TEXT,
    time_complexity TEXT,
    space_complexity TEXT,
    optimal_solution TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PAYMENTS & INVOICES TABLE
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT UNIQUE,
    amount INTEGER NOT NULL,
    currency TEXT DEFAULT 'INR',
    status TEXT DEFAULT 'success',
    invoice_number TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read and update their own profile
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Plans: Anyone can view active plans
CREATE POLICY "Public read plans" ON public.plans
    FOR SELECT USING (is_active = TRUE);

-- Subscriptions: Users can read their own subscription
CREATE POLICY "Users read own subscription" ON public.subscriptions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users update own subscription" ON public.subscriptions
    FOR UPDATE USING (auth.uid() = user_id);

-- Interviews: Users manage their own sessions
CREATE POLICY "Users manage own interview sessions" ON public.interview_sessions
    FOR ALL USING (auth.uid() = user_id);

-- Question Analyses: Users manage their own analyses
CREATE POLICY "Users manage own analyses" ON public.question_analyses
    FOR ALL USING (auth.uid() = user_id);

-- Payments: Users view own payments
CREATE POLICY "Users view own payments" ON public.payments
    FOR SELECT USING (auth.uid() = user_id);

-- ==========================================================
-- AUTOMATIC PROFILE & SUBSCRIPTION TRIGGER ON SIGNUP
-- ==========================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Create public profile
    INSERT INTO public.profiles (id, email, name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'role', 'user')
    )
    ON CONFLICT (id) DO NOTHING;

    -- Create initial subscription
    INSERT INTO public.subscriptions (user_id, plan_slug, credits_remaining, credits_total)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'plan', 'starter'),
        COALESCE((NEW.raw_user_meta_data->>'credits')::integer, 58),
        100
    )
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
