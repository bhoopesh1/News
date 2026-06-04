"""Chat router — conversational AI news assistant."""
import logging
import uuid
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.graphs.query_graph import run_query_pipeline
from app.models.alert import Conversation

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
):
    """Send a message to the AI news assistant (RAG-powered)."""
    session_id = request.session_id or str(uuid.uuid4())

    # Load conversation history
    history = []
    if request.session_id:
        result = await db.execute(
            select(Conversation).where(
                Conversation.session_id == uuid.UUID(request.session_id)
            )
        )
        conv = result.scalar_one_or_none()
        if conv:
            history = conv.messages or []

    # Run RAG pipeline
    result = await run_query_pipeline(
        query=request.query,
        filters=request.filters,
        user_id=request.user_id,
        conversation_history=history,
    )

    # Save conversation
    try:
        user_msg = {"role": "user", "content": request.query}
        ai_msg = {"role": "assistant", "content": result["answer"]}
        new_messages = history + [user_msg, ai_msg]

        result2 = await db.execute(
            select(Conversation).where(
                Conversation.session_id == uuid.UUID(session_id)
            )
        )
        conv = result2.scalar_one_or_none()
        if conv:
            conv.messages = new_messages
        else:
            conv = Conversation(
                id=uuid.uuid4(),
                session_id=uuid.UUID(session_id),
                user_id=uuid.UUID(request.user_id) if request.user_id else None,
                messages=new_messages,
            )
            db.add(conv)
        await db.flush()
    except Exception as e:
        logger.warning(f"Failed to save conversation: {e}")

    return ChatResponse(
        answer=result["answer"],
        sources=result["sources"],
        session_id=session_id,
        language=result.get("language", "en"),
    )


@router.get("/conversations/{session_id}")
async def get_conversation(
    session_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get conversation history by session ID."""
    try:
        result = await db.execute(
            select(Conversation).where(
                Conversation.session_id == uuid.UUID(session_id)
            )
        )
        conv = result.scalar_one_or_none()
        if not conv:
            return {"messages": []}
        return {"messages": conv.messages or []}
    except Exception as e:
        return {"messages": [], "error": str(e)}
