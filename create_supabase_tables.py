import asyncio
import os
import asyncpg

SQL = """
-- Users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    hashed_password TEXT,
    plan_type TEXT DEFAULT 'starter',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    target_role TEXT DEFAULT 'Software Engineer',
    experience_level TEXT DEFAULT 'Mid-Level',
    preferred_languages TEXT[] DEFAULT ARRAY['Python', 'TypeScript'],
    desi_mode BOOLEAN DEFAULT FALSE,
    resume_text TEXT,
    skills_extracted TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    plan_slug TEXT DEFAULT 'starter',
    status TEXT DEFAULT 'active',
    credits_remaining INT DEFAULT 10,
    credits_total INT DEFAULT 10,
    monthly_sessions_used INT DEFAULT 0,
    monthly_sessions_total INT DEFAULT 100,
    billing_cycle TEXT DEFAULT 'monthly',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Interview Sessions table
CREATE TABLE IF NOT EXISTS public.interview_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    track TEXT NOT NULL,
    score INT DEFAULT 0,
    status TEXT DEFAULT 'Completed',
    duration_minutes INT DEFAULT 45,
    strengths TEXT[],
    recommendations TEXT,
    transcript JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Question Analyses table
CREATE TABLE IF NOT EXISTS public.question_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    topic TEXT,
    language TEXT DEFAULT 'Python',
    concept_summary TEXT,
    solution_code TEXT,
    time_complexity TEXT,
    space_complexity TEXT,
    invariants TEXT[],
    edge_cases TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Coding Submissions table
CREATE TABLE IF NOT EXISTS public.coding_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    problem_title TEXT NOT NULL,
    language TEXT DEFAULT 'Python',
    code TEXT NOT NULL,
    test_cases_passed INT DEFAULT 0,
    total_test_cases INT DEFAULT 0,
    status TEXT DEFAULT 'Accepted',
    execution_time_ms INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Readiness Metrics table
CREATE TABLE IF NOT EXISTS public.readiness_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    dsa_score INT DEFAULT 88,
    system_design_score INT DEFAULT 78,
    behavioral_score INT DEFAULT 94,
    sql_score INT DEFAULT 82,
    overall_readiness INT DEFAULT 86,
    streak_days INT DEFAULT 7,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grant permissions to anon and authenticated and service_role
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;

-- Reload schema for PostgREST
NOTIFY pgrst, 'reload schema';
"""

async def create_schema():
    conn = await asyncpg.connect(
        host='aws-0-ap-southeast-2.pooler.supabase.com',
        port=6543,
        user=os.getenv('SUPABASE_DB_USER', 'postgres.orjajmwdyzmqatphowxg'),
        password=os.getenv('SUPABASE_DB_PASSWORD', ''),
        database='postgres',
        ssl='require'
    )
    print('Connected to Supabase PostgreSQL 17! Executing DDL...')
    await conn.execute(SQL)
    print('Schema successfully applied to Supabase!')
    
    tables = await conn.fetch('''
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
    ''')
    print('Active public tables in Supabase:', [t['table_name'] for t in tables])
    await conn.close()

if __name__ == '__main__':
    asyncio.run(create_schema())
