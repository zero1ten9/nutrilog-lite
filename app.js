const FOOD_DB = [
  { name: "김밥", kcal: 170, carb: 30, protein: 6, fat: 3 },
  { name: "비빔밥", kcal: 130, carb: 22, protein: 5, fat: 3 },
  { name: "닭가슴살", kcal: 165, carb: 0, protein: 31, fat: 4 },
  { name: "삶은 달걀", kcal: 155, carb: 1, protein: 13, fat: 11 },
  { name: "바나나", kcal: 89, carb: 23, protein: 1, fat: 0 },
  { name: "사과", kcal: 52, carb: 14, protein: 0, fat: 0 },
  { name: "흰쌀밥", kcal: 130, carb: 28, protein: 2.7, fat: 0.3 },
  { name: "라면", kcal: 450, carb: 65, protein: 9, fat: 16 },
  { name: "샐러드", kcal: 35, carb: 7, protein: 2, fat: 0.5 },
  { name: "그릭요거트", kcal: 97, carb: 4, protein: 10, fat: 5 },
  { name: "아메리카노", kcal: 2, carb: 0, protein: 0, fat: 0 },
  { name: "초코우유", kcal: 78, carb: 12, protein: 3, fat: 2 }
];

const usersKey = "nutrilog-lite-users";
const currentUserKey = "nutrilog-lite-current-user";

const $ = (selector) => document.querySelector(selector);
const todayString = () => new Date().toISOString().slice(0, 10);

let authMode = "login";
let calorieChart;
let macroChart;

function getUsers() {
  return JSON.parse(localStorage.getItem(usersKey) || "{}");
}

function saveUsers(users) {
  localStorage.setItem(usersKey, JSON.stringify(users));
}

function getCurrentUserEmail() {
  return localStorage.getItem(currentUserKey);
}

function setCurrentUserEmail(email) {
  localStorage.setItem(currentUserKey, email);
}

function getUserData() {
  const email = getCurrentUserEmail();
  const users = getUsers();
  return users[email];
}

function updateUserData(nextData) {
  const email = getCurrentUserEmail();
  const users = getUsers();
  users[email] = { ...users[email], ...nextData };
  saveUsers(users);
}

function isValidPassword(password) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);
}

function calculateRecommendedCalories({ height, weight, age, goal }) {
  const base = 10 * Number(weight) + 6.25 * Number(height) - 5 * Number(age) - 161;
  let adjusted = Math.round(base * 1.35);

  if (goal === "다이어트") adjusted -= 300;
  if (goal === "증량") adjusted += 300;

  return Math.max(adjusted, 1200);
}

function setAuthMode(mode) {
  authMode = mode;
  $("#loginTab").classList.toggle("active", mode === "login");
  $("#signupTab").classList.toggle("active", mode === "signup");
  $("#profileFields").classList.toggle("hidden", mode === "login");
  $("#authSubmitBtn").textContent = mode === "login" ? "로그인" : "회원가입";
  $("#authMessage").textContent = "";
}

function handleAuth(event) {
  event.preventDefault();

  const email = $("#authEmail").value.trim().toLowerCase();
  const password = $("#authPassword").value;
  const users = getUsers();

  if (!isValidPassword(password)) {
    $("#authMessage").textContent = "비밀번호는 영문과 숫자를 포함해 8자 이상이어야 합니다.";
    return;
  }

  if (authMode === "signup") {
    if (users[email]) {
      $("#authMessage").textContent = "이미 가입된 이메일입니다.";
      return;
    }

    const height = $("#height").value;
    const weight = $("#weight").value;
    const age = $("#age").value;
    const goal = $("#goal").value;

    if (!height || !weight || !age) {
      $("#authMessage").textContent = "회원가입 시 키, 체중, 나이를 입력해주세요.";
      return;
    }

    const targetCalories = calculateRecommendedCalories({ height, weight, age, goal });

    users[email] = {
      email,
      password,
      profile: { height, weight, age, goal },
      targetCalories,
      records: []
    };

    saveUsers(users);
    setCurrentUserEmail(email);
    showApp();
    return;
  }

  if (!users[email] || users[email].password !== password) {
    $("#authMessage").textContent = "이메일 또는 비밀번호가 올바르지 않습니다.";
    return;
  }

  setCurrentUserEmail(email);
  showApp();
}

