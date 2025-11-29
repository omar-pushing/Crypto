// ============================================
// CIPHERVAULT - COMPLETE JAVASCRIPT
// Flask API Integration Ready
// ============================================

// --- CONFIGURATION ---
const API_BASE_URL = ""; // Change this to your Flask API URL
const GEMINI_API_KEY = "AIzaSyBpw_1iKnqR0mQuU_HVS0uS6Tf-zWtDeTc";

// --- GLOBAL STATE ---
let activeTab = "home";
let activeCipher = "caesar";
let activeChallengeId = null;
let userScore = 0;
let lastLevelCompleted = "None";
let chatMessages = [
  {
    role: "assistant",
    content:
      "Hi! I'm your crypto assistant. Ask me anything about ciphers, encryption, or help decrypting a message!",
  },
];
let isTyping = false;
//flashcards 
let activeFlashcardIndex = 0;
let isFlashcardFlipped = false;
//flashcards 
let freqChartInstance = null;
// --- CIPHER DATA ---
const CIPHERS = [
  {
    id: "caesar",
    name: "Caesar Cipher",
    category: "Classical",
    difficulty: "Beginner",
    math: "E(x) = (x + n) mod 26",
    description: "A fixed letter shift.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=Caesar+Shift+Visual",
  },
  {
    id: "substitution",
    name: "Substitution Cipher",
    category: "Classical",
    difficulty: "Beginner",
    math: "E(x) = Map(x)",
    description: "One-to-one letter mapping.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=Substitution+Key+Table",
  },
  {
    id: "vigenere",
    name: "Vigenère Cipher",
    category: "Classical",
    difficulty: "Beginner",
    math: "E(x_i) = (x_i + k_i) mod 26",
    description: "Multiple Caesar shifts determined by a repeating keyword.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=Vigenere+Square+Map",
  },
  {
    id: "hill",
    name: "Hill Cipher",
    category: "Classical",
    difficulty: "Beginner",
    math: "C = KP mod 26",
    description: "Uses matrix multiplication for encryption.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=Hill+Matrix+Math",
  },
  {
    id: "otp",
    name: "One-Time Pad (OTP)",
    category: "Classical",
    difficulty: "Intermediate",
    math: "C = (P + K_i) mod 26",
    description:
      "Perfect secrecy using addition modulo 26, key must match message length.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=OTP+Modular+Math",
  },
  {
    id: "des",
    name: "DES",
    category: "Modern",
    difficulty: "Intermediate",
    math: "16-Round Feistel Network",
    description: "A legacy 64-bit block cipher structure.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=DES+Feistel+Network",
  },
  {
    id: "3des",
    name: "Triple DES (3DES)",
    category: "Modern",
    difficulty: "Intermediate",
    math: "E(K₃, D(K₂, E(K₁, P)))",
    description: "Applies DES three times for increased security.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=3DES+Encrypt-Decrypt-Encrypt",
  },
  {
    id: "present",
    name: "PRESENT",
    category: "Modern",
    difficulty: "Advanced",
    math: "31-Round SP-Network",
    description: "A lightweight 64-bit block cipher.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=PRESENT+SP+Network",
  },
  {
    id: "aes",
    name: "Advanced Encryption Standard (AES)",
    category: "Modern",
    difficulty: "Advanced",
    math: "Operations over GF(2⁸)",
    description: "The current standard 128-bit block cipher.",
    imageUrl: "https://placehold.co/400x150/1e293b/a5f3fc?text=AES+State+Array",
  },
  {
    id: "securehash",
    name: "Secure Hash (SHA-256)",
    category: "Hash",
    difficulty: "Advanced",
    math: "Bitwise Ops + Modular Addition",
    description: "A one-way function producing a fixed-size digest.",
    imageUrl:
      "https://placehold.co/400x150/1e293b/a5f3fc?text=SHA256+Avalanche+Effect",
  },
];

//flashcards 

