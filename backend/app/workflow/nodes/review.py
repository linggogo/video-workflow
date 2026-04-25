from langgraph.constants import END
from ..state import ContentWorkflowState

def review_node(state: ContentWorkflowState) -> ContentWorkflowState:
    """Stage 5: 质量审核 + 条件分支"""
    scores = {"visual": 8.5, "audio_sync": 9.0, "script_quality": 8.0, "overall": 8.5}
    
    if scores["overall"] >= 8.0:
        return {
            "stage": END,
            "review_scores": scores,
            "revision_needed": False,
            "status": "completed"
        }
    elif state["revision_loop_count"] < 3:
        return {
            "stage": "scripting",
            "review_scores": scores,
            "revision_needed": True,
            "revision_loop_count": state["revision_loop_count"] + 1,
            "status": "running"
        }
    else:
        return {
            "stage": END,
            "review_scores": scores,
            "status": "failed",
            "error_message": "重试次数超限"
        }
