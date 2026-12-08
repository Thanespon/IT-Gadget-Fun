const products = [
  { id: 1, name: "เมาส์ไร้สาย RGB", price: 490, icon: "🖱️" },
  { id: 2, name: "คีย์บอร์ดกลไก", price: 1290, icon: "⌨️" },
  { id: 3, name: "หูฟังตัดเสียงรบกวน", price: 890, icon: "🎧" }
];

const STORAGE_KEY = "it-gadget-fun-hub";

function readSavedState() {
  try {
    const rawState = localStorage.getItem(STORAGE_KEY);
    if (!rawState) return {};
    const state = JSON.parse(rawState);
    return state && typeof state === "object" && !Array.isArray(state) ? state : {};
  } catch (error) {
    console.error("Could not read the saved dashboard state.", error);
    return {};
  }
}

const savedState = readSavedState();
let cart = Array.isArray(savedState.cart)
  ? savedState.cart.map(id => products.find(product => product.id === id)).filter(Boolean)
  : [];
let playerWins = 0;
let computerWins = 0;
let matchFinished = false;
let gameScore = Number.isSafeInteger(savedState.gameScore) && savedState.gameScore >= 0 ? savedState.gameScore : 0;
let surveyRating = typeof savedState.surveyRating === "string" ? savedState.surveyRating : "";
let notes = Array.isArray(savedState.notes)
  ? savedState.notes
    .filter(note => note && typeof note.text === "string")
    .map((note,index) => ({
      id: typeof note.id === "string" ? note.id : `saved-${index}`,
      text: note.text,
      createdAt: typeof note.createdAt === "string" ? note.createdAt : new Date().toISOString()
    }))
  : [];
let activityLog = Array.isArray(savedState.activityLog)
  ? savedState.activityLog
    .filter(item => item && typeof item.message === "string")
    .map(item => ({
      message: item.message,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString()
    }))
    .slice(0,30)
  : [];

const formatBaht = value => `฿${value.toLocaleString("th-TH")}`;
const formatTimestamp = value => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "เวลาไม่ถูกต้อง";
  return date.toLocaleString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

function persistAppState() {
  const state = {
    cart: cart.map(product => product.id),
    gameScore,
    surveyRating,
    notes,
    activityLog
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const status = document.querySelector("#storageStatus");
    status.textContent = "บันทึกข้อมูลในอุปกรณ์นี้โดยอัตโนมัติแล้ว";
    status.classList.remove("error");
  } catch (error) {
    console.error("Could not save the dashboard state.", error);
    const status = document.querySelector("#storageStatus");
    status.textContent = "บันทึกข้อมูลไม่สำเร็จ พื้นที่จัดเก็บในอุปกรณ์อาจไม่พร้อมใช้งาน";
    status.classList.add("error");
  }
}

function recordActivity(message) {
  activityLog.unshift({ message, createdAt: new Date().toISOString() });
  activityLog = activityLog.slice(0,30);
  renderActivity();
  persistAppState();
}

function renderNotes() {
  const noteList = document.querySelector("#noteList");
  noteList.innerHTML = "";
  notes.forEach(note => {
    const item = document.createElement("li");
    const copy = document.createElement("div");
    copy.className = "note-copy";
    const text = document.createElement("span");
    text.textContent = note.text;
    const timestamp = document.createElement("time");
    timestamp.dateTime = note.createdAt;
    timestamp.textContent = formatTimestamp(note.createdAt);
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.dataset.noteId = note.id;
    removeButton.setAttribute("aria-label", "ลบบันทึก");
    removeButton.textContent = "×";
    copy.append(text,timestamp);
    item.append(copy,removeButton);
    noteList.appendChild(item);
  });
  document.querySelector("#noteCount").textContent = `${notes.length} รายการ`;
}

