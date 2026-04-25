from ..state import ContentWorkflowState

def synthesis_node(state: ContentWorkflowState) -> ContentWorkflowState:
    """Stage 4: FFmpeg视频合成"""
    return {
        "stage": "review",
        "final_video_path": "/tmp/video_output.mp4",
        "status": "running"
    }
