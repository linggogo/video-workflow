import json
import time
import redis
from langchain_core.callbacks import BaseCallbackHandler
from typing import Any, Dict, Optional


class ProgressCallback(BaseCallbackHandler):
    """每个LangGraph节点执行时触发，发布到Redis Pub/Sub"""

    def __init__(self, redis_url: str, session_id: str):
        self.redis_client = redis.from_url(redis_url)
        self.session_id = session_id
        self.start_time: Optional[float] = None

    def on_chain_start(self, serialized: Dict[str, Any], inputs: Dict[str, Any], **kwargs: Any) -> None:
        # 获取节点名称
        node_name = (
            serialized.get("name")
            or kwargs.get("metadata", {}).get("tags", ["unknown"])[0]
            or "unknown"
        )
        self.start_time = time.time()
        event = {
            "type": "node_start",
            "node": str(node_name),
            "timestamp": self.start_time,
            "session_id": self.session_id,
        }
        self.redis_client.publish(f"progress:{self.session_id}", json.dumps(event))

    def on_chain_end(self, outputs: Any, **kwargs: Any) -> None:
        # 获取节点名称：优先从 serialized 或 kwargs metadata
        node_name = (
            kwargs.get("metadata", {}).get("tags", ["unknown"])[0]
            or "unknown"
        )
        elapsed = time.time() - self.start_time if self.start_time else 0
        event = {
            "type": "node_end",
            "node": str(node_name),
            "elapsed_ms": round(elapsed * 1000, 2),
            "timestamp": time.time(),
            "session_id": self.session_id,
            "output_preview": str(outputs)[:200] if outputs else "",
        }
        self.redis_client.publish(f"progress:{self.session_id}", json.dumps(event))

    def on_llm_new_token(self, token: str, **kwargs: Any) -> None:
        event = {
            "type": "stream_token",
            "token": token,
            "session_id": self.session_id,
        }
        self.redis_client.publish(f"progress:{self.session_id}", json.dumps(event))
