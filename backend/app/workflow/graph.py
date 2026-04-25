from langgraph.graph import StateGraph
from langgraph.constants import START, END
from ..state import ContentWorkflowState
from .nodes.planning import planning_node
from .nodes.scripting import scripting_node
from .nodes.parallel_gen import parallel_gen_node
from .nodes.synthesis import synthesis_node
from .nodes.review import review_node

def build_workflow():
    workflow = StateGraph(ContentWorkflowState)
    
    workflow.add_node("planning", planning_node)
    workflow.add_node("scripting", scripting_node)
    workflow.add_node("parallel_generation", parallel_gen_node)
    workflow.add_node("synthesis", synthesis_node)
    workflow.add_node("review", review_node)
    
    workflow.add_edge(START, "planning")
    workflow.add_edge("planning", "scripting")
    workflow.add_edge("scripting", "parallel_generation")
    workflow.add_edge("parallel_generation", "synthesis")
    
    # 条件边：审核节点根据评分决定走向
    def should_continue(state: ContentWorkflowState):
        if state.get("status") == "completed":
            return END
        elif state.get("status") == "failed":
            return END
        return "scripting"  # revision loop back
    
    workflow.add_conditional_edges(
        "review",
        should_continue,
        {END: END, "scripting": "scripting"}
    )
    
    return workflow.compile()

app_graph = build_workflow()
