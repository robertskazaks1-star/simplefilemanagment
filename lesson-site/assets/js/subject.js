import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged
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
const auth = getAuth(app);

const subject = new URLSearchParams(window.location.search).get('name');
document.getElementById('subjectTitle').textContent = subject;

const fileInput = document.getElementById('fileInput');
const fileList = document.getElementById('fileList');
let savedFiles = [];

onAuthStateChanged(auth, user => {
  if (user) {
    savedFiles = JSON.parse(localStorage.getItem(`files_${user.uid}_${subject}`)) || [];
    renderFiles();
  } else {
    alert("You must be logged in to view this folder.");
    location.href = "index.html";
  }
});

function renderFiles() {
  fileList.innerHTML = '';
  savedFiles.forEach(file => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'file-btn';
    link.href = file.url;
    link.download = file.name;
    link.target = '_blank';
    link.title = file.name;

    const icon = document.createElement('span');
    icon.className = 'file-icon';
    icon.textContent = getFileIcon(file.name);

    const label = document.createElement('span');
    label.className = 'file-label';
    label.textContent = file.name;

    link.appendChild(icon);
    link.appendChild(label);
    li.appendChild(link);
    fileList.appendChild(li);
  });
}

function getFileIcon(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(ext)) return '🖼️';
  if (['pdf', 'doc', 'docx', 'txt', 'rtf'].includes(ext)) return '📄';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return '📊';
  if (['ppt', 'pptx', 'key'].includes(ext)) return '📽️';
  return '📁';
}

function triggerFileUpload() {
  fileInput.click();
}

fileInput.addEventListener('change', () => {
  const user = auth.currentUser;
  if (!user) return;

  const files = Array.from(fileInput.files);
  files.forEach(file => {
    const fileURL = URL.createObjectURL(file);
    savedFiles.push({ name: file.name, url: fileURL });
  });

  localStorage.setItem(`files_${user.uid}_${subject}`, JSON.stringify(savedFiles));
  renderFiles();
});

function goBack() {
  location.href = 'index.html';
}
