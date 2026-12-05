import asyncio
import os
import asyncpg

SQL = """
-- 1. Ensure interview_sessions has company and position columns
ALTER TABLE public.interview_sessions 
ADD COLUMN IF NOT EXISTS company TEXT DEFAULT 'Google',
ADD COLUMN IF NOT EXISTS position TEXT DEFAULT 'Senior Software Engineer';

-- Update existing sessions with clean company/position values
UPDATE public.interview_sessions
SET company = 'Google', position = 'Staff Distributed Systems Engineer'
WHERE title LIKE '%Payment%' AND company IS NULL;

UPDATE public.interview_sessions
SET company = 'Amazon', position = 'Senior Backend Engineer'
WHERE title LIKE '%LRU%' AND company IS NULL;

UPDATE public.interview_sessions
SET company = 'Meta', position = 'Engineering Lead'
WHERE title LIKE '%Conflict%' AND company IS NULL;

UPDATE public.interview_sessions
SET company = 'Microsoft', position = 'Cloud Infrastructure Engineer'
WHERE title LIKE '%Async%' AND company IS NULL;

-- 2. Create resumes / documents table
CREATE TABLE IF NOT EXISTS public.resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    file_type TEXT DEFAULT 'PDF',
    file_size TEXT DEFAULT '124 KB',
    target_role TEXT DEFAULT 'Senior Software Engineer',
    resume_text TEXT,
    ats_score INT DEFAULT 88,
    status TEXT DEFAULT 'Analyzed',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grant permissions to anon, authenticated, service_role
GRANT ALL ON TABLE public.resumes TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- Reload schema for PostgREST
NOTIFY pgrst, 'reload schema';
"""

async def run():
    conn = await asyncpg.connect(
        host='aws-0-ap-southeast-2.pooler.supabase.com',
        port=6543,
        user=os.getenv('SUPABASE_DB_USER', 'postgres.orjajmwdyzmqatphowxg'),
        password=os.getenv('SUPABASE_DB_PASSWORD', ''),
        database='postgres',
        ssl='require'
    )
    print('Connected to Supabase PostgreSQL! Applying schema updates...')
    await conn.execute(SQL)
    print('Schema updates applied successfully!')
    
    # Check tables
    tables = await conn.fetch('''
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
    ''')
    print('Public tables in Supabase:', [t['table_name'] for t in tables])
    
    # Check sessions count
    sess_count = await conn.fetchval('SELECT count(*) FROM public.interview_sessions;')
    print(f'Total interview sessions in Supabase: {sess_count}')

    # Check resumes count
    resumes_count = await conn.fetchval('SELECT count(*) FROM public.resumes;')
    print(f'Total resumes in Supabase: {resumes_count}')
    
    await conn.close()

if __name__ == '__main__':
    asyncio.run(run())