function logout() {
  localStorage.removeItem(currentUserKey);
  $("#authForm").reset();
  setAuthMode("login");
  $("#authScreen").classList.remove("hidden");
  $("#appScreen").classList.add("hidden");
}

function showApp() {
  const user = getUserData();

  $("#authScreen").classList.add("hidden");
  $("#appScreen").classList.remove("hidden");
  $("#userEmailText").textContent = user.email;
  $("#welcomeText").textContent = `${user.profile?.goal || "식단 관리"} 목표에 맞춰 오늘의 식단을 기록해보세요.`;
  $("#targetCalories").value = user.targetCalories || 2000;
  $("#date").value = todayString();

  initFoodList();
  updatePreview();
  render();
}

function loadRecords() {
  return getUserData()?.records || [];
}

function saveRecords(records) {
  updateUserData({ records });
}

function loadTarget() {
  return Number(getUserData()?.targetCalories || 2000);
}

function saveTarget(value) {
  updateUserData({ targetCalories: value });
}

function findFood(name) {
  const normalized = name.trim().toLowerCase();
  return FOOD_DB.find((food) => food.name.toLowerCase() === normalized);
}

function calculateNutrition(food, grams, customKcal) {
  const ratio = grams / 100;
  const kcalPer100 = customKcal || food?.kcal || 100;
  return {
    kcal: Math.round(kcalPer100 * ratio),
    carb: Math.round((food?.carb || 0) * ratio * 10) / 10,
    protein: Math.round((food?.protein || 0) * ratio * 10) / 10,
    fat: Math.round((food?.fat || 0) * ratio * 10) / 10
  };
}

function initFoodList() {
  const datalist = $("#foodList");
  datalist.innerHTML = FOOD_DB.map((food) => `<option value="${food.name}"></option>`).join("");
}

function updatePreview() {
  if (!getCurrentUserEmail()) return;

  const name = $("#foodName").value;
  const grams = Number($("#grams").value || 0);
  const customKcal = Number($("#customKcal").value || 0);
  const food = findFood(name);

  if (!name || grams <= 0) {
    $("#preview").textContent = "음식을 입력하면 예상 칼로리가 표시됩니다.";
    return;
  }

  const nutrition = calculateNutrition(food, grams, customKcal);
  const source = food ? "기본 음식 데이터 기준" : "직접 입력/기본값 기준";
  $("#preview").textContent =
    `${name} ${grams}g 예상: ${nutrition.kcal}kcal · 탄수화물 ${nutrition.carb}g · 단백질 ${nutrition.protein}g · 지방 ${nutrition.fat}g (${source})`;
}

function addRecord(event) {
  event.preventDefault();

  const name = $("#foodName").value.trim();
  const grams = Number($("#grams").value);
  const meal = $("#meal").value;
  const date = $("#date").value;
  const customKcal = Number($("#customKcal").value || 0);
  const food = findFood(name);

  const nutrition = calculateNutrition(food, grams, customKcal);
  const records = loadRecords();

  records.push({
    id: crypto.randomUUID(),
    name,
    grams,
    meal,
    date,
    ...nutrition
  });

  saveRecords(records);
  $("#foodForm").reset();
  $("#date").value = todayString();
  updatePreview();
  render();
}

function deleteRecord(id) {
  const nextRecords = loadRecords().filter((record) => record.id !== id);
  saveRecords(nextRecords);
  render();
}

function clearToday() {
  const today = todayString();
  const nextRecords = loadRecords().filter((record) => record.date !== today);
  saveRecords(nextRecords);
  render();
}