const FLASHCARDS = [
  // 1. Caesar
  {
    id: 1,
    category: "Caesar Cipher",
    question: "What is a Caesar Cipher?",
    answer: "A monoalphabetic substitution cipher that shifts each letter by a fixed number of positions down the alphabet."
  },
  {
    id: 2,
    category: "Caesar Cipher",
    question: "What is the encryption formula for a Caesar Cipher?",
    answer: "E(x) = (x + n) mod 26, where 'x' is the letter's position and 'n' is the shift."
  },
  
  // 2. Substitution
  {
    id: 3,
    category: "Substitution Cipher",
    question: "What is a Simple Substitution Cipher?",
    answer: "A cipher where each letter of the plaintext is replaced by a corresponding, but different, letter based on a fixed key (a jumbled alphabet)."
  },
  {
    id: 4,
    category: "Substitution Cipher",
    question: "How is a Substitution key different from a Caesar key?",
    answer: "A Caesar key is one number (the shift), while a Substitution key is a 26-letter string representing the entire jumbled alphabet."
  },

  // 3. Vigenère
  {
    id: 5,
    category: "Vigenère Cipher",
    question: "What is a Vigenère Cipher?",
    answer: "A polyalphabetic substitution cipher that uses a repeating keyword to determine the shift for each letter."
  },
  {
    id: 6,
    category: "Vigenère Cipher",
    question: "Why is Vigenère stronger than Caesar?",
    answer: "It uses multiple shifts (one for each letter in the key), which hides letter frequencies and protects against simple frequency analysis."
  },

  // 4. Hill
  {
    id: 7,
    category: "Hill Cipher",
    question: "What is a Hill Cipher?",
    answer: "A polyalphabetic cipher that encrypts blocks of letters (digraphs, trigraphs) at a time using matrix multiplication."
  },
  {
    id: 8,
    category: "Hill Cipher",
    question: "What mathematical operation is required to decrypt a Hill Cipher?",
    answer: "Matrix Inversion. The decryption key is the inverse of the encryption matrix, calculated modulo 26."
  },

  // 5. One-Time Pad (OTP)
  {
    id: 9,
    category: "One-Time Pad (OTP)",
    question: "What is a One-Time Pad (OTP)?",
    answer: "An encryption technique that combines plaintext with a random key. It is theoretically unbreakable if used correctly."
  },
  {
    id: 10,
    category: "One-Time Pad (OTP)",
    question: "What are the 3 strict rules for an OTP to be secure?",
    answer: "The key must be: (1) truly random, (2) at least as long as the message, and (3) never, ever reused."
  },

  // 6. DES
  {
    id: 11,
    category: "DES",
    question: "What is DES (Data Encryption Standard)?",
    answer: "A symmetric-key block cipher with a 64-bit block size and a 56-bit key. It is now considered insecure due to its small key size."
  },
  {
    id: 12,
    category: "DES",
    question: "What is the core structure of DES called?",
    answer: "A 16-round Feistel Network. This structure splits the data block into two halves and applies operations in rounds."
  },

  // 7. 3DES (Triple DES)
  {
    id: 13,
    category: "3DES (Triple DES)",
    question: "How does 3DES work?",
    answer: "It applies the DES algorithm three times to each data block (Encrypt-Decrypt-Encrypt) using two or three different keys."
  },
  {
    id: 14,
    category: "3DES (Triple DES)",
    question: "Why was 3DES created?",
    answer: "To extend the life of DES by drastically increasing the key length (to 112 or 168 bits), making it resistant to brute-force attacks."
  },

  // 8. PRESENT
  {
    id: 15,
    category: "PRESENT",
    question: "What is the PRESENT cipher designed for?",
    answer: "It's a 'lightweight' block cipher designed for resource-constrained devices like RFID tags, IoT sensors, and smart cards."
  },
  {
    id: 16,
    category: "PRESENT",
    question: "What is the structure of PRESENT?",
    answer: "A 31-round SP-Network (Substitution-Permutation Network). It has a 64-bit block size and supports 80-bit or 128-bit keys."
  },

  // 9. AES
  {
    id: 17,
    category: "AES",
    question: "What is AES (Advanced Encryption Standard)?",
    answer: "The current symmetric-key encryption standard used worldwide by governments and corporations. It is a 128-bit block cipher."
  },
  {
    id: 18,
    category: "AES",
    question: "What are the four operations in an AES round?",
    answer: "1. SubBytes (S-box substitution) \n 2. ShiftRows (Permutation) \n 3. MixColumns (Matrix math) \n 4. AddRoundKey (XOR with key)"
  },

  // 10. Secure Hash (SHA-256)
  {
    id: 19,
    category: "Secure Hash (SHA-256)",
    question: "What is SHA-256?",
    answer: "A one-way cryptographic hash function that produces a fixed-size 256-bit (32-byte) 'digest' from any input."
  },
  {
    id: 20,
    category: "Secure Hash (SHA-256)",
    question: "What does 'one-way' mean for a hash function?",
    answer: "It is easy to compute the hash from the input, but it is computationally infeasible to find the original input just by looking at the hash."
  }
];
//flashcards 


const CHALLENGES = [
  {
    id: "c1",
    title: "Caesar's Message",
    difficulty: "Easy",
    points: 100,
    cipher: "caesar",
    encrypted: "QEB NRFZH YOLTK CLU GRJMP LSBO QEB IXWV ALD",
    solution: "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG",
    solutionKey: "3",
    category: "Fundamental Decryption",
    hint: "This is a Caesar shift. Try finding the shift using frequency analysis.",
  },
  {
    id: "c2",
    title: "Hidden Secret",
    difficulty: "Medium",
    points: 250,
    cipher: "vigenere",
    encrypted: "LXFOPV XARNJ",
    solution: "ATTACK TODAY",
    solutionKey: "LEMON",
    category: "Fundamental Decryption",
    hint: "A repeating keyword is used. If you know the key length, you can break it down into Caesar shifts.",
  },
  {
    id: "c5",
    title: "Cryptanalysis: The Analyst",
    difficulty: "Medium",
    points: 300,
    cipher: "substitution",
    encrypted: "YZQZJ QYZS YJQ YZQZJ",
    solution: "ATTACK TODAY THE ATTACK",
    solutionKey: "ZYXWVUTSRQPONMLKJIHGFEDCBA",
    category: "Cryptanalysis & Key Derivation",
    hint: "This is a Substitution Cipher. Start with the most frequent letter ('Z') and map it to 'E'.",
  },
  {
    id: "c3",
    title: "Military Code (Hill)",
    difficulty: "Hard",
    points: 500,
    cipher: "hill",
    encrypted: "ZYXWV UTSRQ",
    solution: "NEED HELP NOW",
    solutionKey: "[[1,2],[3,5]]",
    category: "Cryptanalysis & Key Derivation",
    hint: "This requires knowledge of 2x2 Matrix Inversion modulo 26.",
  },
  {
    id: "c7",
    title: "Hash Integrity Check",
    difficulty: "Medium",
    points: 400,
    cipher: "securehash",
    encrypted: "Target Hash: 8A2B53F60000...",
    solution: "Secret_Project_X-01_Complete",
    solutionKey: "8A2B53F60000...",
    category: "Modern & Integrity",
    hint: "Enter the precise plaintext that generates the target hash.",
  },
  {
    id: "c4",
    title: "Modern Blockade (AES)",
    difficulty: "Advanced",
    points: 1000,
    cipher: "aes",
    encrypted: "ABCDE FGHIJ",
    solution: "TOP SECRET",
    solutionKey: "0x123456789ABCDEF0123456789ABCDEF",
    category: "Modern & Integrity",
    hint: "The key is a long hexadecimal string.",
  },
];

