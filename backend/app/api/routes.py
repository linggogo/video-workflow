import asyncio
import json
import uuid
import redis
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from ..models.schemas import WorkflowStartRequest, WorkflowCancelRequest
from ..workflow.graph import app_graph
from ..workflow.callbacks import ProgressCallback
from ..workflow.state import ContentWorkflowState
from ..config import settings

router = APIRouter()
redis_client = redis.from_url(settings.redis_url)

# 存储取消标记
cancel_flags: dict = {}

@router.post("/workflow/start")
async def start_workflow(req: WorkflowStartRequest):
    session_id = req.session_id or str(uuid.uuid4())
    
    async def run_workflow():
        # 检查取消标记
        if session_id in cancel_flags:
            del cancel_flags[session_id]
        
        callback = ProgressCallback(settings.redis_url, session_id)
        
        initial_state: ContentWorkflowState = {
            "stage": "planning",
            "topic": req.topic,
            "topic_analysis": {},
            "title_options": [],
            "content_outline": {},
            "script": "",
            "shot_list": [],
            "narration_text": "",
            "generated_images": [],
            "narration_audio": "",
            "background_music": "",
            "final_video_path": "",
            "review_scores": {},
            "revision_needed": False,
            "revision_loop_count": 0,
            "status": "running",
            "error_message": None
        }
        
        try:
            async for event in app_graph.astream_events(
                initial_state,
                config={"callbacks": [callback], "session_id": session_id}
            ):
                if session_id in cancel_flags:
                    yield f"event: cancelled\ndata: {json.dumps({'session_id': session_id})}\n\n"
                    return
        except Exception as e:
            yield f"event: workflow_error\ndata: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(
        run_workflow(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Session-ID": session_id}
    )

@router.get("/stream/{session_id}")
async def stream_progress(session_id: str):
    """SSE endpoint — 前端连接这个接收实时进度"""
    async def event_generator():
        pubsub = redis_client.pubsub()
        await pubsub.subscribe(f"progress:{session_id}")
        
        try:
            while True:
                message = await pubsub.get_message(ignore_subscribe_messages=True, timeout=1.0)
                if message:
                    data = message["data"]
                    if isinstance(data, bytes):
                        data = data.decode("utf-8")
                    yield f"data: {data}\n\n"
                await asyncio.sleep(0.05)
        except asyncio.CancelledError:
            await pubsub.unsubscribe(f"progress:{session_id}")
            await pubsub.close()
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive"}
    )

@router.post("/workflow/cancel")
async def cancel_workflow(req: WorkflowCancelRequest):
    cancel_flags[req.session_id] = True
    return {"status": "cancelled", "session_id": req.session_id}
