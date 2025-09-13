import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyB8ZckCULK7BUIjMBo8rOLXRHv9M-aqQS4",
  authDomain: "simple-material-organisation.firebaseapp.com",
  projectId: "simple-material-organisation",
  storageBucket: "simple-material-organisation.firebasestorage.app",
  messagingSenderId: "728794372899",
  appId: "1:728794372899:web:0568ac33e7c24335388a96",
  measurementId: "G-L5Q23W1J00"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const appleProvider = new OAuthProvider('apple.com');

const buttonContainer = document.getElementById('buttonContainer');
const overlay = document.getElementById('overlay');
const loginModal = document.getElementById('loginModal');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const greeting = document.getElementById('greeting');
const logoutBtn = document.getElementById('logoutBtn');
const thumbnailInput = document.getElementById('thumbnailInput');
const createModal = document.getElementById('createModal');
const resetModal = document.getElementById('resetModal');
const folderNameInput = document.getElementById('folderNameInput');

let subjects = [];
let pendingFolderName = '';
let editingSubject = null;

function getDeviceType() {
  const ua = navigator.userAgent;
  if (/Mobi|Android/i.test(ua)) return 'mobile';
  if (/Tablet|iPad/i.test(ua)) return 'tablet';
  return 'desktop';
}
const deviceType = getDeviceType();

onAuthStateChanged(auth, user => {
  if (user) {
    const message = deviceType === 'mobile'
      ? `Hey ${user.displayName || user.email} 👋 Ready to roll?`
      : `Hey ${user.displayName || user.email} 👋 Here's your stuff:`;
    greeting.textContent = message;
    logoutBtn.classList.remove('hidden');
    subjects = JSON.parse(localStorage.getItem(`subjects_${user.uid}`)) || [];
    renderButtons();
  } else {
    showModal(loginModal);
    logoutBtn.classList.add('hidden');
    buttonContainer.innerHTML = '';
    greeting.textContent = '';
  }
});

function login() {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  signInWithEmailAndPassword(auth, email, password)
    .then(() => closeModals())
    .catch(err => alert("Login failed: " + err.message));
}

function signup() {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  createUserWithEmailAndPassword(auth, email, password)
    .then(() => closeModals())
    .catch(err => alert("Signup failed: " + err.message));
}

function loginWithGoogle() {
  signInWithPopup(auth, googleProvider)
    .then(() => closeModals())
    .catch(err => alert("Google login failed: " + err.message));
}

function loginWithApple() {
  signInWithPopup(auth, appleProvider)
    .then(() => closeModals())
    .catch(err => alert("Apple login failed: " + err.message));
}

function logout() {
  signOut(auth);
}

function renderButtons() {
  buttonContainer.innerHTML = '';
  subjects.forEach(subject => {
    const btn = document.createElement('button');
    btn.className = 'subject-btn';
    btn.innerHTML = `<img src="${subject.thumbnail}" alt=""> <span>${subject.name}</span>`;
    btn.onclick = () => openSubjectPage(subject.name);
    btn.oncontextmenu = (e) => {
      e.preventDefault();
      openEditModal(subject);
    };
    buttonContainer.appendChild(btn);
  });
}

function openCreateFolderModal() {
  folderNameInput.value = '';
  editingSubject = null;
  showModal(createModal);
}

function confirmCreateFolder() {
  const name = folderNameInput.value.trim();
  if (!name) return;
  pendingFolderName = name;
  closeModals();
  thumbnailInput.click();
}

thumbnailInput.onchange = () => {
  const file = thumbnailInput.files[0];
  const reader = new FileReader();

  reader.onload = () => {
    const thumbnailURL = reader.result;
    const user = auth.currentUser;
    if (!user) return;

    if (editingSubject) {
      editingSubject.name = pendingFolderName;
      editingSubject.thumbnail = thumbnailURL;
    } else {
      subjects.push({ name: pendingFolderName, thumbnail: thumbnailURL });
    }

    localStorage.setItem(`subjects_${user.uid}`, JSON.stringify(subjects));
    pendingFolderName = '';
    editingSubject = null;
    renderButtons();
  };

  if (file) {
    reader.readAsDataURL(file);
  } else {
    const defaultThumb = 'assets/thumbnails/default.png';
    const user = auth.currentUser;
    if (!user) return;

    if (editingSubject) {
      editingSubject.name = pendingFolderName;
      editingSubject.thumbnail = defaultThumb;
    } else {
      subjects.push({ name: pendingFolderName, thumbnail: defaultThumb });
    }

    localStorage.setItem(`subjects_${user.uid}`, JSON.stringify(subjects));
    pendingFolderName = '';
    editingSubject = null;
    renderButtons();
  }
};

function openEditModal(subject) {
  editingSubject = subject;
  folderNameInput.value = subject.name;
  showModal(createModal);
}

function openSubjectPage(name) {
  location.href = `subject.html?name=${encodeURIComponent(name)}`;
}

function openResetModal() {
  showModal(resetModal);
}

function confirmReset() {
  const user = auth.currentUser;
  if (!user) return;
  localStorage.removeItem(`subjects_${user.uid}`);
  closeModals();
  location.reload();
}

function showModal(modal) {
  overlay.classList.remove('hidden');
  modal.classList.remove('hidden');
}

function closeModals() {
  overlay.classList.add('hidden');
  loginModal.classList.add('hidden');
  createModal.classList.add('hidden');
  resetModal.classList.add('hidden');
}