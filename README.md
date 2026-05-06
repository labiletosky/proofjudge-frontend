# ProofJudge Repo V2

ProofJudge Repo V2 is a GenLayer MVP for reviewing GitHub repositories with AI-based judgment.

## What it does
- fetches a public GitHub repository page
- evaluates it against human-readable rules
- returns:
  - approval decision
  - score
  - short reason

## Built with
- GenLayer intelligent contract
- simple frontend for wallet connect and contract interaction
- GitHub repo used as test input

## Contract
The GenLayer contract code is included in this repo as:

`ProofJudgeRepoV2.py`

## Frontend
Frontend files are inside:

`src/main.js`  
`src/style.css`

## Test used
Repository tested:

`https://github.com/labiletosky/football-prediction-v31`

## Example result
- Approved: yes
- Score: 7
- Reason: identified it as a real small web project with useful structure

## Notes
This is an early MVP / builder demo built for GenLayer.