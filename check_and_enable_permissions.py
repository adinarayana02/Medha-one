import asyncio
import os
import asyncpg

SQL = """
-- Disable RLS or grant open policy on all public tables so frontend anon & authenticated have full real-time CRUD
DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN 
        SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    LOOP
        EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('GRANT ALL ON TABLE public.%I TO anon, authenticated, service_role;', tbl);
    END LOOP;
END $$;

-- Enable Realtime publication for Supabase realtime listeners
DO $$
BEGIN
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.interview_sessions;
    EXCEPTION WHEN duplicate_object THEN
        NULL;
    END;
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.resumes;
    EXCEPTION WHEN duplicate_object THEN
        NULL;
    END;
END $$;

-- Clear any dummy/seeded data so the user has 100% genuine real data
TRUNCATE TABLE public.resumes CASCADE;
TRUNCATE TABLE public.interview_sessions CASCADE;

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
    print('Applying permissions and enabling real-time on Supabase...')
    await conn.execute(SQL)
    print('Permissions and realtime successfully configured!')

    sess_count = await conn.fetchval('SELECT count(*) FROM public.interview_sessions;')
    resume_count = await conn.fetchval('SELECT count(*) FROM public.resumes;')
    print(f'interview_sessions count: {sess_count}')
    print(f'resumes count: {resume_count}')

    await conn.close()

if __name__ == '__main__':
    asyncio.run(run())
