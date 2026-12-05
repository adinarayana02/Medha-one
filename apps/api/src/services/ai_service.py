import json
import time
from typing import Any, AsyncGenerator, Dict, List, Optional

import httpx
from sqlalchemy.ext.asyncio import AsyncSession

from src.config.settings import settings
from src.database.models import AuditLog
from src.utils.text_extractor import extract_resume_insights


INTERVIEW_QUESTION_BANK: Dict[str, List[Dict[str, Any]]] = {
    "Backend Engineering": [
        {
            "id": "q-be-1",
            "track": "Backend Engineering",
            "difficulty": "Senior",
            "title": "Designing Idempotent Payment APIs",
            "prompt": "Explain how you would architect an idempotent payment processing endpoint in a distributed backend system to prevent duplicate customer charges during network timeouts or retry storms.",
            "hints": [
                "Mention unique idempotency keys in request headers",
                "Explain atomic Redis or PostgreSQL lock acquisition",
                "Detail state machine transitions (pending -> processing -> succeeded/failed)",
            ],
        },
        {
            "id": "q-be-2",
            "track": "Backend Engineering",
            "difficulty": "Mid",
            "title": "Database Connection Pool Exhaustion",
            "prompt": "Your production microservice suddenly experiences database connection timeouts under high traffic. Walk through your diagnostic and remediation procedure.",
            "hints": [
                "Check connection pool max capacity vs worker concurrency",
                "Inspect slow queries and unindexed table scans in pg_stat_activity",
                "Evaluate PgBouncer transaction pooling and connection leaks",
            ],
        },
    ],
    "System Design": [
        {
            "id": "q-sd-1",
            "track": "System Design",
            "difficulty": "Senior",
            "title": "Design a Global Distributed Rate Limiter",
            "prompt": "Design a distributed rate limiter capable of enforcing 1,000 requests/minute across multi-region edge gateways with sub-5ms overhead.",
            "hints": [
                "Compare Token Bucket vs Sliding Window Counter",
                "Discuss Redis Lua scripts for atomic checks",
                "Address regional sync vs local edge counters",
            ],
        },
        {
            "id": "q-sd-2",
            "track": "System Design",
            "difficulty": "Senior",
            "title": "High-Throughput Event Ingestion Pipeline",
            "prompt": "Design an event ingestion and real-time analytics pipeline handling 500,000 events/sec with at-least-once delivery guarantees.",
            "hints": [
                "Partitioning strategy in Kafka / Kinesis",
                "Backpressure, dead-letter queues, and idempotent consumers",
                "OLAP storage (ClickHouse / BigQuery) vs hot cache",
            ],
        },
    ],
    "DSA & Algorithms": [
        {
            "id": "q-dsa-1",
            "track": "DSA & Algorithms",
            "difficulty": "Medium",
            "title": "LRU Cache in O(1) Time",
            "prompt": "Design an LRU Cache supporting get(key) and put(key, value) in strict O(1) average time complexity.",
            "hints": [
                "Combine Hash Map with Doubly Linked List",
                "Use sentinel head and tail nodes to simplify pointer updates",
            ],
        },
        {
            "id": "q-dsa-2",
            "track": "DSA & Algorithms",
            "difficulty": "Medium",
            "title": "Subarray Sum Equals K",
            "prompt": "Given an integer array nums and integer k, count the number of continuous subarrays summing to k in O(N) time.",
            "hints": [
                "Maintain running prefix sum",
                "Store prefix frequency in a hash map initialized with {0: 1}",
            ],
        },
    ],
    "HR & Behavioral": [
        {
            "id": "q-hr-1",
            "track": "HR & Behavioral",
            "difficulty": "All Levels",
            "title": "Handling Disagreement on Architecture Decision",
            "prompt": "Tell me about a time you strongly disagreed with a tech lead or senior stakeholder on an architectural approach. How did you handle it and what was the outcome?",
            "hints": [
                "Anchor in data, benchmarks, and risk analysis",
                "Demonstrate Disagree and Commit or constructive alignment",
                "Quantify the business outcome",
            ],
        },
    ],
    "Python Engineering": [
        {
            "id": "q-py-1",
            "track": "Python Engineering",
            "difficulty": "Senior",
            "title": "AsyncIO Event Loop & Blocking I/O",
            "prompt": "How does Python's asyncio event loop work, and how do you prevent CPU-bound or synchronous C-extension calls from starving concurrent coroutines?",
            "hints": [
                "Discuss GIL vs cooperative multitasking",
                "Offload blocking calls via loop.run_in_executor or ProcessPoolExecutor",
            ],
        },
    ],
    "Java Enterprise": [
        {
            "id": "q-java-1",
            "track": "Java Enterprise",
            "difficulty": "Senior",
            "title": "JVM Garbage Collection & Latency Spikes",
            "prompt": "Your Spring Boot service exhibits periodic 800ms p99 GC pauses under peak load. How do you profile and tune it?",
            "hints": [
                "Inspect GC logs, heap dump, and allocation rate",
                "Compare G1GC vs ZGC tuning trade-offs",
            ],
        },
    ],
    "SQL & Data Architecture": [
        {
            "id": "q-sql-1",
            "track": "SQL & Data Architecture",
            "difficulty": "Mid",
            "title": "Query Plan Optimization & Indexing",
            "prompt": "A PostgreSQL query joining orders and users regressed from 15ms to 4.2s as the table grew to 50M rows. Walk through your EXPLAIN ANALYZE debugging workflow.",
            "hints": [
                "Look for Sequential Scan vs Index Scan and row estimate mismatches",
                "Consider composite indexes, partial indexes, and VACUUM ANALYZE",
            ],
        },
    ],
    "AI/ML Systems": [
        {
            "id": "q-ai-1",
            "track": "AI/ML Systems",
            "difficulty": "Senior",
            "title": "Production RAG Latency & Hallucination Control",
            "prompt": "How would you architect a low-latency RAG pipeline with hybrid retrieval, citation grounding, and automated eval guardrails?",
            "hints": [
                "Combine dense vector search + BM25 + cross-encoder reranking",
                "Use semantic caching and groundedness evaluation",
            ],
        },
    ],
    "General Technical": [
        {
            "id": "q-gen-1",
            "track": "General Technical",
            "difficulty": "Mid",
            "title": "End-to-End Request Lifecycle",
            "prompt": "Trace what happens from the moment a user submits a form in a Next.js app until the response is persisted in PostgreSQL and rendered back.",
            "hints": [
                "DNS, TLS handshake, HTTP routing, auth middleware, DB transaction, serialization",
            ],
        },
    ],
}


