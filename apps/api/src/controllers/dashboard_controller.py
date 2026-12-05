from sqlalchemy.ext.asyncio import AsyncSession

from src.database.models import User
from src.repositories.credit_repository import CreditRepository
from src.repositories.dashboard_repository import DashboardRepository
from src.repositories.interview_repository import InterviewRepository


class DashboardController:
    @staticmethod
    async def get_metrics(db: AsyncSession, current_user: User) -> dict:
        counts = await DashboardRepository.get_user_counts(db, current_user.id)
        rm = await DashboardRepository.get_or_create_readiness(db, current_user.id)
        sub = await CreditRepository.get_or_create_subscription(db, current_user.id)
        sessions = await InterviewRepository.list_sessions(db, current_user.id, limit=5)

        scores = [s.score for s in sessions if isinstance(s.score, int) and s.score > 0]
        avg_score = round(sum(scores) / len(scores)) if scores else (rm.overall_readiness or 0)

        recent = []
        for s in sessions:
            recent.append(
                {
                    "id": s.id,
                    "title": s.title or f"{s.company or 'Interview'} - {s.position or 'Round'}",
                    "track": s.track,
                    "company": s.company,
                    "position": s.position,
                    "date": s.created_at.strftime("%b %d, %Y") if s.created_at else "",
                    "score": f"{s.score}/100" if s.score else "Completed",
                    "scoreNumber": s.score or 0,
                    "status": s.status or "Completed",
                    "duration": f"{s.duration_minutes or 45} min",
                }
            )

        return {
            "mockInterviewsCount": counts["sessions"],
            "problemsAnalyzedCount": counts["analyses"],
            "codingSubmissionsCount": counts["coding"],
            "resumesCount": counts["resumes"],
            "overallReadiness": avg_score,
            "activeStreakDays": rm.streak_days or (min(counts["sessions"], 30) if counts["sessions"] > 0 else 0),
            "sessionsUsed": counts["sessions"],
            "sessionsTotal": sub.monthly_sessions_total or 10,
            "creditsRemaining": sub.credits_remaining,
            "creditsTotal": sub.credits_total,
            "weeklyTrend": {
                "mockInterviews": f"+{counts['sessions']} recorded" if counts["sessions"] else "No sessions yet",
                "problemsAnalyzed": f"+{counts['analyses']} analyzed" if counts["analyses"] else "0 analyzed",
                "codingSubmissions": f"+{counts['coding']} submitted" if counts["coding"] else "0 submissions",
                "overallReadiness": f"{avg_score}% verified" if avg_score else "Unrated",
            },
            "recentSessions": recent,
            "domainReadiness": {
                "dsa": rm.dsa_score,
                "systemDesign": rm.system_design_score,
                "behavioral": rm.behavioral_score,
                "sql": rm.sql_score,
            },
        }
