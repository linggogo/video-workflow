from typing import TypedDict, List, Dict, Optional, Literal

class ContentWorkflowState(TypedDict):
    stage: str
    topic: str
    topic_analysis: dict
    title_options: List[str]
    content_outline: dict
    script: str
    shot_list: List[dict]
    narration_text: str
    generated_images: List[str]
    narration_audio: str
    background_music: str
    final_video_path: str
    review_scores: dict
    revision_needed: bool
    revision_loop_count: int
    status: Literal["idle", "running", "completed", "failed", "cancelled"]
    error_message: Optional[str]
