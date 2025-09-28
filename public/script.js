const API_URL = "http://localhost:3000";

// 👥 User handling
// Predefined users for dropdown
const users = ["Me", "Prajwal", "Neha", "Priya"];
let currentUser = localStorage.getItem("username") || users[0];

const userSelect = document.getElementById("userSelect");
users.forEach(u => {
  const opt = document.createElement("option");
  opt.value = u;
  opt.textContent = u;
  if (u === currentUser) opt.selected = true;
  userSelect.appendChild(opt);
});
userSelect.addEventListener("change", e => {
  currentUser = e.target.value;
  localStorage.setItem("username", currentUser);
  loadMessages();
});

let anonymousMode = false;

// 👤 Toggle anonymous mode
const anonNotice = document.querySelector(".anon-notice");
document.getElementById("anonymousBtn").addEventListener("click", () => {
  anonymousMode = !anonymousMode;
  document.getElementById("anonymousBtn").style.opacity = anonymousMode ? "0.5" : "1";
  anonNotice.style.display = anonymousMode ? "block" : "none";
});

// 💬 Load messages
async function loadMessages() {
  const res = await fetch(`${API_URL}/messages`);
  const messages = await res.json();

  const chatBox = document.getElementById("chat-box");
  chatBox.innerHTML = "";

  messages.forEach(msg => {
    const wrapper = document.createElement("div");
    wrapper.classList.add("chat-message");
    wrapper.classList.add(msg.username === currentUser ? "sender" : "receiver");

    const bubble = document.createElement("div");
    bubble.classList.add("chat-bubble");

    // Display name or Anonymous
    let displayName = msg.is_anonymous ? "Anonymous" : msg.username;

    if (msg.username === currentUser && !msg.is_anonymous) {
      bubble.innerHTML = `
        ${msg.message}
        <span class="timestamp">${formatTime(msg.timestamp)}</span>
        <span class="ticks ${msg.seen ? "seen" : ""}">✔✔</span>
      `;
    } else {
      bubble.innerHTML = `
        ${displayName}: ${msg.message}
        <span class="timestamp">${formatTime(msg.timestamp)}</span>
        <span class="ticks ${msg.seen ? "seen" : ""}">✔✔</span>
      `;
    }

    wrapper.appendChild(bubble);
    chatBox.appendChild(wrapper);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

// 📤 Send message
async function sendMessage(e) {
  e.preventDefault();

  const messageInput = document.getElementById("message");
  const message = messageInput.value.trim();
  if (!message) return;

  await fetch(`${API_URL}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: currentUser,
      message,
      is_anonymous: anonymousMode ? 1 : 0
    })
  });

  messageInput.value = "";
  loadMessages();
}

// 🗑️ Clear chat
async function clearChat() {
  if (!confirm("Are you sure you want to delete all messages?")) return;
  await fetch(`${API_URL}/messages`, { method: "DELETE" });
  loadMessages();
}

// ⏰ Format time
function formatTime(datetime) {
  const date = new Date(datetime);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// 📱 Status bar clock
function updateStatusBarTime() {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const timeEl = document.getElementById("currentTime");
  if (timeEl) {
    timeEl.textContent = `${hours}:${minutes}`;
  }
}
updateStatusBarTime();
setInterval(updateStatusBarTime, 60000);

// 🔄 Event listeners & Auto-refresh
document.getElementById("sendBtn").addEventListener("click", sendMessage);
document.getElementById("clearBtn").addEventListener("click", clearChat);
setInterval(loadMessages, 3000);

// ⏳ Initial load
loadMessages();