// --- DOM ELEMENTS ---
const elements = {
  // Navigation
  menuToggle: document.getElementById("menuToggle"),
  sidebar: document.getElementById("sidebar"),
  sidebarClose: document.getElementById("sidebarClose"),
  navButtons: document.querySelectorAll(".nav-btn, .nav-btn-mobile"),

  // Tabs
  tabs: {
    home: document.getElementById("homeTab"),
    tools: document.getElementById("toolsTab"),
    challenges: document.getElementById("challengesTab"),
    learn: document.getElementById("learnTab"),
  },

  // Hero buttons
  heroTools: document.getElementById("heroTools"),
  heroChat: document.getElementById("heroChat"),

  // Cipher grid
  ciphersGrid: document.getElementById("ciphersGrid"),

  // Tools
  cipherButtons: document.getElementById("cipherButtons"),
  cipherTool: document.getElementById("cipherTool"),

  // Challenges
  challengesList: document.getElementById("challengesList"),
  challengeInterface: document.getElementById("challengeInterface"),

  // Chat
  chatWindow: document.getElementById("chatWindow"),
  chatToggle: document.getElementById("chatToggle"),
  chatClose: document.getElementById("chatClose"),
  chatMessages: document.getElementById("chatMessages"),
  chatInput: document.getElementById("chatInput"),
  chatSend: document.getElementById("chatSend"),
};

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  initializeEventListeners();
  renderHomePage();
  renderCipherButtons();
  renderChallenges();
});

// --- EVENT LISTENERS ---
function initializeEventListeners() {
  // Mobile menu
  elements.menuToggle?.addEventListener("click", () => {
    elements.sidebar.classList.remove("hidden");
  });

  elements.sidebarClose?.addEventListener("click", () => {
    elements.sidebar.classList.add("hidden");
  });

  elements.sidebar?.addEventListener("click", (e) => {
    if (e.target === elements.sidebar) {
      elements.sidebar.classList.add("hidden");
    }
  });

  // Navigation
  elements.navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      switchTab(tab);
      elements.sidebar.classList.add("hidden");
    });
  });

  // Hero buttons
  elements.heroTools?.addEventListener("click", () => switchTab("tools"));
  elements.heroChat?.addEventListener("click", () => toggleChat(true));

  // Chat
  elements.chatToggle?.addEventListener("click", () => toggleChat(true));
  elements.chatClose?.addEventListener("click", () => toggleChat(false));
  elements.chatSend?.addEventListener("click", handleChatSend);
  elements.chatInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleChatSend();
  });
}

// --- TAB SWITCHING ---
function switchTab(tab) {
  activeTab = tab;

  // 1. Update tab content visibility
  Object.keys(elements.tabs).forEach((key) => {
    if (elements.tabs[key]) {
        elements.tabs[key].classList.toggle("active", key === tab);
    }
  });

  // 2. Update nav button states
  elements.navButtons.forEach((btn) => {
    const btnTab = btn.getAttribute("data-tab");
    btn.classList.toggle("active", btnTab === tab);
  });

  // 3. NEW: HIDE CHAT IF NOT ON HOME
  const chatButton = document.getElementById("chatToggle");
  const chatWindow = document.getElementById("chatWindow");

  if (tab === "home") {
      // We are on Home: Show the button
      if(chatButton) chatButton.classList.remove("hidden");
  } else {
      // We are NOT on Home: Hide the button AND the window
      if(chatButton) chatButton.classList.add("hidden");
      if(chatWindow) chatWindow.classList.add("hidden");
  }

  // 4. Render content based on tab
  if (tab === "tools") {
    updateCipherButtonStyles();
    renderCipherTool();
  } else if (tab === "challenges") {
    renderChallenges();
  } else if (tab === "learn") {
    renderLearnPage();
  }
}

