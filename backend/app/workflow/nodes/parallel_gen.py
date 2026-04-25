from ..state import ContentWorkflowState

def parallel_gen_node(state: ContentWorkflowState) -> ContentWorkflowState:
    """Stage 3: 并行生成（图像 + 配音 + 音乐）"""
    shot_list = state["shot_list"]
    
    # 模拟并行生成结果
    return {
        "stage": "synthesis",
        "generated_images": [f"/tmp/img_{i}.png" for i in range(len(shot_list))],
        "narration_audio": "/tmp/narration.wav",
        "background_music": "/tmp/bgm.wav",
        "status": "running"
    }
