import "./style.css";
import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";

const CONTRACT_ADDRESS = "0x1af0C97589a328eA01E0d97ABaC51799e2b87D94";

const readAccount = createAccount();

const readClient = createClient({
  chain: studionet,
  account: readAccount,
});

let walletAddress = null;
let writeClient = null;

document.querySelector("#app").innerHTML = `
  <div class="container">
    <h1>ProofJudge Frontend</h1>
    <p class="sub">Judge a GitHub repo with GenLayer</p>

    <div class="card">
      <label>Wallet</label>
      <button id="connectBtn">Connect Wallet</button>
      <p id="walletStatus">Wallet: not connected</p>
    </div>

    <div class="card">
      <label>Get Review</label>
      <button id="getReviewBtn">Get Review</button>
      <pre id="reviewOutput">Review will show here...</pre>
    </div>

    <div class="card">
      <label>Judge Repo</label>
      <button id="judgeBtn">Judge Repo</button>
      <p id="judgeStatus">Status: idle</p>
    </div>
  </div>
`;

async function connectWallet() {
  try {
    if (!window.ethereum) {
      document.getElementById("walletStatus").textContent =
        "Wallet: MetaMask not found";
      return;
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    walletAddress = accounts[0];

    writeClient = createClient({
      chain: studionet,
      account: walletAddress,
    });

    await writeClient.connect("studionet");

    document.getElementById("walletStatus").textContent =
      `Wallet: ${walletAddress}`;
  } catch (err) {
    document.getElementById("walletStatus").textContent =
      `Wallet error: ${err.message}`;
  }
}

async function getReview() {
  try {
    const result = await readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_review",
      args: [],
    });

    document.getElementById("reviewOutput").textContent = String(result);
  } catch (err) {
    document.getElementById("reviewOutput").textContent =
      `Read error: ${err.message}`;
  }
}

async function judgeRepo() {
  try {
    if (!window.ethereum) {
      document.getElementById("judgeStatus").textContent =
        "Status: MetaMask not found";
      return;
    }

    if (!walletAddress || !writeClient) {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      walletAddress = accounts[0];

      writeClient = createClient({
        chain: studionet,
        account: walletAddress,
      });

      await writeClient.connect("studionet");

      document.getElementById("walletStatus").textContent =
        `Wallet: ${walletAddress}`;
    }

    document.getElementById("judgeStatus").textContent =
      "Status: sending transaction...";

    const txHash = await writeClient.writeContract({
      address: CONTRACT_ADDRESS,
      functionName: "judge_repo",
      args: [],
      value: 0,
    });

    document.getElementById("judgeStatus").textContent =
      `Status: tx sent ${txHash}`;

    await writeClient.waitForTransactionReceipt({
      hash: txHash,
      status: "FINALIZED",
    });

    document.getElementById("judgeStatus").textContent =
      "Status: judge finalized successfully";
  } catch (err) {
    document.getElementById("judgeStatus").textContent =
      `Status: ${err.message}`;
  }
}

document.getElementById("connectBtn").addEventListener("click", connectWallet);
document.getElementById("getReviewBtn").addEventListener("click", getReview);
document.getElementById("judgeBtn").addEventListener("click", judgeRepo);