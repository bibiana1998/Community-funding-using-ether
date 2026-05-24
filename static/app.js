
// ======================================= GLOBAL VARIABLES================================================
let provider, signer, contract;

const contractAddress = "0x043CF9e2c233B706799dD3EF549494C44cE3a821";

const abi = [{
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "projectId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "withdrawer",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "withdrawerType",
          "type": "string"
        }
      ],
      "name": "FundsWithdrawn",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "projectId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "creator",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "name",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "fundingGoal",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "deadline",
          "type": "uint256"
        }
      ],
      "name": "ProjectCreated",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "projectId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "contributor",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "ProjectFunded",
      "type": "event"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_projectId",
          "type": "uint256"
        }
      ],
      "name": "adminWithdrawFunds",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "contributions",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "string",
          "name": "_name",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "_description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "_fundingGoal",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_durationSeconds",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "createProject",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_projectId",
          "type": "uint256"
        }
      ],
      "name": "fundProject",
      "outputs": [],
      "stateMutability": "payable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "isIdUsed",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_id",
          "type": "uint256"
        }
      ],
      "name": "isIdUsedCall",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "projects",
      "outputs": [
        {
          "internalType": "address",
          "name": "creator",
          "type": "address"
        },
        {
          "internalType": "string",
          "name": "name",
          "type": "string"
        },
        {
          "internalType": "string",
          "name": "description",
          "type": "string"
        },
        {
          "internalType": "uint256",
          "name": "fundingGoal",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "deadline",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "amountRaised",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "funded",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "_projectId",
          "type": "uint256"
        }
      ],
      "name": "userWithdrawFunds",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }];

// ====================================== CONNECT WALLET ============================================

async function connectWallet() {
    try {
        if (!window.ethereum) {
            alert(" MetaMask not installed");
            return;
        }
        provider = new ethers.BrowserProvider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        const address = await signer.getAddress();
        document.getElementById("wallet").innerText = address;
        sessionStorage.setItem("walletAddress", address);
        contract = new ethers.Contract(contractAddress, abi, signer);
        alert(" Wallet Connected");
        loadProjects();
    } catch (err) {
        console.error(err);
        alert("Wallet connection failed: " + err.message);
    }
}

// ======================================== CREATE PROJECT =========================================

function showCreateProjectMsg(msg, success = true) {
  const el = document.getElementById('create-project-msg');
  el.innerText = msg;
  el.style.color = success ? 'lightgreen' : 'salmon';
}

// =================================== CREATE PROJECT with duplicate check ===================================

async function createProject() {
  if (!contract) {
    alert("Connect wallet first");
    return;
  }

  const id = document.getElementById("pid").value.trim();
  const name = document.getElementById("name").value.trim();
  const desc = document.getElementById("desc").value.trim();
  const goal = document.getElementById("goal").value.trim();
  const duration = document.getElementById("duration").value.trim();

  if (!id || !name || !desc || !goal || !duration) {
    showCreateProjectMsg("Fill all fields", false);
    return;
  }

  // Check duplicate project in DB via /get_projects endpoint
  try {
    const res = await fetch('/get_projects');
    const data = await res.json();

    if (data.projects.some(p => p.id == id)) {
      showCreateProjectMsg("Project ID already exists", false);
      return;
    }

    if (data.projects.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      showCreateProjectMsg("Project Name already exists", false);
      return;
    }
  } catch (e) {
    console.error("Failed to check duplicates:", e);
  }

  try {
    const tx = await contract.createProject(
      name,
      desc,
      ethers.parseEther(goal),
      duration,
      id
    );

    await tx.wait();

    // Save to DB
    await fetch('/save_project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: id,
        name: name,
        description: desc,
        goal: goal,
        creator: await signer.getAddress()
      })
    });

    showCreateProjectMsg("Project Created!");
    document.getElementById("create-project-form").reset();
    loadProjects();

  } catch (err) {
    console.error(err);
    showCreateProjectMsg("Create failed: " + err.message, false);
  }
}




// ========================================= FUND PROJECT ==========================================

async function fundProject(id) {
  try {
    if (!contract) {
      alert(" Connect wallet first");
      return;
    }

    const input = document.getElementById(`fund-${id}`);
    const amount = input ? input.value : null;

    if (!amount || amount <= 0) {
      alert("Enter valid ETH amount");
      return;
    }

    const tx = await contract.fundProject(id, {
      value: ethers.parseEther(amount)
    });

    await tx.wait();

    alert("Funded successfully!");
    loadProjects();

  } catch (err) {
    console.error(err);
    alert("Funding failed: " + err.message);
  }
}



// ============================================== ADMIN WITHDRAW ===========================================

async function withdrawAdmin(id) {
  try {
    if (!contract) {
      alert("Connect wallet first");
      return;
    }

    const tx = await contract.adminWithdrawFunds(id);
    await tx.wait();

    alert(" Admin Withdraw Successful");
    loadProjects();

  } catch (err) {
    console.error(err);
    alert("Withdraw failed: " + err.message);
  }
}


// =========================================== USER WITHDRAW ==========================================