// --- HOME PAGE RENDERING ---
function renderHomePage() {
  if (!elements.ciphersGrid) return;

  elements.ciphersGrid.innerHTML = CIPHERS.map(
    (cipher) => `
        <div class="cipher-card" data-cipher="${cipher.id}">
            <div class="cipher-card-header">
                <h4>${cipher.name}</h4>
                <span class="difficulty-badge difficulty-${cipher.difficulty.toLowerCase()}">
                    ${cipher.difficulty}
                </span>
            </div>
            <p>${cipher.description}</p>
        </div>
    `
  ).join("");

  // Add click handlers
  document.querySelectorAll(".cipher-card").forEach((card) => {
    card.addEventListener("click", () => {
      const cipherId = card.getAttribute("data-cipher");
      activeCipher = cipherId;
      switchTab("tools");
    });
  });
}

// --- CIPHER TOOL RENDERING ---

/**
 * Updates the 'active' class on cipher buttons without re-rendering the whole toolbar.
 * This fixes the sticky highlight bug.
 */
function updateCipherButtonStyles() {
    // 1. Remove 'active' class from ALL buttons
    document.querySelectorAll(".cipher-btn").forEach((btn) => {
        btn.classList.remove("active");
    });

    // 2. Add 'active' class to the CURRENTLY selected cipher button
    const newActiveBtn = document.querySelector(
        // Selects the button with the matching data-cipher attribute
        `.cipher-btn[data-cipher="${activeCipher}"]`
    );
    if (newActiveBtn) {
        newActiveBtn.classList.add("active");
    }
}

function renderCipherButtons() {
  if (!elements.cipherButtons) return;

  elements.cipherButtons.innerHTML = CIPHERS.map(
    (cipher) => `
        <button class="cipher-btn ${
          cipher.id === activeCipher ? "active" : ""
        }" 
                data-cipher="${cipher.id}">
            ${cipher.name}
        </button>
    `
  ).join("");

  // Add click handlers
  document.querySelectorAll(".cipher-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cipherId = btn.getAttribute("data-cipher");
      activeCipher = cipherId;
      updateCipherButtonStyles(); // Calls the new function to clean the highlights
      renderCipherTool();
      
    });
  });
}

function renderCipherTool() {
  const cipher = CIPHERS.find((c) => c.id === activeCipher);
  if (!cipher || !elements.cipherTool) return;

  const isHash = activeCipher === "securehash";
  // Check if this cipher needs frequency analysis
  const showFreq = RELEVANT_CIPHERS_FOR_FREQ.includes(activeCipher);

  // 1. Destroy existing chart if switching tools to prevent memory leaks
  if (freqChartInstance) {
      freqChartInstance.destroy();
      freqChartInstance = null;
  }

  // 2. Render main tool interface
  let htmlContent = `
        <div class="tool-section">
            <div class="tool-header">
                <h2>${cipher.name}</h2>
                <span class="difficulty-badge difficulty-${cipher.difficulty.toLowerCase()}">
                    ${cipher.difficulty}
                </span>
            </div>
            
            <div class="tool-grid">
                <div class="input-section">
                    <h3>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                        Input Text
                    </h3>
                    <textarea id="inputText" placeholder="Enter your message..."></textarea>
                    ${getKeyInputHTML(cipher)}
                    <div class="button-group">
                        <button id="encryptBtn" class="btn-encrypt">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            </svg>
                            ${isHash ? "Generate Hash" : "Encrypt"}
                        </button>
                        <button id="decryptBtn" class="btn-decrypt" ${isHash ? "disabled" : ""}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 5 5"></path>
                            </svg>
                            Decrypt
                        </button>
                    </div>
                </div>
                
                <div class="output-section">
                    <h3>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                        Output Text
                    </h3>
                    <div id="outputText" class="output-box">Output will appear here...</div>
                    <div class="tool-buttons">
                        <button id="copyBtn" class="tool-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                            Copy
                        </button>
                        <button id="clearBtn" class="tool-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                            Clear
                        </button>
                    </div>
                </div>
                
                <div class="visualization-box">
                    <h3 class="viz-title">Cipher Information</h3>
                    <p><strong>Category:</strong> ${cipher.category}</p>
                    <p><strong>Formula:</strong> ${cipher.math}</p>
                    <p><strong>Description:</strong> ${cipher.description}</p>
                </div>
            </div>
        </div>
    `;

  // 3. Append Frequency Analysis Section IF relevant
  if (showFreq) {
      htmlContent += `
        <div class="freq-section tool-section" style="margin-top: 1.5rem;">
            <h3>Frequency Analysis</h3>
            <div class="chart-container" style="position: relative; height: 250px; width: 100%;">
                <canvas id="freqChart"></canvas>
            </div>
        </div>
      `;
  }

  // 4. Set HTML and attach listeners
  elements.cipherTool.innerHTML = htmlContent;
  attachCipherToolListeners();

  // 5. Initialize chart with empty data if showing
  if (showFreq) {
     // Small delay to ensure DOM is ready
     setTimeout(() => updateFrequencyChart(""), 50);
  }
}