function getTodayRecords() {
  const selectedDate = todayString();
  return loadRecords().filter((record) => record.date === selectedDate);
}

function sum(records, key) {
  return records.reduce((total, record) => total + Number(record[key] || 0), 0);
}

function renderStats(records) {
  const target = loadTarget();
  const total = sum(records, "kcal");
  const remaining = target - total;
  const progress = Math.round((total / target) * 100);

  $("#todayCalories").textContent = total;
  $("#remainingCalories").textContent = remaining >= 0 ? remaining : `+${Math.abs(remaining)}`;
  $("#progressRate").textContent = `${progress}%`;
  $("#remainingCalories").style.color = remaining >= 0 ? "var(--accent)" : "var(--danger)";
  $("#progressRate").style.color = progress <= 100 ? "var(--accent)" : "var(--danger)";
}

function renderMealLists(records) {
  const container = $("#mealLists");
  const meals = ["아침", "점심", "저녁", "간식"];

  container.innerHTML = meals.map((meal) => {
    const items = records.filter((record) => record.meal === meal);
    const mealCalories = sum(items, "kcal");

    const itemHtml = items.length
      ? items.map((record) => `
          <div class="food-item">
            <div>
              <strong>${record.name}</strong>
              <div class="food-meta">${record.grams}g · ${record.kcal}kcal · 탄 ${record.carb}g / 단 ${record.protein}g / 지 ${record.fat}g</div>
            </div>
            <button class="delete-btn" type="button" onclick="deleteRecord('${record.id}')">삭제</button>
          </div>
        `).join("")
      : `<div class="empty">아직 기록이 없습니다.</div>`;

    return `
      <section class="meal-group">
        <div class="meal-heading">
          <span>${meal}</span>
          <span>${mealCalories} kcal</span>
        </div>
        ${itemHtml}
      </section>
    `;
  }).join("");
}

function renderCharts(records) {
  const target = loadTarget();
  const total = sum(records, "kcal");
  const remaining = Math.max(target - total, 0);

  const calorieData = {
    labels: total <= target ? ["섭취", "남은 칼로리"] : ["섭취", "초과"],
    datasets: [{
      data: total <= target ? [total, remaining] : [target, total - target],
      borderWidth: 0
    }]
  };

  const macroData = {
    labels: ["탄수화물", "단백질", "지방"],
    datasets: [{
      label: "g",
      data: [sum(records, "carb"), sum(records, "protein"), sum(records, "fat")],
      borderWidth: 1
    }]
  };

  if (calorieChart) calorieChart.destroy();
  if (macroChart) macroChart.destroy();

  calorieChart = new Chart($("#calorieChart"), {
    type: "doughnut",
    data: calorieData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      cutout: "68%"
    }
  });

  macroChart = new Chart($("#macroChart"), {
    type: "bar",
    data: macroData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
      plugins: { legend: { display: false } }
    }
  });
}

function render() {
  const records = getTodayRecords();
  renderStats(records);
  renderMealLists(records);
  renderCharts(records);
}

function init() {
  $("#loginTab").addEventListener("click", () => setAuthMode("login"));
  $("#signupTab").addEventListener("click", () => setAuthMode("signup"));
  $("#authForm").addEventListener("submit", handleAuth);
  $("#logoutBtn").addEventListener("click", logout);

  $("#foodForm").addEventListener("submit", addRecord);
  $("#foodName").addEventListener("input", updatePreview);
  $("#grams").addEventListener("input", updatePreview);
  $("#customKcal").addEventListener("input", updatePreview);

  $("#saveTargetBtn").addEventListener("click", () => {
    const target = Number($("#targetCalories").value);
    if (target >= 500) {
      saveTarget(target);
      render();
    }
  });

  $("#clearTodayBtn").addEventListener("click", clearToday);

  if (getCurrentUserEmail() && getUserData()) {
    showApp();
  } else {
    setAuthMode("login");
  }
}

init();
