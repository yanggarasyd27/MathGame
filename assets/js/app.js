
"use strict";

/*
 * MathKids static edition.
 * All accounts, materials edits and quiz history live in this browser's localStorage.
 * This is a learning/demo implementation, not secure authentication or shared storage.
 */
const STORAGE = {
  users: "mathkids_users_v1",
  current: "mathkids_current_user_v1",
  results: "mathkids_results_v1",
  materials: "mathkids_materials_v1",
  questions: "mathkids_questions_v1"
};

const seedMaterials = [
  {id:1,category:"Operasi Hitung",title:"Mengenal Penjumlahan",class_level:1,content:"Penjumlahan adalah kegiatan menggabungkan dua kelompok benda atau lebih. Tanda penjumlahan adalah +.",example:"2 + 3 = 5"},
  {id:2,category:"Operasi Hitung",title:"Mengenal Pengurangan",class_level:1,content:"Pengurangan berarti mengambil sebagian dari jumlah yang ada. Tanda pengurangan adalah −.",example:"5 − 2 = 3"},
  {id:3,category:"Operasi Hitung",title:"Perkalian sebagai Penjumlahan Berulang",class_level:2,content:"Perkalian adalah penjumlahan berulang dari bilangan yang sama.",example:"3 × 2 = 2 + 2 + 2 = 6"},
  {id:4,category:"Operasi Hitung",title:"Pembagian Sederhana",class_level:3,content:"Pembagian berarti membagi sesuatu menjadi beberapa kelompok sama banyak.",example:"12 ÷ 3 = 4"},
  {id:5,category:"Pecahan",title:"Mengenal Pecahan",class_level:4,content:"Pecahan menyatakan bagian dari keseluruhan. Angka atas disebut pembilang dan angka bawah disebut penyebut.",example:"1/2 berarti satu dari dua bagian sama besar"},
  {id:6,category:"Geometri",title:"Bangun Datar",class_level:5,content:"Bangun datar adalah bentuk dua dimensi yang memiliki panjang dan lebar. Contohnya persegi, segitiga, dan lingkaran.",example:"Luas persegi = sisi × sisi"},
  {id:7,category:"Geometri",title:"Bangun Ruang",class_level:6,content:"Bangun ruang memiliki panjang, lebar, dan tinggi serta menempati ruang. Contohnya kubus dan balok.",example:"Volume kubus = sisi × sisi × sisi"}
];

const seedQuestions = [
  {id:1,class_level:1,category:"Operasi Hitung",question:"Berapakah hasil 2 + 3?",options:["4","5","6","7"],correct:"B"},
  {id:2,class_level:1,category:"Operasi Hitung",question:"Berapakah hasil 7 − 4?",options:["2","3","4","5"],correct:"B"},
  {id:3,class_level:2,category:"Operasi Hitung",question:"Berapakah hasil 4 + 5?",options:["8","9","10","11"],correct:"B"},
  {id:4,class_level:2,category:"Operasi Hitung",question:"Berapakah hasil 3 × 4?",options:["7","10","12","14"],correct:"C"},
  {id:5,class_level:3,category:"Operasi Hitung",question:"Berapakah hasil 20 ÷ 5?",options:["2","3","4","5"],correct:"C"},
  {id:6,class_level:4,category:"Operasi Hitung",question:"Berapakah hasil 9 × 8?",options:["63","72","81","89"],correct:"B"},
  {id:7,class_level:4,category:"Pecahan",question:"Pecahan yang senilai dengan 1/2 adalah ...",options:["1/3","2/4","3/5","2/3"],correct:"B"},
  {id:8,class_level:5,category:"Geometri",question:"Bangun datar yang memiliki 4 sisi sama panjang adalah ...",options:["Persegi","Segitiga","Lingkaran","Trapesium"],correct:"A"},
  {id:9,class_level:6,category:"Geometri",question:"Kubus memiliki berapa sisi?",options:["4","5","6","8"],correct:"C"}
];

const $ = (selector, root=document) => root.querySelector(selector);
const app = $("#app");
let quizState = null;
let gameState = null;

