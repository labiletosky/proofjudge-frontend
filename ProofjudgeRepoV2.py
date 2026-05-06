# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

from genlayer import *
import typing

class ProofJudgeRepoV2(gl.Contract):
    repo_url: str
    rules: str

    judged: bool
    approved: bool
    score: i32
    reason: str
    raw_result: str

    def __init__(self, repo_url: str, rules: str):
        self.repo_url = repo_url
        self.rules = rules

        self.judged = False
        self.approved = False
        self.score = i32(0)
        self.reason = "Not judged yet"
        self.raw_result = "PENDING"

    @gl.public.view
    def get_review(self) -> str:
        return (
            f"Repo URL: {self.repo_url}\n"
            f"Rules: {self.rules}\n"
            f"Judged: {self.judged}\n"
            f"Approved: {self.approved}\n"
            f"Score: {self.score}\n"
            f"Reason: {self.reason}\n"
            f"Raw Result: {self.raw_result}"
        )

    @gl.public.write
    def judge_repo(self) -> typing.Any:
        if self.judged:
            return "Already judged"

        repo_url = self.repo_url
        rules = self.rules

        def nondet() -> str:
            response = gl.nondet.web.get(repo_url)
            page_text = response.body.decode("utf-8")

            prompt = f"""
Judge this GitHub repository submission.

Repository URL:
{repo_url}

Rules:
{rules}

Repository page content:
{page_text}

Return EXACTLY 3 lines only in this format:

APPROVED: yes or no
SCORE: number from 0 to 10
REASON: short reason

Judging guide:
- approve only if this clearly looks like a real project/repository
- reject if it looks empty, unclear, spammy, fake, or not useful
- score must be from 0 to 10
- reason must be short
"""
            result = gl.nondet.exec_prompt(prompt)

            if result is None:
                return "APPROVED: no\nSCORE: 0\nREASON: Empty model output"

            return str(result).strip()

        result = gl.eq_principle.strict_eq(nondet)
        text = str(result).strip()

        approved = False
        score = 0
        reason = "Could not parse model output"

        lines = text.split("\n")
        for line in lines:
            clean = line.strip()

            if clean.upper().startswith("APPROVED:"):
                value = clean.split(":", 1)[1].strip().lower()
                approved = value in ["yes", "true", "approved"]

            elif clean.upper().startswith("SCORE:"):
                value = clean.split(":", 1)[1].strip()
                digits = ""
                for ch in value:
                    if ch.isdigit():
                        digits += ch
                    else:
                        break
                if digits != "":
                    score = int(digits)

            elif clean.upper().startswith("REASON:"):
                reason = clean.split(":", 1)[1].strip()

        if score < 0:
            score = 0
        if score > 10:
            score = 10

        self.judged = True
        self.approved = approved
        self.score = i32(score)
        self.reason = reason
        self.raw_result = text

        return text