function renderActivity() {
  const activityList = document.querySelector("#activityList");
  activityList.innerHTML = "";
  if (activityLog.length === 0) {
    const empty = document.createElement("li");
    empty.className = "activity-empty";
    empty.textContent = "ยังไม่มีกิจกรรม";
    activityList.appendChild(empty);
    return;
  }
  activityLog.forEach(activity => {
    const item = document.createElement("li");
    const copy = document.createElement("div");
    copy.className = "activity-copy";
    const message = document.createElement("span");
    message.textContent = activity.message;
    const timestamp = document.createElement("time");
    timestamp.dateTime = activity.createdAt;
    timestamp.textContent = formatTimestamp(activity.createdAt);
    copy.append(message,timestamp);
    item.appendChild(copy);
    activityList.appendChild(item);
  });
}

function showSuccess(message, title = "ทำรายการสำเร็จ") {
  document.querySelector("#successTitle").textContent = title;
  document.querySelector("#successMessage").textContent = message;
  document.querySelector("#successModal").hidden = false;
  document.querySelector("#successClose").focus();
}

function closeSuccess() {
  document.querySelector("#successModal").hidden = true;
}

document.querySelector("#successClose").addEventListener("click", closeSuccess);
document.querySelector("#successModal").addEventListener("click", event => {
  if (event.target.id === "successModal") closeSuccess();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeSuccess();
});

function showPage(target) {
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
  document.querySelector(`#${target}`).classList.add("active");
  document.querySelector(`.nav-link[data-target="${target}"]`).classList.add("active");
  document.querySelector(".welcome-panel").classList.toggle("compact");
}

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => showPage(link.dataset.target));
});
document.querySelector("#homeButton").addEventListener("click", () => showPage("shop"));

// Function 1: Enter the hub after collecting the visitor's name.
document.querySelector("#entryForm").addEventListener("submit", event => {
  event.preventDefault();
  const nameInput = document.querySelector("#entryName");
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.style.borderColor = "#db5b69";
    document.querySelector("#entryError").textContent = "กรุณากรอกชื่อก่อนเข้าสู่เว็บไซต์";
    nameInput.focus();
    return;
  }
  nameInput.style.borderColor = "#24a47b";
  document.querySelector("#entryError").textContent = "";
  document.querySelector("#welcomeTitle").textContent = `ยินดีต้อนรับ คุณ${name}`;
  document.querySelector("#welcomeText").textContent = "สนุกกับการช้อปปิ้ง เกม และรับฟังความคิดเห็นของคุณ";
  document.querySelector("#welcomePanel").classList.add("personalized");
  document.querySelector("#entryScreen").hidden = true;
  document.querySelector("#hubShell").hidden = false;
  recordActivity(`เข้าสู่เว็บท่าในชื่อ ${name}`);
  showSuccess(`เข้าสู่เว็บท่าเรียบร้อยแล้ว ยินดีต้อนรับคุณ${name}`, "ยินดีต้อนรับ");
});

// Function 2: Interactive shop
const productGrid = document.querySelector("#productGrid");
products.forEach(product => {
  const card = document.createElement("article");
  card.className = "product-card";
  card.innerHTML = `
    <div class="product-icon">${product.icon}</div>
    <h3>${product.name}</h3>
    <div class="price">${formatBaht(product.price)}</div>
    <button type="button" data-add="${product.id}">เพิ่มลงตะกร้า</button>
  `;
  productGrid.appendChild(card);
});

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find(item => item.id === Number(button.dataset.add));
  cart.push(product);
  renderCart();
  recordActivity(`เพิ่ม${product.name}ลงในตะกร้า`);
  showSuccess(`เพิ่ม${product.name}ลงในตะกร้าแล้ว`);
});

function renderCart() {
  const cartItems = document.querySelector("#cartItems");
  cartItems.innerHTML = "";
  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "ยังไม่มีสินค้าในตะกร้า";
    cartItems.appendChild(empty);
  } else {
    cart.forEach((product,index) => {
      const item = document.createElement("div");
      item.className = "cart-item";
      item.innerHTML = `<span>${product.name}</span><strong>${formatBaht(product.price)}</strong><button type="button" data-remove="${index}" aria-label="ลบสินค้า">×</button>`;
      cartItems.appendChild(item);
    });
  }
  const total = cart.reduce((sum,product) => sum + product.price,0);
  document.querySelector("#cartCount").textContent = cart.length;
  document.querySelector("#cartTotal").textContent = formatBaht(total);
  document.querySelector("#dashCart").textContent = cart.length;
  document.querySelector("#dashSales").textContent = formatBaht(total);
}

