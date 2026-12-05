import io
import re
from typing import Any, Dict, List

from pypdf import PdfReader


KNOWN_TECH_SKILLS = [
    "Python", "FastAPI", "Django", "Flask", "JavaScript", "TypeScript", "React", "Next.js",
    "Node.js", "Java", "Spring Boot", "Go", "Rust", "C++", "SQL", "PostgreSQL", "MySQL",
    "Redis", "Kafka", "RabbitMQ", "Docker", "Kubernetes", "AWS", "GCP", "Azure",
    "GraphQL", "gRPC", "Microservices", "System Design", "CI/CD", "Terraform", "PyTorch",
    "TensorFlow", "LLM", "LangChain", "Supabase",
]

ROLE_KEYWORDS: Dict[str, List[str]] = {
    "backend": ["Python", "FastAPI", "Java", "Go", "PostgreSQL", "Redis", "Kafka", "Docker", "Microservices", "REST", "gRPC"],
    "frontend": ["React", "Next.js", "TypeScript", "JavaScript", "CSS", "Tailwind", "HTML", "Performance", "Accessibility"],
    "fullstack": ["TypeScript", "React", "Next.js", "Node.js", "Python", "PostgreSQL", "Docker", "AWS", "REST"],
    "data": ["SQL", "Python", "Spark", "Kafka", "Airflow", "PostgreSQL", "ETL", "Warehouse"],
    "ml": ["Python", "PyTorch", "TensorFlow", "LLM", "Vector", "RAG", "CUDA", "Kubernetes"],
}


def sanitize_text(raw: str) -> str:
    cleaned = raw.replace("\x00", "")
    cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def extract_text_from_upload(filename: str, content: bytes) -> str:
    ext = (filename.rsplit(".", 1)[-1] if "." in filename else "").lower()
    if ext == "pdf":
        try:
            reader = PdfReader(io.BytesIO(content))
            pages = [page.extract_text() or "" for page in reader.pages]
            extracted = sanitize_text("\n".join(pages))
            if len(extracted) >= 30:
                return extracted[:25000]
        except Exception:
            pass

    decoded = content.decode("utf-8", errors="ignore")
    cleaned = sanitize_text(decoded)
    alnum = sum(c.isalnum() for c in cleaned)
    if alnum < 30 or (cleaned and alnum / len(cleaned) < 0.25):
        return f"Uploaded document: {filename} ({len(content) / 1024:.1f} KB)."
    return cleaned[:25000]


def extract_resume_insights(resume_text: str, target_role: str = "Software Engineer") -> Dict[str, Any]:
    text_lower = resume_text.lower()
    detected = [skill for skill in KNOWN_TECH_SKILLS if skill.lower() in text_lower]
    if not detected:
        detected = ["Software Engineering", "Problem Solving", "Algorithms"]

    role_lower = target_role.lower()
    expected_bucket = "backend"
    for key in ROLE_KEYWORDS:
        if key in role_lower:
            expected_bucket = key
            break
    expected = ROLE_KEYWORDS[expected_bucket]
    matched_expected = [kw for kw in expected if kw.lower() in text_lower]
    missing_expected = [kw for kw in expected if kw.lower() not in text_lower]

    has_metrics = bool(re.search(r"\b\d+(%|x|ms|s|k|m|\+)\b", text_lower))
    word_count = len(resume_text.split())

    base_score = 55
    base_score += min(25, len(detected) * 3)
    base_score += min(12, len(matched_expected) * 2)
    if has_metrics:
        base_score += 6
    if word_count >= 120:
        base_score += 4
    ats_score = max(45, min(98, base_score))

    strengths = [
        f"Detected {len(detected)} relevant technical skills: {', '.join(detected[:6])}.",
    ]
    if has_metrics:
        strengths.append("Includes quantified engineering impact metrics (percentages, latency, or scale).")
    if word_count >= 120:
        strengths.append("Sufficient technical depth for ATS semantic keyword indexing.")

    improvements = []
    if not has_metrics:
        improvements.append("Add quantified business/system metrics (e.g., p99 latency reduction, throughput, cost savings).")
    if missing_expected:
        improvements.append(
            f"Consider highlighting experience with core {target_role} technologies: {', '.join(missing_expected[:4])}."
        )
    if word_count < 120:
        improvements.append("Expand project bullet points using Situation-Action-Impact structure.")

    top_skills = detected[:3]
    questions = [
        f"Walk through the architecture and scaling bottlenecks of a system you built using {top_skills[0]}.",
        f"How would you handle high-concurrency failure modes and observability for a {target_role} service?",
        f"What trade-offs did you evaluate when choosing {top_skills[-1]} in production?",
    ]

    return {
        "ats_score": ats_score,
        "detected_skills": detected,
        "strengths": strengths,
        "improvement_recommendations": improvements or ["Resume is well-calibrated for target role ATS filters."],
        "targeted_interview_questions": questions,
    }
