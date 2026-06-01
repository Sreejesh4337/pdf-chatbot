from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.vectorstores import VectorStoreRetriever

from app.config import settings
from app.models import Source

llm = ChatOpenAI(
    model="gpt-4o-mini",
    temperature=0,
    openai_api_key=settings.openai_api_key,
)

_contextualize_prompt = ChatPromptTemplate.from_messages([
    ("system",
     "Given the chat history and the latest user question, reformulate the question as a "
     "standalone question that can be understood without the history. "
     "Return only the reformulated question — do NOT answer it."),
    MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
])

_qa_prompt = ChatPromptTemplate.from_messages([
    ("system",
     "You are a helpful assistant that answers questions based on the provided PDF documents.\n\n"
     "Use the retrieved context below to answer the question. "
     "Always cite your sources by including the document name and page number like: [filename, page N].\n"
     "If the context does not contain enough information to answer, say so clearly.\n\n"
     "Context:\n{context}"),
    MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
])

_histories: dict[str, list] = {}


def _get_history(thread_id: str) -> list:
    return _histories.setdefault(thread_id, [])


def _save_turn(thread_id: str, question: str, answer: str) -> None:
    history = _histories.setdefault(thread_id, [])
    history.append(HumanMessage(content=question))
    history.append(AIMessage(content=answer))


def ask(question: str, thread_id: str, retriever: VectorStoreRetriever) -> tuple[str, list[Source]]:
    history = _get_history(thread_id)

    if history:
        rephrase_chain = _contextualize_prompt | llm | StrOutputParser()
        standalone_question = rephrase_chain.invoke({"input": question, "chat_history": history})
    else:
        standalone_question = question

    docs = retriever.invoke(standalone_question)
    context = "\n\n".join(doc.page_content for doc in docs)

    answer_chain = _qa_prompt | llm | StrOutputParser()
    answer = answer_chain.invoke({
        "input": question,
        "chat_history": history,
        "context": context,
    })

    sources = [
        Source(
            filename=doc.metadata.get("source", "unknown"),
            page=int(doc.metadata.get("page", 0)) + 1,
            content=doc.page_content,
        )
        for doc in docs
    ]

    _save_turn(thread_id, question, answer)
    return answer, sources