function getKeyInputHTML(cipher) {
  const id = cipher.id;

  if (id === "caesar") {
    return `
            <div class="key-input-group">
                <label>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                    </svg>
                    Shift Value: <span id="shiftValue">3</span>
                </label>
                <div class="key-input-row">
                    <input type="range" id="caesarShift" min="1" max="25" value="3">
                    <button class="key-gen-btn" id="genKeyBtn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
  } else if (id === "vigenere") {
    return `
            <div class="key-input-group">
                <label>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                    </svg>
                    Keyword
                </label>
                <div class="key-input-row">
                    <input type="text" id="vigenereKey" value="CRYPTO" placeholder="Enter keyword">
                    <button class="key-gen-btn" id="genKeyBtn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
  } else if (id === "substitution") {
    return `
            <div class="key-input-group">
                <label>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                    </svg>
                    Substitution Key (26 letters)
                </label>
                <div class="key-input-row">
                    <input type="text" id="substitutionKey" value="ZYXWVUTSRQPONMLKJIHGFEDCBA" placeholder="26 unique letters" maxlength="26">
                    <button class="key-gen-btn" id="genKeyBtn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
  } else if (
    id === "otp" ||
    id === "hill" ||
    id === "des" ||
    id === "3des" ||
    id === "aes" ||
    id==="present"
  ) {
    return `
            <div class="key-input-group">
                <label>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                    </svg>
                    Encryption Key
                </label>
                <input type="text" id="cipherKey" placeholder="Enter key">
                <p class="key-info">Key requirements vary by cipher type</p>
            </div>
        `;
  }

  return "";
}

function attachCipherToolListeners() {
  const inputText = document.getElementById("inputText");
  const outputText = document.getElementById("outputText");
  const encryptBtn = document.getElementById("encryptBtn");
  const decryptBtn = document.getElementById("decryptBtn");
  const copyBtn = document.getElementById("copyBtn");
  const clearBtn = document.getElementById("clearBtn");
  const genKeyBtn = document.getElementById("genKeyBtn");

  // Encrypt button
  encryptBtn?.addEventListener("click", async () => {
    const text = inputText?.value;
    if (!text) {
      alert("Please enter text to encrypt");
      return;
    }

    const key = getCipherKey();
    await performCipherOperation("encrypt", text, key, outputText);
  });

  // Decrypt button
  decryptBtn?.addEventListener("click", async () => {
    const text = inputText?.value;
    if (!text) {
      alert("Please enter text to decrypt");
      return;
    }

    const key = getCipherKey();
    await performCipherOperation("decrypt", text, key, outputText);
  });

  // Copy button
  copyBtn?.addEventListener("click", () => {
    const text = outputText?.textContent;
    if (text && text !== "Output will appear here...") {
      navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.innerHTML = `
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        Copy
                    `;
        }, 2000);
      });
    }
  });

  // Clear button
  clearBtn?.addEventListener("click", () => {
    if (inputText) inputText.value = "";
    if (outputText) outputText.textContent = "Output will appear here...";
  });

  // Generate key button
  genKeyBtn?.addEventListener("click", () => {
    generateRandomKey();
  });

  // Caesar shift slider
  const caesarShift = document.getElementById("caesarShift");
  const shiftValue = document.getElementById("shiftValue");
  caesarShift?.addEventListener("input", (e) => {
    if (shiftValue) shiftValue.textContent = e.target.value;
  });
}

function getCipherKey() {
  const id = activeCipher;

  if (id === "caesar") {
    const shift = document.getElementById("caesarShift");
    return shift ? shift.value : "3";
  } else if (id === "vigenere") {
    const key = document.getElementById("vigenereKey");
    return key ? key.value : "CRYPTO";
  } else if (id === "substitution") {
    const key = document.getElementById("substitutionKey");
    return key ? key.value : "ZYXWVUTSRQPONMLKJIHGFEDCBA";
  } else {
    const key = document.getElementById("cipherKey");
    return key ? key.value : "";
  }
}

function generateRandomKey() {
  const id = activeCipher;

  if (id === "caesar") {
    const shift = document.getElementById("caesarShift");
    const shiftValue = document.getElementById("shiftValue");
    const random = Math.floor(Math.random() * 25) + 1;
    if (shift) shift.value = random;
    if (shiftValue) shiftValue.textContent = random;
  } else if (id === "vigenere") {
    const key = document.getElementById("vigenereKey");
    const randomKey = generateRandomString(8);
    if (key) key.value = randomKey;
  } else if (id === "substitution") {
    const key = document.getElementById("substitutionKey");
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const shuffled = alphabet.sort(() => Math.random() - 0.5).join("");
    if (key) key.value = shuffled;
  }
}

function generateRandomString(length) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// --- FLASK API INTEGRATION ---
async function performCipherOperation(operation, text, key, outputElement) {
  if (!outputElement) return;

  // Show loading state
  outputElement.classList.add("animating");
  outputElement.textContent = "Processing...";

  try {
    const endpoint = `${API_BASE_URL}/${activeCipher}${
      operation === "encrypt" ? "Encrypt" : "Decrypt"
    }`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: text,
        key: key,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Display result
    setTimeout(() => {
      outputElement.classList.remove("animating");
      
      // 1. Capture the result text so we can use it for both the box and the chart
      const resultText = data.data || data.error || "Operation completed";
      outputElement.textContent = resultText;

      // 2. NEW: Update the Frequency Chart if this cipher supports it
      if (typeof RELEVANT_CIPHERS_FOR_FREQ !== 'undefined' && RELEVANT_CIPHERS_FOR_FREQ.includes(activeCipher)) {
         updateFrequencyChart(resultText);
      }

    }, 600);
  } catch (error) {
    console.error("Cipher operation error:", error);
    setTimeout(() => {
      outputElement.classList.remove("animating");
      outputElement.textContent = `Error: ${error.message}. Make sure Flask API is running.`;
    }, 600);
  }
}

// --- CHALLENGES RENDERING ---
function renderChallenges() {
  if (!elements.challengesList) return;

  // Group challenges by category
  const grouped = CHALLENGES.reduce((acc, challenge) => {
    if (!acc[challenge.category]) {
      acc[challenge.category] = [];
    }
    acc[challenge.category].push(challenge);
    return acc;
  }, {});

  elements.challengesList.innerHTML = `
        <div class="challenges-header">
            <h2 class="section-title">Crypto Trail Challenges</h2>
            <div class="score-display">
                <p>Current Score</p>
                <p class="score-value">${userScore} pts</p>
            </div>
        </div>
        ${Object.entries(grouped)
          .map(
            ([category, challenges]) => `
            <div class="challenge-category">
                <h3 class="category-title">${category}</h3>
                <div class="challenges-grid">
                    ${challenges
                      .map(
                        (challenge) => `
                        <div class="challenge-card">
                            <div class="challenge-header">
                                <h4 class="challenge-title">${
                                  challenge.title
                                }</h4>
                                <span class="points-badge">${
                                  challenge.points
                                } pts</span>
                            </div>
                            <p class="challenge-cipher">Cipher: ${challenge.cipher.toUpperCase()}</p>
                            <div class="challenge-ciphertext">${
                              challenge.encrypted
                            }</div>
                            <div class="challenge-footer">
                                <span class="challenge-difficulty difficulty-${challenge.difficulty.toLowerCase()}">
                                    ${challenge.difficulty}
                                </span>
                                <button class="challenge-start-btn" data-challenge="${
                                  challenge.id
                                }">
                                    Start
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <polyline points="9 18 15 12 9 6"></polyline>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            </div>
        `
          )
          .join("")}
    `;

  // Add click handlers for start buttons
  document.querySelectorAll(".challenge-start-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const challengeId = btn.getAttribute("data-challenge");
      startChallenge(challengeId);
    });
  });
}