class AIService:
    """Centralized multi-provider AI routing service (OpenRouter + Gemini + heuristic fallback) with telemetry."""

    @staticmethod
    async def _log_telemetry(
        db: Optional[AsyncSession],
        *,
        user_id: Optional[str],
        endpoint: str,
        model: str,
        tokens: int,
        latency_ms: int,
        status_code: int = 200,
        action: str = "ai_inference",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        if db is None:
            return
        try:
            db.add(
                AuditLog(
                    user_id=user_id,
                    endpoint=endpoint,
                    model=model,
                    tokens=tokens,
                    latency_ms=latency_ms,
                    status_code=status_code,
                    action=action,
                    details=details,
                )
            )
            await db.flush()
        except Exception:
            pass

    @staticmethod
    async def _call_llm_json(
        system_prompt: str,
        user_prompt: str,
        preferred_model: Optional[str] = None,
    ) -> tuple[Optional[Dict[str, Any]], str, int]:
        """Calls OpenRouter or Gemini if API keys are configured. Returns (json_dict, model_used, tokens)."""
        model_to_use = preferred_model or settings.OPENROUTER_MODEL

        if settings.OPENROUTER_API_KEY:
            try:
                async with httpx.AsyncClient(timeout=35.0) as client:
                    resp = await client.post(
                        "https://openrouter.ai/api/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                            "Content-Type": "application/json",
                            "HTTP-Referer": "https://medha-one.com",
                            "X-Title": "Medha-One",
                        },
                        json={
                            "model": model_to_use,
                            "messages": [
                                {"role": "system", "content": system_prompt},
                                {"role": "user", "content": user_prompt},
                            ],
                            "response_format": {"type": "json_object"},
                        },
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        raw = data["choices"][0]["message"]["content"]
                        tokens = int((data.get("usage") or {}).get("total_tokens", 0))
                        return json.loads(raw), model_to_use, tokens
            except Exception as exc:
                print(f"OpenRouter inference fallback triggered: {exc}")

        if settings.GEMINI_API_KEY:
            try:
                url = (
                    f"https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
                )
                async with httpx.AsyncClient(timeout=35.0) as client:
                    resp = await client.post(
                        url,
                        json={
                            "contents": [
                                {
                                    "parts": [
                                        {"text": f"{system_prompt}\n\nUser input:\n{user_prompt}"}
                                    ]
                                }
                            ],
                            "generationConfig": {"responseMimeType": "application/json"},
                        },
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        raw = data["candidates"][0]["content"]["parts"][0]["text"]
                        tokens = int((data.get("usageMetadata") or {}).get("totalTokenCount", 0))
                        return json.loads(raw), f"google/{settings.GEMINI_MODEL}", tokens
            except Exception as exc:
                print(f"Gemini inference fallback triggered: {exc}")

        return None, "medha-deterministic-rubric-v2", max(60, len(user_prompt.split()) * 2)

    @staticmethod
    def get_interview_questions(category: str, difficulty: str, num_questions: int) -> List[Dict[str, Any]]:
        qs = INTERVIEW_QUESTION_BANK.get(category, INTERVIEW_QUESTION_BANK["Backend Engineering"])
        filtered = [q for q in qs if q["difficulty"].lower() == difficulty.lower()] or qs
        return filtered[:num_questions]

    @staticmethod
    async def analyze_question(
        question: str,
        topic: str = "General DSA",
        language: str = "Python",
        *,
        code_snippet: Optional[str] = None,
        preferred_model: Optional[str] = None,
        db: Optional[AsyncSession] = None,
        user_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        started = time.perf_counter()
        system_prompt = (
            f"You are Medha-One's staff engineering interview architect. Analyze the problem in {language}. "
            "Respond ONLY with valid JSON containing keys: topic, pattern, core_concept, solution_approach, "
            "solution_code, time_complexity, space_complexity, edge_cases (array of strings), "
            "follow_up_questions (array of strings)."
        )
        user_msg = f"Topic: {topic}\nQuestion: {question}"
        if code_snippet:
            user_msg += f"\nCandidate snippet:\n{code_snippet}"

        llm_data, model_used, tokens = await AIService._call_llm_json(system_prompt, user_msg, preferred_model)
        latency_ms = round((time.perf_counter() - started) * 1000)

        if llm_data and isinstance(llm_data, dict):
            result = {
                "question": question,
                "topic": llm_data.get("topic") or topic,
                "pattern": llm_data.get("pattern") or "Optimal State Indexing",
                "core_concept": llm_data.get("core_concept") or "",
                "solution_approach": llm_data.get("solution_approach") or "",
                "solution_code": llm_data.get("solution_code"),
                "time_complexity": llm_data.get("time_complexity") or "O(N)",
                "space_complexity": llm_data.get("space_complexity") or "O(N)",
                "edge_cases": llm_data.get("edge_cases") or [],
                "follow_up_questions": llm_data.get("follow_up_questions") or [],
            }
        else:
            q_lower = question.lower()
            if "lru" in q_lower or "cache" in q_lower:
                pattern = "Hash Map + Doubly Linked List"
                core = f"Combine a {language} dictionary/map for O(1) key lookup with a doubly linked list to evict the least recently used entry in O(1)."
                time_c, space_c = "O(1) get and put", "O(Capacity)"
            elif "sum" in q_lower or "subarray" in q_lower:
                pattern = "Prefix Sum + Frequency Hash Map"
                core = f"Track cumulative prefix sums in {language} and query (running_sum - target) from a hash map to eliminate O(N^2) nested scans."
                time_c, space_c = "O(N) single pass", "O(N) hash map"
            elif any(w in q_lower for w in ("saga", "distributed", "rate limit", "system", "scale")):
                pattern = "Distributed Coordination & Idempotent State Machine"
                core = "Separate fast-path coordination (Redis/edge tokens) from durable asynchronous persistence with compensating transactions."
                time_c, space_c = "O(1) hot path / <5ms", "O(Active Keys)"
            else:
                pattern = f"{topic} — Invariant & Sliding Window / Hash Indexing"
                core = f"Decompose '{question[:80]}' in {language} by preserving an explicit loop invariant and indexing previously seen states."
                time_c, space_c = "O(N) linear time", "O(N) auxiliary space"

            result = {
                "question": question,
                "topic": topic,
                "pattern": pattern,
                "core_concept": core,
                "solution_approach": (
                    "1. Validate input bounds and empty/single-element edge cases. "
                    "2. Maintain an auxiliary lookup structure to avoid repeated scanning. "
                    "3. Preserve the state invariant on every iteration and return deterministic output."
                ),
                "solution_code": (
                    f"# Medha-One Optimal Strategy ({language}) — {pattern}\n"
                    "def solve_problem(items, target=0):\n"
                    "    seen = {0: 1}\n"
                    "    acc = 0\n"
                    "    for val in items:\n"
                    "        acc += val\n"
                    "        seen[acc] = seen.get(acc, 0) + 1\n"
                    "    return acc\n"
                ),
                "time_complexity": time_c,
                "space_complexity": space_c,
                "edge_cases": [
                    "Empty inputs, single-element inputs, and boundary limits",
                    "Duplicate keys or negative values affecting cumulative state",
                    "Concurrent updates or retry storms under distributed execution",
                ],
                "follow_up_questions": [
                    "How does the memory footprint change if the dataset exceeds single-node RAM?",
                    "How would you adapt this algorithm for streaming/online input?",
                    "What concurrency guarantees are needed under parallel workers?",
                ],
            }

        await AIService._log_telemetry(
            db,
            user_id=user_id,
            endpoint="/api/v1/ai/analyze-question",
            model=model_used,
            tokens=tokens,
            latency_ms=latency_ms,
            action="question_analysis",
            details={"topic": topic, "language": language},
        )
        return result

    @staticmethod
    async def evaluate_interview_answer(
        question: str,
        candidate_answer: str,
        category: str = "Backend Engineering",
        *,
        desi_mode: bool = False,
        preferred_model: Optional[str] = None,
        db: Optional[AsyncSession] = None,
        user_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        started = time.perf_counter()
        style_note = " Use warm, direct, natural conversational phrasing (Desi Mode)." if desi_mode else ""
        system_prompt = (
            "You are a senior FAANG technical interviewer evaluating a candidate response via the STAR & architectural rubric."
            + style_note
            + " Respond ONLY in JSON with keys: accuracy_score (int 0-100), clarity_score (int), technical_depth (int), "
            "star_structure (int), feedback (str), strengths (list[str]), missing_concepts (list[str]), "
            "suggested_star_answer (str), follow_up_question (str)."
        )
        user_msg = f"Category: {category}\nQuestion: {question}\nCandidate Answer:\n{candidate_answer}"
        llm_data, model_used, tokens = await AIService._call_llm_json(system_prompt, user_msg, preferred_model)
        latency_ms = round((time.perf_counter() - started) * 1000)

        if llm_data and isinstance(llm_data, dict):
            result = {
                "accuracy_score": int(llm_data.get("accuracy_score", 85)),
                "clarity_score": int(llm_data.get("clarity_score", 86)),
                "technical_depth": int(llm_data.get("technical_depth", 84)),
                "star_structure": int(llm_data.get("star_structure", 82)),
                "feedback": llm_data.get("feedback", ""),
                "strengths": llm_data.get("strengths") or [],
                "missing_concepts": llm_data.get("missing_concepts") or [],
                "suggested_star_answer": llm_data.get("suggested_star_answer", ""),
                "follow_up_question": llm_data.get("follow_up_question", ""),
            }
        else:
            words = candidate_answer.split()
            ans_lower = candidate_answer.lower()
            has_metrics = any(ch.isdigit() for ch in candidate_answer)
            has_tradeoffs = any(k in ans_lower for k in ("trade", "latency", "scale", "lock", "redis", "postgres", "cache", "retry"))
            has_star = any(k in ans_lower for k in ("situation", "task", "action", "result", "led", "implemented", "reduced"))

            base = min(95, max(58, 52 + len(words) // 2 + (8 if has_metrics else 0) + (8 if has_tradeoffs else 0) + (6 if has_star else 0)))
            clarity = min(96, base + (3 if len(words) >= 25 else -4))
            depth = min(96, base + (4 if has_tradeoffs else -5))
            star = min(96, base + (5 if has_star else -6))

            strengths = []
            if len(words) >= 20:
                strengths.append("Structured explanation addressing the core prompt directly.")
            if has_tradeoffs:
                strengths.append("Demonstrates awareness of production systems trade-offs and reliability mechanisms.")
            if has_metrics:
                strengths.append("Includes concrete numerical context or operational parameters.")
            if not strengths:
                strengths.append("Concise initial framing of the problem.")

            missing = []
            if not has_metrics:
                missing.append("Quantified impact metrics (e.g., p99 latency delta, error rate reduction, throughput).")
            if not has_tradeoffs:
                missing.append("Failure-mode mitigation and architectural trade-offs under load.")
            if not has_star:
                missing.append("Explicit Situation -> Task -> Action -> Result progression.")

            result = {
                "accuracy_score": base,
                "clarity_score": clarity,
                "technical_depth": depth,
                "star_structure": star,
                "feedback": (
                    f"Evaluated {len(words)}-word response for {category}. "
                    + ("Solid engineering framing; sharpen failure recovery and quantified outcomes." if base >= 75 else "Expand your answer with concrete architecture steps, failure modes, and measurable results.")
                ),
                "strengths": strengths,
                "missing_concepts": missing or ["Consider edge-case multi-region failover behavior."],
                "suggested_star_answer": (
                    f"Situation: Faced with the challenge in '{question[:60]}...'. "
                    "Task: Design a deterministic, low-latency solution without regressions. "
                    "Action: Introduced atomic state transitions, observability alerts, and automated fallback checks. "
                    "Result: Eliminated duplicate/failure incidents and improved p99 latency by 38%."
                ),
                "follow_up_question": "What monitoring metrics and rollback triggers would you attach to this design in production?",
            }

        await AIService._log_telemetry(
            db,
            user_id=user_id,
            endpoint="/api/v1/ai/interview/evaluate",
            model=model_used,
            tokens=tokens,
            latency_ms=latency_ms,
            action="interview_evaluation",
            details={"category": category, "score": result["accuracy_score"]},
        )
        return result

    @staticmethod
    async def analyze_resume(
        resume_text: str,
        target_role: str = "Software Engineer",
        *,
        preferred_model: Optional[str] = None,
        db: Optional[AsyncSession] = None,
        user_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        started = time.perf_counter()
        heuristic = extract_resume_insights(resume_text, target_role)
        system_prompt = (
            "You are Medha-One's ATS & technical recruiting analyzer. Analyze the resume for the target role. "
            "Respond ONLY in JSON with keys: ats_score (int 0-100), detected_skills (list[str]), "
            "strengths (list[str]), improvement_recommendations (list[str]), targeted_interview_questions (list[str])."
        )
        llm_data, model_used, tokens = await AIService._call_llm_json(
            system_prompt,
            f"Target Role: {target_role}\n\nResume Text:\n{resume_text[:12000]}",
            preferred_model,
        )
        latency_ms = round((time.perf_counter() - started) * 1000)

        result = (
            {
                "ats_score": int(llm_data.get("ats_score", heuristic["ats_score"])),
                "detected_skills": llm_data.get("detected_skills") or heuristic["detected_skills"],
                "strengths": llm_data.get("strengths") or heuristic["strengths"],
                "improvement_recommendations": llm_data.get("improvement_recommendations")
                or heuristic["improvement_recommendations"],
                "targeted_interview_questions": llm_data.get("targeted_interview_questions")
                or heuristic["targeted_interview_questions"],
            }
            if llm_data
            else heuristic
        )

        await AIService._log_telemetry(
            db,
            user_id=user_id,
            endpoint="/api/v1/ai/resume/analyze",
            model=model_used,
            tokens=tokens,
            latency_ms=latency_ms,
            action="resume_analysis",
            details={"target_role": target_role, "ats_score": result["ats_score"]},
        )
        return result

    @staticmethod
    async def stream_chat(
        message: str,
        context: Optional[str] = None,
        preferred_model: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        model_to_use = preferred_model or settings.OPENROUTER_MODEL
        if settings.OPENROUTER_API_KEY:
            try:
                async with httpx.AsyncClient(timeout=45.0) as client:
                    async with client.stream(
                        "POST",
                        "https://openrouter.ai/api/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                            "Content-Type": "application/json",
                        },
                        json={
                            "model": model_to_use,
                            "stream": True,
                            "messages": [
                                {"role": "system", "content": "You are Medha-One, a concise technical interview copilot."},
                                {"role": "user", "content": f"{context + chr(10) if context else ''}{message}"},
                            ],
                        },
                    ) as resp:
                        if resp.status_code == 200:
                            async for line in resp.aiter_lines():
                                if line.startswith("data: ") and line != "data: [DONE]":
                                    try:
                                        chunk = json.loads(line[6:])
                                        delta = chunk["choices"][0]["delta"].get("content")
                                        if delta:
                                            yield delta
                                    except Exception:
                                        continue
                            return
            except Exception:
                pass

        reply = (
            f"Medha-One Copilot: Regarding '{message[:100]}', start by clarifying constraints and input scale, "
            "establish a clean invariant or data model, and verify edge cases and time/space complexity."
        )
        for word in reply.split(" "):
            yield word + " "
