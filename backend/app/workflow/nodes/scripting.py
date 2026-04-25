from ..state import ContentWorkflowState

def scripting_node(state: ContentWorkflowState) -> ContentWorkflowState:
    """Stage 2: 脚本生成 + 分镜"""
    topic = state["topic"]
    
    shot_list = [
        {"id": i+1, "desc": f"分镜{i+1}描述", "duration": 5}
        for i in range(10)
    ]
    
    script = f"这是一个关于{topic}的短视频脚本，共{len(shot_list)}个分镜"
    narration_text = "旁白文本，时长约60秒..."

    return {
        "stage": "parallel_generation",
        "script": script,
        "shot_list": shot_list,
        "narration_text": narration_text,
        "status": "running"
    }