function startChallenge(challengeId) {
  activeChallengeId = challengeId;
  const challenge = CHALLENGES.find((c) => c.id === challengeId);
  if (!challenge) return;

  elements.challengesList.classList.add("hidden");
  elements.challengeInterface.classList.remove("hidden");

  elements.challengeInterface.innerHTML = `
        <div class="challenge-interface-header">
            <h2 class="challenge-interface-title">${challenge.title}</h2>
            <button class="back-btn" id="backToList">← Back to Challenges</button>
        </div>
        
        <div class="challenge-content">
            <p><strong>Ciphertext / Target:</strong></p>
            <div class="challenge-target">${challenge.encrypted}</div>
            <p class="challenge-info">Cipher Type: <strong>${challenge.cipher.toUpperCase()}</strong> | Points: <strong>${
    challenge.points
  }</strong></p>
            <div class="challenge-hint">
                💡 <strong>Hint:</strong> ${challenge.hint}
            </div>
        </div>
        
        <div class="challenge-submission">
            <h3>Submit Your Solution</h3>
            <p>Enter the ${
              challenge.cipher === "securehash" ? "plaintext" : "decryption key"
            }:</p>
            <input type="text" id="challengeInput" placeholder="${getChallengeInputPlaceholder(
              challenge
            )}" />
            <button class="submit-btn" id="submitChallenge">Submit Solution</button>
        </div>
        
        <div class="challenge-result hidden" id="challengeResult">
            <h3>Result</h3>
            <div class="result-output" id="resultOutput"></div>
            <p class="result-message" id="resultMessage"></p>
        </div>
    `;

  // Attach event listeners
  document.getElementById("backToList")?.addEventListener("click", () => {
    activeChallengeId = null;
    elements.challengesList.classList.remove("hidden");
    elements.challengeInterface.classList.add("hidden");
  });

  document.getElementById("submitChallenge")?.addEventListener("click", () => {
    handleChallengeSubmit(challenge);
  });

  document
    .getElementById("challengeInput")
    ?.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        handleChallengeSubmit(challenge);
      }
    });
}

function getChallengeInputPlaceholder(challenge) {
  if (challenge.cipher === "caesar") {
    return "Enter shift number (1-25)";
  } else if (challenge.cipher === "vigenere") {
    return "Enter keyword (e.g., LEMON)";
  } else if (challenge.cipher === "substitution") {
    return "Enter 26-letter substitution key";
  } else if (challenge.cipher === "securehash") {
    return "Enter the exact plaintext";
  } else {
    return "Enter the decryption key";
  }
}

