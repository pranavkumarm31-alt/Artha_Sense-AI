import sys, asyncio
sys.path.insert(0, '.')
sys.path.insert(0, 'python-service')
from scratch.test_synthesizer import synthesize_intelligent_grounded_answer
from scratch.test_validation_logic import _validate_answer
from app.retrieval_service import retrieve_evidence

items = asyncio.run(retrieve_evidence("Which IIP industrial sectors (mining, manufacturing, electricity) are accelerating or slowing?"))

aliases = {}
citations = []
llm_evidence = []
for idx, item in enumerate(items, start=1):
    cid = f"S{idx}"
    public_item = {**item, "metadata": {**item.get("metadata", {}), "citation_id": cid}}
    aliases[cid] = public_item
    citations.append(public_item)
    llm_evidence.append(public_item)

res = synthesize_intelligent_grounded_answer("Which IIP industrial sectors (mining, manufacturing, electricity) are accelerating or slowing?", llm_evidence)
print("ANSWER:\n", res["answer"])
print("CITATIONS:", res["citation_ids"])

validated = _validate_answer(res["answer"], res["citation_ids"], citations, aliases)
print("VALIDATED CITATIONS COUNT:", len(validated))
print("VALIDATION SUCCESSFUL!")
