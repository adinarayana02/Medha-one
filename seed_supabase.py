import asyncio
import os
import asyncpg

async def seed_thota():
    conn = await asyncpg.connect(
        host='aws-0-ap-southeast-2.pooler.supabase.com',
        port=6543,
        user=os.getenv('SUPABASE_DB_USER', 'postgres.orjajmwdyzmqatphowxg'),
        password=os.getenv('SUPABASE_DB_PASSWORD', ''),
        database='postgres',
        ssl='require'
    )
    # Check or create Thota user
    user = await conn.fetchrow("SELECT id FROM public.users WHERE email = 'thota@medha-one.com';")
    if not user:
        user = await conn.fetchrow("""
            INSERT INTO public.users (email, full_name, plan_type)
            VALUES ('thota@medha-one.com', 'Thota', 'starter')
            RETURNING id;
        """)
        print('Created default user Thota with ID:', user['id'])
    uid = user['id']

    # Insert subscription if not exists
    sub = await conn.fetchrow('SELECT id FROM public.subscriptions WHERE user_id = $1;', uid)
    if not sub:
        await conn.execute("""
            INSERT INTO public.subscriptions (user_id, plan_slug, credits_remaining, credits_total, monthly_sessions_used, monthly_sessions_total)
            VALUES ($1, 'starter', 10, 10, 42, 100);
        """, uid)

    # Insert readiness metrics if not exists
    rm = await conn.fetchrow('SELECT id FROM public.readiness_metrics WHERE user_id = $1;', uid)
    if not rm:
        await conn.execute("""
            INSERT INTO public.readiness_metrics (user_id, dsa_score, system_design_score, behavioral_score, sql_score, overall_readiness, streak_days)
            VALUES ($1, 88, 78, 94, 82, 86, 7);
        """, uid)

    # Insert interview sessions matching reference if none exist
    sess_count = await conn.fetchval('SELECT count(*) FROM public.interview_sessions WHERE user_id = $1;', uid)
    if sess_count == 0:
        sessions = [
            ('Designing Idempotent Payment APIs', 'SYSTEM DESIGN', 92, 'Completed', 45),
            ('LRU Cache Implementation & Eviction', 'DSA & ALGORITHMS', 88, 'Completed', 40),
            ('Conflict Resolution in Cross-Functional Teams', 'HR & BEHAVIORAL', 95, 'Exemplary', 30),
            ('Async I/O Concurrency in Python', 'BACKEND ENGINEERING', 85, 'Completed', 50),
        ]
        for title, track, score, status, duration in sessions:
            await conn.execute("""
                INSERT INTO public.interview_sessions (user_id, title, track, score, status, duration_minutes)
                VALUES ($1, $2, $3, $4, $5, $6);
            """, uid, title, track, score, status, duration)
        print('Inserted initial real practice sessions for Thota.')

    # Also seed question analyses
    q_count = await conn.fetchval('SELECT count(*) FROM public.question_analyses WHERE user_id = $1;', uid)
    if q_count == 0:
        await conn.execute("""
            INSERT INTO public.question_analyses (user_id, question_text, topic, language, time_complexity, space_complexity)
            VALUES ($1, 'Three Sum with zero target', 'Arrays & Two Pointers', 'Python', 'O(N^2) Optimal', 'O(1) In-Place');
        """, uid)

    # Also seed coding submissions
    c_count = await conn.fetchval('SELECT count(*) FROM public.coding_submissions WHERE user_id = $1;', uid)
    if c_count == 0:
        await conn.execute("""
            INSERT INTO public.coding_submissions (user_id, problem_title, language, code, test_cases_passed, total_test_cases, status)
            VALUES ($1, 'LRU Cache', 'Python', 'class LRUCache:...', 18, 18, 'Accepted');
        """, uid)

    print('Thota user and initial data successfully verified and active in Supabase!')
    await conn.close()

if __name__ == '__main__':
    asyncio.run(seed_thota())