async function handleChallengeSubmit(challenge) {
  const input = document.getElementById("challengeInput")?.value.trim();
  const resultDiv = document.getElementById("challengeResult");
  const resultOutput = document.getElementById("resultOutput");
  const resultMessage = document.getElementById("resultMessage");

  if (!input) {
    alert("Please enter a solution");
    return;
  }

  if (!resultDiv || !resultOutput || !resultMessage) return;

  resultDiv.classList.remove("hidden");
  resultOutput.textContent = "Checking...";
  resultMessage.textContent = "";

  try {
    // Call Flask API to verify the challenge
    const endpoint = `${API_BASE_URL}/verifyChallenge`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        challengeId: challenge.id,
        cipher: challenge.cipher,
        encrypted: challenge.encrypted,
        userInput: input,
        solution: challenge.solution,
        solutionKey: challenge.solutionKey,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Display result
    resultOutput.textContent = data.decryptedText || "";

    if (data.success) {
      resultMessage.className = "result-message result-success";
      resultMessage.textContent = `🎉 SUCCESS! You earned ${challenge.points} points!`;
      userScore += challenge.points;
      lastLevelCompleted = challenge.title;

      // Save to backend (optional)
      saveScore();
    } else {
      resultMessage.className = "result-message result-error";
      resultMessage.textContent =
        data.message || "❌ Incorrect solution. Try again!";
    }
  } catch (error) {
    console.error("Challenge verification error:", error);
    resultOutput.textContent = "Error occurred";
    resultMessage.className = "result-message result-error";
    resultMessage.textContent = `Error: ${error.message}. Make sure Flask API is running.`;
  }
}

async function saveScore() {
  try {
    const response = await fetch(`${API_BASE_URL}/saveScore`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        score: userScore,
        lastLevel: lastLevelCompleted,
      }),
    });

    if (response.ok) {
      console.log("Score saved successfully");
    }
  } catch (error) {
    console.error("Error saving score:", error);
  }
}

// --- CHAT FUNCTIONALITY ---
function toggleChat(open) {
  if (open) {
    elements.chatWindow.classList.remove("hidden");
    elements.chatToggle.classList.add("hidden");
    elements.chatInput?.focus();
  } else {
    elements.chatWindow.classList.add("hidden");
    elements.chatToggle.classList.remove("hidden");
  }
}

async function handleChatSend() {
  const input = elements.chatInput?.value.trim();
  if (!input || isTyping) return;

  // Add user message
  chatMessages.push({ role: "user", content: input });
  elements.chatInput.value = "";
  renderChatMessages();

  // Show typing indicator
  isTyping = true;
  renderChatMessages();

  try {
    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: input }],
            },
          ],
          systemInstruction: {
            parts: [
              {
                text: "You are CipherVault, a friendly and expert cryptography assistant...",
              },
            ],
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error("API request failed");
    }

    const data = await response.json();
    const botMessage =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm sorry, I couldn't generate a response.";

    chatMessages.push({ role: "assistant", content: botMessage });
  } catch (error) {
    console.error("Chat error:", error);
    chatMessages.push({
      role: "assistant",
      content:
        "Error: Failed to connect to the AI assistant. Please check your API key.",
    });
  } finally {
    isTyping = false;
    renderChatMessages();
  }
}

