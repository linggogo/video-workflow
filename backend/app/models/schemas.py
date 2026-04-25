from pydantic import BaseModel
from typing import Optional

class WorkflowStartRequest(BaseModel):
    topic: str
    session_id: Optional[str] = None

class WorkflowCancelRequest(BaseModel):
    session_id: str

class WorkflowResponse(BaseModel):
    status: str
    message: str
