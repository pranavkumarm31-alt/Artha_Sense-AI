import sys, uuid, asyncio
sys.path.insert(0, 'python-service')
from app.research_assistant import answer_research_question

queries = [
    "Which IIP industrial sectors (mining, manufacturing, electricity) are accelerating or slowing?",
    "What is CPI inflation?",
    "What is quantum computing?",
    "What is the latest RBI repo rate?",
    "What is India's GDP growth rate?",
]

async def run_all():
    owner = uuid.uuid4()
    for q in queries:
        print("=" * 60)
        print("USER:", q)
        print("-" * 60)
        res = await answer_research_question(owner_id=owner, question=q, conversation_id=None)
        print("ASSISTANT:")
        print(res["answer"])
        print("CITATIONS:", [c["id"] for c in res["citations"]])
        print("=" * 60)
        print()

asyncio.run(run_all())
