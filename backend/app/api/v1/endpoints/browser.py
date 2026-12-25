from fastapi import APIRouter
from app.services.browser_service import browser_service

router = APIRouter()


@router.get("/sessions", summary="Get active Playwright browser sessions")
def get_browser_sessions():
    sessions = []
    for tid, sess in browser_service.active_sessions.items():
        sessions.append({
            "task_id": tid,
            "mode": sess.mode,
            "current_url": sess.current_url,
            "current_title": sess.current_title,
            "screenshots_count": len(sess.screenshots),
            "recent_actions": sess.actions_log[-5:]
        })
    return {"active_sessions_count": len(sessions), "sessions": sessions}

