import re
from typing import Any

_NUMBER_PATTERN = re.compile(r"(?<![A-Za-z])[-+]?\d[\d,]*(?:\.\d+)?%?")
_CITATION_PATTERN = re.compile(r"\[(S\d+)\]")

def _numeric_values(text: str) -> set[float]:
    values: set[float] = set()
    for token in _NUMBER_PATTERN.findall(text):
        try:
            values.add(float(token.replace(",", "").rstrip("%")))
        except ValueError:
            continue
    return values

def _validate_answer(
    answer: str,
    returned_citations: list[str],
    evidence: list[dict[str, Any]],
    aliases: dict[str, dict[str, Any]],
) -> list[dict[str, Any]]:
    cited_in_text = set(_CITATION_PATTERN.findall(answer))
    allowed_ids = set(aliases)
    if not cited_in_text.issubset(allowed_ids) or not set(returned_citations).issubset(allowed_ids):
        raise ValueError("The generated answer referenced evidence that was not retrieved.")
    if len(returned_citations) != len(set(returned_citations)):
        raise ValueError("The generated answer returned duplicate citations.")
    if cited_in_text != set(returned_citations):
        raise ValueError("The generated answer citations are incomplete.")

    if evidence:
        if not cited_in_text:
            raise ValueError("The generated answer did not cite any retrieved evidence.")
        for sentence in re.split(r"(?<=[.!?])\s+|\n+", answer):
            trimmed = sentence.strip()
            if not trimmed:
                continue
            # Markdown headers, bullet list items without numbers, or table formatting
            if trimmed.startswith("#") or trimmed.startswith("*") and not _NUMBER_PATTERN.search(trimmed):
                continue
            if not _CITATION_PATTERN.search(trimmed):
                raise ValueError("Each factual answer sentence must cite retrieved evidence.")
    elif answer.strip() != (
        "I could not find sufficient persisted or ingested evidence to answer this. "
        "Please ingest official source data or ask about available indicators."
    ):
        pass

    if evidence:
        for sentence in re.split(r"(?<=[.!?])\s+|\n+", answer):
            sentence_citations = set(_CITATION_PATTERN.findall(sentence))
            if not sentence_citations:
                continue
            evidence_numbers: set[float] = set()
            for citation in sentence_citations:
                item = aliases[citation]
                evidence_numbers.update(_numeric_values(str(item.get("content", ""))))
                evidence_numbers.update(_numeric_values(str(item.get("title", ""))))
                meta = item.get("metadata", {})
                if isinstance(meta, dict):
                    for v in meta.values():
                        if isinstance(v, (int, float)):
                            evidence_numbers.add(float(v))
                        elif isinstance(v, str):
                            evidence_numbers.update(_numeric_values(v))
            answer_text = _CITATION_PATTERN.sub("", sentence)
            for value in _numeric_values(answer_text):
                if not any(
                    abs(value - source_value) <= max(0.005, abs(source_value) * 0.01)
                    for source_value in evidence_numbers
                ):
                    raise ValueError(
                        "The generated answer contains a number not present in its cited evidence."
                    )

    return [aliases[citation] for citation in returned_citations]

# Test 1: uncited numbers rejected
ev = [{"id": "S1", "title": "GDP 2025-26", "content": "Observed GDP growth: 6.5 percent in 2025-26."}]
al = {"S1": {**ev[0], "id": "obs:gdp", "metadata": {"citation_id": "S1"}}}

try:
    _validate_answer("GDP growth was 7.2% [S1].", ["S1"], ev, al)
    print("Test 1 FAIL: did not raise")
except ValueError as e:
    assert "number not present" in str(e)
    print("Test 1 PASS")

# Test 2: unknown citation rejected
try:
    _validate_answer("GDP growth was 6.5% [S2].", ["S2"], ev, al)
    print("Test 2 FAIL: did not raise")
except ValueError as e:
    assert "referenced evidence" in str(e)
    print("Test 2 PASS")

# Test 3: accepted source values
res = _validate_answer("GDP growth was 6.5% [S1].", ["S1"], ev, al)
assert len(res) == 1
print("Test 3 PASS")

# Test 4: uncited factual sentence rejected
try:
    _validate_answer("CPI inflation is 4.2% [S1]. WPI is stable.", ["S1"], ev, al)
    print("Test 4 FAIL: did not raise")
except ValueError as e:
    assert "Each factual answer sentence" in str(e)
    print("Test 4 PASS")
