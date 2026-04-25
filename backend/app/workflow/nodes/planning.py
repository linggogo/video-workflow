from ..state import ContentWorkflowState

def planning_node(state: ContentWorkflowState) -> ContentWorkflowState:
    """Stage 1: 主题分析与受众定位"""
    topic = state["topic"] or "视频主题"
    topic_short = topic[:10] if len(topic) >= 10 else topic
    
    # 模拟LLM分析（实际用langchain调用）
    analysis = {
        "target_audience": "25-35岁科技从业者",
        "content_type": "知识科普类短视频",
        "duration": "60-90秒",
        "style": "简洁专业，科技感强"
    }
    
    title_options = [
        f"如何用AI{topic_short}?",
        f"{topic_short}的底层逻辑",
        f"5分钟搞懂{topic_short}"
    ]
    
    return {
        "stage": "scripting",
        "topic_analysis": analysis,
        "title_options": title_options,
        "status": "running"
    }
