import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-app.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-database.js";

import { getStorage } from "https://www.gstatic.com/firebasejs/12.12.0/firebase-storage.js";
const firebaseConfig = {
  apiKey: "AIzaSyAJj3Rlh20skjxtvNa_6xEUZevkMffZGSM",
  authDomain: "spotify-da-esterr.firebaseapp.com",

  // 👇 ISSO AQUI É O MAIS IMPORTANTE
  databaseURL: "https://spotify-da-esterr-default-rtdb.firebaseio.com",

  projectId: "spotify-da-esterr",
  storageBucket: "spotify-da-esterr.firebasestorage.app",
  messagingSenderId: "817408120663",
  appId: "1:817408120663:web:89ec779bdd8f02c9c99012"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const storage = getStorage(app);

export { db , storage};