document.querySelector("#cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const [removedProduct] = cart.splice(Number(button.dataset.remove),1);
  renderCart();
  recordActivity(`นำ${removedProduct.name}ออกจากตะกร้า`);
});

// Function 3: Rock-paper-scissors match against the computer.
const rpsMoves = {
  rock: { label: "ค้อน", icon: "✊" },
  paper: { label: "กระดาษ", icon: "✋" },
  scissors: { label: "กรรไกร", icon: "✌️" }
};
const rpsMoveKeys = Object.keys(rpsMoves);
let computerMovePool = [];
let lastComputerMove = null;

function shuffleComputerMoves() {
  computerMovePool = [...rpsMoveKeys];
  for (let index = computerMovePool.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [computerMovePool[index],computerMovePool[randomIndex]] = [computerMovePool[randomIndex],computerMovePool[index]];
  }
  if (computerMovePool.length > 1 && computerMovePool[computerMovePool.length - 1] === lastComputerMove) {
    [computerMovePool[computerMovePool.length - 1],computerMovePool[0]] = [computerMovePool[0],computerMovePool[computerMovePool.length - 1]];
  }
}

function nextComputerMove() {
  if (computerMovePool.length === 0) shuffleComputerMoves();
  lastComputerMove = computerMovePool.pop();
  return lastComputerMove;
}

function resetRpsMatch() {
  playerWins = 0;
  computerWins = 0;
  matchFinished = false;
  lastComputerMove = null;
  shuffleComputerMoves();
  document.querySelector("#playerWins").textContent = "0";
  document.querySelector("#computerWins").textContent = "0";
  document.querySelector("#playerHand").textContent = "?";
  document.querySelector("#computerHand").textContent = "?";
  document.querySelector("#rpsResult").textContent = "พร้อมแล้ว เลือกอาวุธของคุณ!";
  document.querySelector("#rpsReset").hidden = true;
  document.querySelectorAll("#rpsChoices button").forEach(button => button.disabled = false);
  document.querySelector("#dashScore").textContent = gameScore;
}

document.querySelector("#rpsChoices").addEventListener("click", event => {
  const button = event.target.closest("[data-choice]");
  if (!button || matchFinished) return;

  const playerMove = button.dataset.choice;
  const computerMove = nextComputerMove();
  document.querySelector("#playerHand").textContent = rpsMoves[playerMove].icon;
  document.querySelector("#computerHand").textContent = rpsMoves[computerMove].icon;

  if (playerMove === computerMove) {
    document.querySelector("#rpsResult").textContent = "เสมอกัน! ลองอีกครั้ง";
  } else if (
    (playerMove === "rock" && computerMove === "scissors") ||
    (playerMove === "paper" && computerMove === "rock") ||
    (playerMove === "scissors" && computerMove === "paper")
  ) {
    playerWins++;
    gameScore++;
    document.querySelector("#rpsResult").textContent = `คุณชนะรอบนี้ — ${rpsMoves[playerMove].label}ชนะ${rpsMoves[computerMove].label}`;
  } else {
    computerWins++;
    document.querySelector("#rpsResult").textContent = `คอมพิวเตอร์ชนะรอบนี้ — ${rpsMoves[computerMove].label}ชนะ${rpsMoves[playerMove].label}`;
  }

  document.querySelector("#playerWins").textContent = playerWins;
  document.querySelector("#computerWins").textContent = computerWins;
  document.querySelector("#dashScore").textContent = gameScore;
  recordActivity(`เป่ายิ้งฉุบ: คุณ ${rpsMoves[playerMove].label}, คอมพิวเตอร์ ${rpsMoves[computerMove].label}`);

  if (playerWins === 3 || computerWins === 3) {
    matchFinished = true;
    document.querySelectorAll("#rpsChoices button").forEach(choice => choice.disabled = true);
    document.querySelector("#rpsReset").hidden = false;
    const playerWon = playerWins === 3;
    document.querySelector("#rpsResult").textContent = playerWon ? "คุณชนะการแข่งขัน! 🎉" : "คอมพิวเตอร์ชนะการแข่งขัน";
    recordActivity(playerWon ? "ชนะการแข่งขันเป่ายิ้งฉุบ" : "แพ้การแข่งขันเป่ายิ้งฉุบ");
    showSuccess(
      playerWon ? "ยอดเยี่ยม! คุณชนะการแข่งขันเป่ายิ้งฉุบ" : "ครั้งนี้คอมพิวเตอร์เป็นฝ่ายชนะ ลองใหม่อีกครั้งได้เลย",
      "จบการแข่งขัน"
    );
  }
});