function read(key, fallback) {
  try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); }
  catch { return fallback; }
}
function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function initialize() {
  if (!localStorage.getItem(STORAGE.materials)) write(STORAGE.materials, seedMaterials);
  if (!localStorage.getItem(STORAGE.questions)) write(STORAGE.questions, seedQuestions);
  if (!localStorage.getItem(STORAGE.users)) write(STORAGE.users, [{
    id: 1, name: "Admin MathKids", email: "admin@mathkids.local",
    class: null, password: "mathkids123", role: "admin"
  }]);
  if (!localStorage.getItem(STORAGE.results)) write(STORAGE.results, []);
}
function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function currentUser() {
  const id = read(STORAGE.current, null);
  return read(STORAGE.users, []).find(user => user.id === id) || null;
}
function resultsFor(user) { return read(STORAGE.results, []).filter(result => result.userId === user.id); }
function notify(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  clearTimeout(notify.timer); notify.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function setPage(title, html) {
  document.title = `${title} — MathKids`; app.innerHTML = html; app.focus({preventScroll:true}); updateNav();
}
function updateNav() {
  const user = currentUser();
  $("#navUser").textContent = user ? `Halo, ${user.name}` : "";
  $("#navAuth").hidden = !!user; $("#logoutBtn").hidden = !user;
  document.querySelectorAll("[data-auth-only]").forEach(el => el.hidden = !user);
  document.querySelectorAll("[data-admin-only]").forEach(el => el.hidden = !(user && user.role === "admin"));
}
function requireUser() {
  if (!currentUser()) { location.hash = "#login"; notify("Silakan masuk terlebih dahulu."); return false; }
  return true;
}
function homePage() {
  const user = currentUser();
  setPage("Beranda", `
    <section class="hero">
      <div><div class="eyebrow">Platform belajar matematika SD kelas 1–6</div>
        <h1>Matematika jadi lebih seru! 🎉</h1>
        <p>Belajar, berlatih, dan kumpulkan bintang bersama MathKids. Temukan keseruan berhitung setiap hari!</p>
        <a class="btn" href="${user ? "#dashboard" : "#register"}">${user ? "Lanjut Belajar →" : "Mulai Belajar Gratis →"}</a>
        ${user ? "" : ' <a class="btn btn-outline" href="#login">Saya Sudah Punya Akun</a>'}
      </div><div class="hero-art">🧮✨</div>
    </section>
    <div class="section-head"><div><h2>Jelajahi MathKids</h2><p>Belajar sesuai kemampuan dan tingkat kelasmu.</p></div></div>
    <div class="grid">
      <article class="card"><div class="icon-tile">📚</div><h3>Materi Interaktif</h3><p>Pelajari penjumlahan, pengurangan, perkalian, pembagian, pecahan, dan geometri.</p><a class="badge" href="#materi">Baca materi →</a></article>
      <article class="card"><div class="icon-tile tile-yellow">🧠</div><h3>Kuis Menantang</h3><p>Uji kemampuanmu melalui soal pilihan ganda dengan nilai otomatis.</p><a class="badge" href="#kuis">Mulai kuis →</a></article>
      <article class="card"><div class="icon-tile tile-purple">🏆</div><h3>Kumpulkan Poin</h3><p>Dapatkan poin dari jawaban benar dan pantau perkembangan belajarmu.</p><a class="badge" href="#riwayat">Lihat riwayat →</a></article>
    </div>
    <p class="small-note center" style="margin-top:22px">Edisi GitHub Pages: data akun dan hasil belajar disimpan pada browser/perangkat ini.</p>`);
}
function loginPage() {
  setPage("Masuk", `<div class="form-card"><h1>Selamat datang! 👋</h1><p>Masuk untuk melanjutkan petualangan belajar.</p>
    <form id="loginForm"><label>Email</label><input name="email" type="email" required autocomplete="username">
    <label>Kata sandi</label><input name="password" type="password" required autocomplete="current-password">
    <button class="btn" type="submit">Masuk ke MathKids</button></form>
    <p class="center" style="margin-top:18px">Belum punya akun? <a href="#register" style="color:#3978ed">Daftar sekarang</a></p>
    <p class="small-note">Akun demo admin: admin@mathkids.local / mathkids123</p></div>`);
  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault(); const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase(), password = String(data.get("password"));
    const user = read(STORAGE.users, []).find(item => item.email === email && item.password === password);
    if (!user) return notify("Email atau kata sandi tidak sesuai.");
    write(STORAGE.current, user.id); location.hash = "#dashboard"; notify("Berhasil masuk. Selamat belajar!");
  });
}
function registerPage() {
  setPage("Daftar", `<div class="form-card"><h1>Yuk, bergabung! 🌟</h1><p>Buat akun MathKids dan mulai petualangan matematikamu.</p>
    <form id="registerForm"><label>Nama lengkap</label><input name="name" maxlength="100" required>
    <label>Email</label><input name="email" type="email" required>
    <label>Kelas</label><select name="class" required><option value="">Pilih kelas</option>${[1,2,3,4,5,6].map(n=>`<option value="${n}">Kelas ${n}</option>`).join("")}</select>
    <label>Kata sandi (minimal 8 karakter)</label><input name="password" type="password" minlength="8" required>
    <button class="btn" type="submit">Buat Akun</button></form>
    <p class="center" style="margin-top:18px">Sudah punya akun? <a href="#login" style="color:#3978ed">Masuk</a></p></div>`);
  $("#registerForm").addEventListener("submit", e => {
    e.preventDefault(); const data = new FormData(e.currentTarget);
    const users = read(STORAGE.users, []), email = String(data.get("email")).trim().toLowerCase();
    if (users.some(u => u.email === email)) return notify("Email sudah terdaftar.");
    const user = {id:Date.now(),name:String(data.get("name")).trim(),email,class:Number(data.get("class")),password:String(data.get("password")),role:"student"};
    if (!user.name || !email || user.class < 1 || user.class > 6 || user.password.length < 8) return notify("Periksa kembali data pendaftaran.");
    users.push(user); write(STORAGE.users, users); write(STORAGE.current, user.id);
    location.hash = "#dashboard"; notify("Akun berhasil dibuat. Selamat datang!");
  });
}
function dashboardPage() {
  if (!requireUser()) return;
  const user=currentUser(), results=resultsFor(user), best=results.length?Math.max(...results.map(r=>r.score)):0, points=results.reduce((n,r)=>n+r.score,0);
  setPage("Dashboard", `<div class="page-title"><div class="eyebrow">Dashboard siswa</div><h1>Halo, ${escapeHTML(user.name)}! 👋</h1><p>Siap belajar matematika hari ini? Kamu hebat karena terus mencoba.</p></div>
    <div class="stats"><div class="stat"><span>KELAS</span><strong>${user.class}</strong></div><div class="stat"><span>KUIS SELESAI</span><strong>${results.length}</strong></div><div class="stat"><span>NILAI TERBAIK</span><strong>${best}</strong></div><div class="stat"><span>TOTAL POIN</span><strong>⭐ ${points}</strong></div></div>
    <div class="section-head"><div><h2>Mau belajar apa hari ini?</h2><p>Pilih aktivitas favoritmu.</p></div></div>
    <div class="grid">
      <a class="card" href="#materi"><div class="icon-tile">📚</div><h3>Materi Belajar</h3><p>Kenali konsep matematika dengan contoh sederhana.</p><span class="badge">Lihat materi →</span></a>
      <a class="card" href="#kuis"><div class="icon-tile tile-yellow">🧠</div><h3>Kuis Matematika</h3><p>Jawab soal dan dapatkan nilai terbaik.</p><span class="badge">Mulai kuis →</span></a>
      <a class="card" href="#game"><div class="icon-tile tile-purple">🎮</div><h3>Game Berhitung</h3><p>Latihan cepat untuk mengasah kemampuan berhitung.</p><span class="badge">Main sekarang →</span></a>
    </div>
    <div class="section-head"><div><h2>Target belajarmu</h2><p>Satu langkah kecil setiap hari akan membuatmu semakin pintar.</p></div></div>
    <div class="card"><strong>Terus kumpulkan pengalaman!</strong><span class="badge" style="float:right">⭐ ${points} poin</span><div class="progress" style="margin-top:14px"><span style="width:${Math.min(100,points%101)}%"></span></div></div>`);
}
function materialsPage() {
  const all=read(STORAGE.materials,seedMaterials), user=currentUser(), initial=user?user.class:1;
  setPage("Materi", `<div class="page-title"><div class="eyebrow">Perpustakaan matematika</div><h1>Materi Belajar 📚</h1><p>Pilih kelas untuk melihat materi yang sesuai.</p></div>
    <div class="admin-actions" id="classFilters">${[1,2,3,4,5,6].map(n=>`<button class="btn btn-small ${n===initial?"":"btn-outline"}" data-class="${n}">Kelas ${n}</button>`).join("")}</div>
    <div class="grid" id="materialGrid" style="margin-top:20px"></div>`);
  function render(classNo) {
    const list=all.filter(m=>Number(m.class_level)===Number(classNo));
    $("#materialGrid").innerHTML=list.length?list.map(m=>`<article class="card lesson-card"><span class="badge">${escapeHTML(m.category)} · Kelas ${m.class_level}</span><h3>${escapeHTML(m.title)}</h3><p>${escapeHTML(m.content)}</p>${m.example?`<div class="alert success">Contoh: ${escapeHTML(m.example)}</div>`:""}</article>`).join(""):`<div class="card empty">Belum ada materi untuk kelas ini.</div>`;
    $("#classFilters").querySelectorAll("button").forEach(b=>b.classList.toggle("btn-outline",Number(b.dataset.class)!==Number(classNo)));
  }
  $("#classFilters").addEventListener("click",e=>{const b=e.target.closest("button[data-class]");if(b)render(b.dataset.class);});
  render(initial);
}
function quizPage() {
  if (!requireUser()) return;
  const user=currentUser(), questions=read(STORAGE.questions,seedQuestions).filter(q=>Number(q.class_level)===Number(user.class));
  if (!questions.length) return setPage("Kuis",`<div class="card empty">Belum ada soal untuk kelasmu. Silakan kembali lagi nanti.</div>`);
  const shuffled=[...questions].sort(()=>Math.random()-.5).slice(0,Math.min(10,questions.length));
  quizState={questions:shuffled,index:0,answers:{},locked:false};
  renderQuestion();
}
function renderQuestion() {
  const q=quizState.questions[quizState.index], selected=quizState.answers[q.id];
  setPage("Kuis", `<div class="page-title"><div class="eyebrow">Uji kemampuanmu</div><h1>Kuis Matematika 🧠</h1><p>Jawab soal sesuai kelasmu dan kumpulkan poin.</p></div>
    <div class="card quiz-box"><div style="display:flex;justify-content:space-between"><span class="badge">Kelas ${currentUser().class}</span><span class="muted">Soal ${quizState.index+1} dari ${quizState.questions.length}</span></div>
    <div class="progress" style="margin-top:15px"><span style="width:${(quizState.index/quizState.questions.length)*100}%"></span></div>
    <div class="question">${escapeHTML(q.question)}</div><div class="answers">${q.options.map((option,i)=>{const letter="ABCD"[i];return `<button class="quiz-option ${selected===letter?"selected":""}" data-answer="${letter}" ${quizState.locked?"disabled":""}><span class="badge">${letter}</span>${escapeHTML(option)}</button>`;}).join("")}</div>
    <div id="quizFeedback"></div><div class="quiz-actions"><button class="btn" id="nextQuestion" ${selected?"":"disabled"}>${quizState.index===quizState.questions.length-1?"Selesaikan Kuis":"Soal Berikutnya →"}</button></div></div>`);
  if(quizState.locked) showQuizFeedback(q,selected);
  $("#app").addEventListener("click",onQuizClick,{once:false});
}
function onQuizClick(e) {
  const option=e.target.closest("[data-answer]");
  if(option && !quizState.locked) {
    quizState.answers[quizState.questions[quizState.index].id]=option.dataset.answer;
    renderQuestion(); return;
  }
  if(e.target.closest("#nextQuestion")) {
    if(!quizState.answers[quizState.questions[quizState.index].id]) return;
    if(quizState.index<quizState.questions.length-1){quizState.index++;renderQuestion();}
    else finishQuiz();
  }
}
function showQuizFeedback(q,answer) {
  const good=answer===q.correct;
  $("#quizFeedback").innerHTML=`<div class="quiz-feedback ${good?"good":"bad"}">${good?"Hebat! Jawabanmu benar. ⭐":"Belum tepat. Tetap semangat!"} Jawaban benar: ${q.correct} — ${escapeHTML(q.options["ABCD".indexOf(q.correct)])}</div>`;
}
function finishQuiz() {
  const questions=quizState.questions, correct=questions.filter(q=>quizState.answers[q.id]===q.correct).length;
  const score=Math.round(correct/questions.length*100), user=currentUser(), results=read(STORAGE.results,[]);
  results.push({id:Date.now(),userId:user.id,score,correct,total:questions.length,date:new Date().toISOString()});write(STORAGE.results,results);
  quizState=null;
  setPage("Hasil Kuis",`<div class="card center quiz-box"><div style="font-size:55px">🎉</div><h2>Hebat! Kuis selesai.</h2><div class="big-score">${score}</div><p>Nilai kamu · ${correct} benar dari ${questions.length} soal</p><a class="btn" href="#kuis">Coba Lagi</a> <a class="btn btn-outline" href="#riwayat">Lihat Riwayat</a></div>`);
}
function historyPage() {
  if(!requireUser()) return;
  const user=currentUser(), rows=resultsFor(user).sort((a,b)=>b.id-a.id), points=rows.reduce((s,r)=>s+r.score,0);
  setPage("Riwayat",`<div class="page-title"><div class="eyebrow">Perkembangan belajarmu</div><h1>Riwayat Kuis 🏆</h1><p>Semua hasil kuis yang tersimpan di browser ini.</p></div>
    <div class="stats"><div class="stat"><span>JUMLAH KUIS</span><strong>${rows.length}</strong></div><div class="stat"><span>TOTAL POIN</span><strong>${points}</strong></div><div class="stat"><span>NILAI TERBAIK</span><strong>${rows.length?Math.max(...rows.map(r=>r.score)):0}</strong></div><div class="stat"><span>RATA-RATA</span><strong>${rows.length?Math.round(points/rows.length):0}</strong></div></div>
    <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Nilai</th><th>Jawaban Benar</th><th>Jumlah Soal</th></tr></thead><tbody>${rows.length?rows.map(r=>`<tr><td>${new Date(r.date).toLocaleString("id-ID")}</td><td><span class="badge">${r.score}</span></td><td>${r.correct}</td><td>${r.total}</td></tr>`).join(""):`<tr><td colspan="4" class="empty">Belum ada riwayat kuis. Yuk, mulai kuis pertamamu!</td></tr>`}</tbody></table></div>`);
}
function gamePage() {
  if(!requireUser()) return;
  gameState={a:Math.floor(Math.random()*10)+1,b:Math.floor(Math.random()*10)+1,op:["+","−","×"][Math.floor(Math.random()*3)],score:0,round:0};
  renderGame();
}
function renderGame() {
  const g=gameState, answer=g.op==="+"?g.a+g.b:g.op==="−"?g.a-g.b:g.a*g.b;
  g.answer=answer;
  setPage("Game Berhitung",`<div class="page-title"><div class="eyebrow">Latihan cepat</div><h1>Game Berhitung 🎮</h1><p>Jawab sebanyak mungkin soal dengan benar.</p></div>
    <div class="card quiz-box center"><span class="badge">Ronde ${g.round+1} · ⭐ ${g.score} poin</span><div class="game-number">${g.a} ${g.op} ${g.b} = ?</div>
    <form id="gameForm"><label for="gameAnswer">Jawabanmu</label><input id="gameAnswer" type="number" required autofocus><button class="btn" style="margin-top:16px">Periksa Jawaban</button></form><div id="gameFeedback"></div>
    <div class="quiz-actions" style="justify-content:center"><button class="btn btn-outline" id="newGame">Soal Berikutnya</button></div></div>`);
  $("#gameForm").addEventListener("submit",e=>{e.preventDefault();if($("#gameForm button").disabled)return;const val=Number($("#gameAnswer").value);const ok=val===g.answer;if(ok)g.score++;$("#gameFeedback").innerHTML=`<div class="quiz-feedback ${ok?"good":"bad"}">${ok?"Benar! Kamu hebat!":"Belum tepat."} Hasilnya adalah ${g.answer}.</div>`;g.round++;$("#gameForm button").disabled=true;});
  $("#newGame").addEventListener("click",()=>{g.a=Math.floor(Math.random()*10)+1;g.b=Math.floor(Math.random()*10)+1;g.op=["+","−","×"][Math.floor(Math.random()*3)];renderGame();});
}
function adminPage() {
  const user=currentUser(); if(!user || user.role!=="admin"){notify("Halaman ini hanya untuk admin demo.");location.hash="#dashboard";return;}
  const materials=read(STORAGE.materials,seedMaterials), questions=read(STORAGE.questions,seedQuestions), users=read(STORAGE.users,[]);
  setPage("Admin",`<div class="page-title"><div class="eyebrow">Mode demonstrasi lokal</div><h1>Panel Admin ⚙️</h1><p>Perubahan hanya tersimpan pada browser ini, bukan untuk semua pengunjung.</p></div>
    <div class="admin-tabs"><button class="btn btn-small" data-tab="materials">Kelola Materi (${materials.length})</button><button class="btn btn-small btn-outline" data-tab="questions">Kelola Soal (${questions.length})</button><button class="btn btn-small btn-outline" data-tab="users">Data Akun (${users.length})</button></div><div id="adminContent"></div>`);
  const content=$("#adminContent");
  function tab(name) {
    $("#app").querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("btn-outline",b.dataset.tab!==name));
    if(name==="materials") content.innerHTML=`<div class="card"><h2>Tambah Materi</h2><form id="addMaterial"><label>Judul</label><input name="title" required><div class="inline-fields"><div><label>Kelas</label><select name="class_level">${[1,2,3,4,5,6].map(n=>`<option>${n}</option>`).join("")}</select></div><div><label>Kategori</label><select name="category"><option>Operasi Hitung</option><option>Pecahan</option><option>Geometri</option></select></div></div><label>Isi Materi</label><textarea name="content" rows="3" required></textarea><label>Contoh</label><input name="example"><button class="btn" style="margin-top:14px">Simpan Materi</button></form></div><div class="card" style="margin-top:18px"><h2>Daftar Materi</h2>${materials.map(m=>`<p>${escapeHTML(m.title)} — Kelas ${m.class_level} <button class="badge" data-delete-material="${m.id}">Hapus</button></p>`).join("")}</div>`;
    if(name==="questions") content.innerHTML=`<div class="card"><h2>Bank Soal</h2><p class="small-note">Penambahan soal melalui panel demo belum tersedia. Bank soal awal tetap dapat digunakan untuk kuis.</p><div class="table-wrap"><table><tr><th>Pertanyaan</th><th>Kelas</th><th>Kunci</th></tr>${questions.map(q=>`<tr><td>${escapeHTML(q.question)}</td><td>${q.class_level}</td><td>${q.correct}</td></tr>`).join("")}</table></div></div>`;
    if(name==="users") content.innerHTML=`<div class="table-wrap"><table><tr><th>Nama</th><th>Email</th><th>Kelas</th><th>Peran</th></tr>${users.map(u=>`<tr><td>${escapeHTML(u.name)}</td><td>${escapeHTML(u.email)}</td><td>${u.class||"—"}</td><td>${u.role}</td></tr>`).join("")}</table></div>`;
    const form=$("#addMaterial");
    if(form) form.addEventListener("submit",e=>{e.preventDefault();const d=new FormData(form),all=read(STORAGE.materials,seedMaterials);all.push({id:Date.now(),title:String(d.get("title")),class_level:Number(d.get("class_level")),category:String(d.get("category")),content:String(d.get("content")),example:String(d.get("example"))});write(STORAGE.materials,all);notify("Materi disimpan di browser ini.");adminPage();});
    content.querySelectorAll("[data-delete-material]").forEach(b=>b.addEventListener("click",()=>{write(STORAGE.materials,read(STORAGE.materials,seedMaterials).filter(m=>m.id!==Number(b.dataset.deleteMaterial)));notify("Materi dihapus.");adminPage();}));
  }
  $("#app").querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));
  tab("materials");
}
function route() {
  const page=location.hash.replace(/^#\/?/,"")||"home";
  const routes={home:homePage,login:loginPage,register:registerPage,dashboard:dashboardPage,materi:materialsPage,kuis:quizPage,game:gamePage,riwayat:historyPage,admin:adminPage};
  (routes[page]||homePage)();
}
function logout() { localStorage.removeItem(STORAGE.current); location.hash="#home"; notify("Kamu sudah keluar."); }
initialize();
$("#year").textContent=new Date().getFullYear();
$("#logoutBtn").addEventListener("click",logout);
$("#navToggle").addEventListener("click",()=>$("#navLinks").classList.toggle("open"));
$("#navLinks").addEventListener("click",e=>{if(e.target.closest("a"))$("#navLinks").classList.remove("open");});
window.addEventListener("hashchange",route);
route();