function renderChatMessages() {
  if (!elements.chatMessages) return;

  elements.chatMessages.innerHTML = chatMessages
    .map(
      (msg) => `
        <div class="chat-message ${msg.role}">
            <div class="chat-bubble ${msg.role}">
                ${msg.content}
            </div>
        </div>
    `
    )
    .join("");

  // Add typing indicator if needed
  if (isTyping) {
    elements.chatMessages.innerHTML += `
            <div class="chat-message assistant">
                <div class="chat-bubble assistant">
                    <div class="chat-typing">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;
  }

  // Scroll to bottom
  elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

//flashcards
// ... after renderChallenges ...

// === ADD THIS SECTION ===
// --- LEARN / FLASHCARD RENDERING ---
function renderLearnPage() {
    const container = elements.tabs.learn;
    if (!container) return;

    // Only render the structure if it doesn't exist yet
    if (!document.getElementById('flashcardWrapper')) {
        container.innerHTML = `
            <div class="learn-header">
                <h2 class="section-title">Crypto Knowledge Flashcards</h2>
                <p>Test your understanding of cryptographic concepts.</p>
            </div>
            <div id="flashcardWrapper" class="flashcard-wrapper">
                <div class="flashcard-scene">
                    <div class="flashcard" id="activeFlashcard">
                        <div class="flashcard-face flashcard-front">
                            <div class="card-category" id="cardCategory"></div>
                            <div class="card-content" id="cardQuestion"></div>
                            <div class="card-instruction">Click to Flip</div>
                        </div>
                        <div class="flashcard-face flashcard-back">
                            <div class="card-label">Answer:</div>
                            <div class="card-content" id="cardAnswer"></div>
                        </div>
                    </div>
                </div>
                <div class="flashcard-controls">
                    <button id="prevCard" class="nav-btn-circle">←</button>
                    <div class="card-counter" id="cardCounter">1 / ${FLASHCARDS.length}</div>
                    <button id="nextCard" class="nav-btn-circle">→</button>
                </div>
            </div>
        `;
        attachFlashcardListeners();
    }
    updateFlashcardContent();
}

function updateFlashcardContent() {
    const card = FLASHCARDS[activeFlashcardIndex];
    const flashcardEl = document.getElementById('activeFlashcard');
    
    // Reset to front face
    isFlashcardFlipped = false;
    flashcardEl.classList.remove('is-flipped');
    
    // Slight delay to allow flip animation to reset
    setTimeout(() => {
        document.getElementById('cardCategory').textContent = card.category;
        document.getElementById('cardQuestion').textContent = card.question;
        document.getElementById('cardAnswer').textContent = card.answer;
        document.getElementById('cardCounter').textContent = `${activeFlashcardIndex + 1} / ${FLASHCARDS.length}`;
    }, 150);
}

function attachFlashcardListeners() {
    const card = document.getElementById('activeFlashcard');
    const prev = document.getElementById('prevCard');
    const next = document.getElementById('nextCard');
    
    // 1. Click to Flip
    card.addEventListener('click', () => {
        isFlashcardFlipped = !isFlashcardFlipped;
        card.classList.toggle('is-flipped');
    });
    
    // 2. Mouse/Touch Navigation
    prev.addEventListener('click', () => {
        if (activeFlashcardIndex > 0) {
            activeFlashcardIndex--;
            updateFlashcardContent();
        }
    });
    
    next.addEventListener('click', () => {
        if (activeFlashcardIndex < FLASHCARDS.length - 1) {
            activeFlashcardIndex++;
            updateFlashcardContent();
        }
    });

    // 3. KEYBOARD SUPPORT (New Code)
    document.addEventListener('keydown', (e) => {
        // Safety Check: Only run this if we are actively looking at the Flashcards
        if (activeTab !== 'learn') return;
        
        // Safety Check: Don't flip cards if user is typing in the Chat
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        // Right Arrow -> Next Card
        if (e.key === 'ArrowRight') {
            if (activeFlashcardIndex < FLASHCARDS.length - 1) {
                activeFlashcardIndex++;
                updateFlashcardContent();
            }
        }
        
        // Left Arrow -> Previous Card
        else if (e.key === 'ArrowLeft') {
            if (activeFlashcardIndex > 0) {
                activeFlashcardIndex--;
                updateFlashcardContent();
            }
        }

        // Spacebar -> Flip Card (Bonus Feature)
        else if (e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault(); // Stop page from scrolling down
            isFlashcardFlipped = !isFlashcardFlipped;
            const currentCard = document.getElementById('activeFlashcard');
            if (currentCard) currentCard.classList.toggle('is-flipped');
        }
    });
}

//flashcards

// ==================================================================
// FREQUENCY ANALYSIS VISUALIZATION
// ==================================================================

const RELEVANT_CIPHERS_FOR_FREQ = ['caesar', 'vigenere', 'substitution'];

/**
 * Calculates letter frequencies % for a given text.
 */
function calculateFrequencies(text) {
    const counts = {};
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    alphabet.forEach(l => counts[l] = 0);

    if (!text) return alphabet.map(() => 0);

    // Remove non-letters and convert to uppercase
    const cleanText = text.toUpperCase().replace(/[^A-Z]/g, '');
    const total = cleanText.length;

    if (total === 0) return alphabet.map(() => 0);

    for (const char of cleanText) {
        counts[char]++;
    }

    // Return array of percentages corresponding to A-Z
    return alphabet.map(l => (counts[l] / total * 100).toFixed(1));
}

/**
 * Creates or updates the Chart.js instance.
 */
function updateFrequencyChart(text) {
    const ctxCanvas = document.getElementById('freqChart');
    if (!ctxCanvas) return; // Guard clause if element doesn't exist

    const frequencies = calculateFrequencies(text);
    const labels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    // Standard English Frequencies (approximate %) for comparison
    const englishFreq = [8.2, 1.5, 2.8, 4.3, 13, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9, 0.1, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.07];

    // If chart already exists, just update data to avoid flickering
    if (freqChartInstance) {
        freqChartInstance.data.datasets[0].data = frequencies;
        freqChartInstance.update();
    } else {
        // Create brand new chart
        const ctx = ctxCanvas.getContext('2d');
        freqChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Current Text (%)',
                        data: frequencies,
                        backgroundColor: 'rgba(45, 143, 127, 0.7)', // Your Teal color
                        borderColor: '#2d8f7f',
                        borderWidth: 1,
                        order: 2
                    },
                    {
                        label: 'Standard English (%)',
                        data: englishFreq,
                        // Lighter gray line for comparison
                        borderColor: 'rgba(148, 163, 184, 0.5)', 
                        backgroundColor: 'rgba(148, 163, 184, 0.1)',
                        type: 'line', // Overlay line chart
                        fill: true,
                        pointRadius: 0,
                        borderWidth: 2,
                        order: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 500 // Faster animation
                },
                plugins: {
                    legend: {
                        labels: { color: '#94a3b8' } // Legend text color
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#94a3b8' },
                        grid: { color: '#334155' } // Dark grid lines
                    },
                    y: {
                        beginAtZero: true,
                        max: 16, // Cap Y-axis to keep bars readable
                        ticks: { color: '#94a3b8' },
                        grid: { color: '#334155' }
                    }
                }
            }
        });
    }
}

// ==================================================================

// --- UTILITY FUNCTIONS ---
function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${
          type === "success"
            ? "#10b981"
            : type === "error"
            ? "#ef4444"
            : "#3b82f6"
        };
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;

  document.body.appendChild(notification);

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease-out";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add CSS animations
const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// --- EXPORT FOR TESTING ---
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    switchTab,
    renderCipherTool,
    performCipherOperation,
    startChallenge,
    handleChatSend,
  };
}