document.querySelector("#rpsReset").addEventListener("click", resetRpsMatch);

// Function 4: Survey validation
const surveyForm = document.querySelector("#surveyForm");
surveyForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#fullName");
  const email = document.querySelector("#email");
  const rating = document.querySelector('input[name="rating"]:checked');
  const message = document.querySelector("#formMessage");
  [name,email].forEach(input => input.style.borderColor = "#e7e9f1");

  if (!name.value.trim()) {
    name.style.borderColor = "#db5b69";
    message.textContent = "กรุณากรอกชื่อ–นามสกุล";
    name.focus();
    return;
  }
  if (!email.value.includes("@") || !email.value.includes(".")) {
    email.style.borderColor = "#db5b69";
    message.textContent = "กรุณากรอกอีเมลให้ถูกต้อง";
    email.focus();
    return;
  }
  if (!rating) {
    message.textContent = "กรุณาเลือกระดับความพึงพอใจ";
    return;
  }
  message.style.color = "#24a47b";
  message.textContent = "ส่งแบบสอบถามเรียบร้อย ขอบคุณสำหรับความคิดเห็น";
  surveyRating = rating.value;
  document.querySelector("#dashSurvey").textContent = surveyRating;
  surveyForm.reset();
  recordActivity(`ส่งแบบสอบถามความพึงพอใจ: ${surveyRating}`);
  showSuccess("ส่งแบบสอบถามเรียบร้อยแล้ว ขอบคุณที่ร่วมแบ่งปันความคิดเห็น");
});

// Function 5: Live notes dashboard
const noteForm = document.querySelector("#noteForm");
const noteList = document.querySelector("#noteList");
const noteInput = document.querySelector("#noteInput");
const noteCharCount = document.querySelector("#noteCharCount");

function updateNoteCharacterCount() {
  const count = noteInput.value.length;
  noteCharCount.textContent = `พิมพ์ไปแล้ว: ${count} / 200 ตัวอักษร`;
  noteCharCount.classList.toggle("over-limit", count > 200);
}

noteInput.addEventListener("input", updateNoteCharacterCount);
noteForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = noteInput.value.trim();
  if (!text) return;
  const note = { id: `${Date.now()}-${notes.length}-${Math.random().toString(36).slice(2)}`, text, createdAt: new Date().toISOString() };
  notes.unshift(note);
  noteInput.value = "";
  updateNoteCharacterCount();
  renderNotes();
  recordActivity(`เพิ่มบันทึก: ${text}`);
  showSuccess("เพิ่มบันทึกลงในสมุดบันทึกแล้ว");
});

noteList.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || !button.dataset.noteId) return;
  const index = notes.findIndex(note => note.id === button.dataset.noteId);
  if (index < 0) return;
  const [removedNote] = notes.splice(index,1);
  renderNotes();
  recordActivity(`ลบบันทึก: ${removedNote.text}`);
  showSuccess("ลบบันทึกเรียบร้อยแล้ว");
});

document.querySelector("#dashScore").textContent = gameScore;
document.querySelector("#dashSurvey").textContent = surveyRating || "-";
renderCart();
renderNotes();
renderActivity();