async function withdrawUser(id) {
  try {
    if (!contract) {
      alert("Connect wallet first");
      return;
    }

    const tx = await contract.userWithdrawFunds(id);
    await tx.wait();

    alert("User Withdraw Successful");
    loadProjects();

  } catch (err) {
    console.error(err);
    alert("Withdraw failed: " + err.message);
  }
}



// =========================================LOAD PROJECTS with single display and permission checks ===============================

async function loadProjects() {
  if (!contract) return;

  try {
    const res = await fetch('/get_projects');
    const data = await res.json();

    const tbody = document.getElementById("projects-table-body");
    tbody.innerHTML = "";

    // Track IDs to avoid duplicates
    const displayedIds = new Set();
    const userAddress = (await signer.getAddress()).toLowerCase();

    for (let proj of data.projects) {
      if (displayedIds.has(proj.id)) continue; // skip duplicates
      displayedIds.add(proj.id);

      // Fetch on-chain project info
            const p = await contract.projects(proj.id);
             const userContribution = await contract.contributions(proj.id, userAddress);
             const hasFunded = userContribution > 0;
            let withdrawals = [];

                try {
                const filter = contract.filters.FundsWithdrawn(proj.id);
                const events = await contract.queryFilter(filter);

                withdrawals = events.map(e => {
                    return {
                    amount: Number(ethers.formatEther(e.args.amount)),
                    type: e.args.withdrawerType
                    };
                });

        } catch (err) {
        console.error("Error fetching withdrawals:", err);
        }
      const goal = Number(ethers.formatEther(p.fundingGoal));
      const raised = Number(ethers.formatEther(p.amountRaised));
      const deadline = new Date(Number(p.deadline) * 1000).toLocaleString();
      const now = Date.now();
      const deadlineMs = Number(p.deadline) * 1000;

      let status = "";
      if (now > deadlineMs) {
        status = "Completed";
      } else {
        status = "Active";
      }

      let withdrawText = "—";

        if (withdrawals.length > 0) {
        withdrawText = withdrawals.map(w =>
            `<span class="badge ${w.type === 'Admin' ? 'bg-danger' : 'bg-warning'}">
            ${w.amount.toFixed(2)} ETH (${w.type})
            </span>`
        ).join("<br>");
        }
      // Check if current user is project creator/admin
      const isAdmin = (p.creator.toLowerCase() === userAddress);

      // Create table row
      const tr = document.createElement("tr");

      tr.innerHTML = `
            <td>${proj.id}</td>
            <td>${proj.name}</td>
            <td>${proj.description}</td>
            <td>${goal.toFixed(2)}</td>
            <td>${raised.toFixed(2)}</td>
            <td>${deadline}</td>

            <!-- STATUS -->
            <td>
                <span class="badge ${status === 'Completed' ? 'bg-danger' : 'bg-success'}">
                ${status}
                </span>
            </td>

            <!-- FUND -->
            <td>
                <input type="number" step="0.01"
                id="fund-${proj.id}"
                class="form-control form-control-sm"
                placeholder="ETH">

                <button class="btn btn-success btn-sm mt-1 w-100"
                ${status === 'Completed' ? 'disabled' : ''}
                onclick="fundProject(${proj.id})">
                Fund
                </button>
            </td>

            <!-- USER WITHDRAW -->
            <td>
                <button class="btn btn-warning btn-sm w-100"
                ${(hasFunded && status === 'Completed') ? '' : 'disabled'} 
                onclick="withdrawUser(${proj.id})">
                Withdraw
                </button>
            </td>

            <!-- ADMIN WITHDRAW -->
            <td>
                <button class="btn btn-danger btn-sm w-100"
                ${(isAdmin && status === 'Completed') ? '' : 'disabled'}
                onclick="withdrawAdmin(${proj.id})">
                Admin Withdraw
                </button>
            </td>
            <td>${withdrawText}</td>
            `;
      tbody.appendChild(tr);
    }

  } catch (err) {
    console.error(err);
    alert("Failed to load projects");
  }
}


// ==================== GLOBAL EXPOSURE (CRITICAL) ==============================================

window.connectWallet = connectWallet;
window.createProject = createProject;
window.fundProject = fundProject;
window.withdrawAdmin = withdrawAdmin;
window.withdrawUser = withdrawUser;
window.loadProjects = loadProjects;


//
// ============================== AUTO DETECT WALLET =============================================

window.onload = async () => {
  if (!window.ethereum) {
    console.log("MetaMask not found");
    return;
  }

  console.log("MetaMask detected");

  const savedAddress = sessionStorage.getItem("walletAddress");

  if (savedAddress) {
    try {
      provider = new ethers.BrowserProvider(window.ethereum);
      signer = await provider.getSigner();

      const currentAddress = await signer.getAddress();

      if (currentAddress.toLowerCase() === savedAddress.toLowerCase()) {
        document.getElementById("wallet").innerText = currentAddress;

        contract = new ethers.Contract(contractAddress, abi, signer);

        console.log("Wallet auto reconnected");

        //  Load projects automatically
        loadProjects();
      } else {
        sessionStorage.removeItem("walletAddress");
      }

    } catch (err) {
      console.error("Auto reconnect failed:", err);
    }
  }
};