import { db } from "./firebase.js";
import { ref, push, get, remove, update } 
from "https://www.gstatic.com/firebasejs/12.12.0/firebase-database.js";

// ====================== ESTADO ======================
let playlistAtual = null;
let todasMusicas = [];

// ====================== LOGIN ======================
window.entrarUsuario = function () {
  document.querySelector(".login").style.display = "none";
  document.querySelector(".app").style.display = "flex";

  carregarMusicas();
  carregarPlaylists();
};

window.loginAdmin = function () {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  if (email === "admin" && senha === "123") {
    document.getElementById("adminArea").style.display = "block";
    entrarUsuario();
  } else {
    alert("Login inválido");
  }
};

// ====================== UPLOAD ======================
window.uploadMusica = function () {
  const nome = document.getElementById("nome").value.trim();
  const audio = document.getElementById("audio").value.trim();
  const imagem = document.getElementById("imagem").value.trim();

  if (!nome || !audio) {
    alert("Preencha nome e URL da música!");
    return;
  }

  push(ref(db, "musicas"), {
    nome,
    audio,
    imagem,
    plays: 0
  }).then(() => {
    carregarMusicas();
  });
};

// ====================== LISTAR ======================
window.carregarMusicas = function () {
  const lista = document.getElementById("lista-musicas");

  get(ref(db, "musicas")).then((snap) => {
    lista.innerHTML = "";
    todasMusicas = [];

    if (!snap.exists()) {
      lista.innerHTML = "<p>Nenhuma música</p>";
      return;
    }

    snap.forEach((child) => {
      todasMusicas.push({ id: child.key, ...child.val() });
    });

    renderMusicas(todasMusicas);
  });
};

// ====================== RENDER ======================
function renderMusicas(listaArray) {
  const lista = document.getElementById("lista-musicas");
  lista.innerHTML = "";

  listaArray.forEach((m) => {
    const img = m.imagem || "https://via.placeholder.com/100";

    lista.innerHTML += `
      <div class="musica">
        <img src="${img}" width="80">
        <p>${m.nome}</p>

        <button onclick="favoritar('${m.id}','${m.nome}','${m.audio}')">❤️</button>
        <button onclick="tocar('${m.audio}','${m.id}')">▶</button>
        <button onclick="deletarMusica('${m.id}')">🗑️</button>
      </div>
    `;
  });
}

// ====================== BUSCA ======================
window.buscarMusica = function (texto) {
  const filtradas = todasMusicas.filter(m =>
    m.nome.toLowerCase().includes(texto.toLowerCase())
  );

  renderMusicas(filtradas);
};

// ====================== PLAYER ======================
window.tocar = function (src, id) {
  const player = document.getElementById("player");

  if (!src || src.trim() === "") {
    alert("URL inválida");
    return;
  }

  player.src = src;

  player.play().then(() => {
    console.log("tocando");
  }).catch((err) => {
    console.log("erro ao tocar:", err);
    alert("Não consegui tocar essa música");
  });

  // contador de plays continua igual
  if (id) {
    const refMusica = ref(db, "musicas/" + id);

    get(refMusica).then((snap) => {
      if (!snap.exists()) return;

      update(refMusica, {
        plays: (snap.val().plays || 0) + 1
      });
    });
  }
};

// ====================== DELETE MÚSICA ======================
window.deletarMusica = function (id) {
  if (!confirm("Deletar música?")) return;

  remove(ref(db, "musicas/" + id)).then(() => {
    carregarMusicas();
  });
};

// ====================== FAVORITOS ======================
window.favoritar = function (id, nome, audio) {
  let favs = JSON.parse(localStorage.getItem("favoritas")) || [];

  if (favs.find(f => f.id === id)) return;

  favs.push({ id, nome, audio });
  localStorage.setItem("favoritas", JSON.stringify(favs));
};

window.carregarFavoritas = function () {
  const div = document.getElementById("favoritas");
  const favs = JSON.parse(localStorage.getItem("favoritas")) || [];

  div.innerHTML = "";

  favs.forEach(m => {
    div.innerHTML += `
      <div class="musica">
        <p>${m.nome}</p>
        <button onclick="tocar('${m.audio}')">▶</button>
      </div>
    `;
  });
};

// ====================== PLAYLISTS ======================
window.criarPlaylist = function () {
  const nome = prompt("Nome da playlist:");
  if (!nome) return;

  push(ref(db, "playlists"), {
    nome,
    musicas: {}
  });

  carregarPlaylists();
};

//  DELETAR PLAYLIST
window.deletarPlaylist = function (id) {
  if (!confirm("Deletar playlist inteira?")) return;

  remove(ref(db, "playlists/" + id)).then(() => {
    document.getElementById("playlist-detalhe").innerHTML = "";
    carregarPlaylists();
  });
};

window.carregarPlaylists = function () {
  const div = document.getElementById("lista-playlists");

  get(ref(db, "playlists")).then((snap) => {
    div.innerHTML = "";

    snap.forEach((p) => {
      div.innerHTML += `
        <div class="musica">
          <p>📂 ${p.val().nome}</p>
          <button onclick="abrirPlaylist('${p.key}')">Abrir</button>
          <button onclick="deletarPlaylist('${p.key}')">🗑️</button>
        </div>
      `;
    });
  });
};

window.abrirPlaylist = async function (id) {
  playlistAtual = id;

  const div = document.getElementById("playlist-detalhe");

  const snap = await get(ref(db, "playlists/" + id));
  const data = snap.val();

  div.innerHTML = `
    <h2>📂 ${data.nome}</h2>
    <button onclick="mostrarSelecaoMusicas()">➕ Add música</button>
    <hr>
    <div id="playlist-musicas"></div>
  `;

  carregarMusicasDaPlaylist();
};

// ====================== MÚSICAS DA PLAYLIST ======================
async function carregarMusicasDaPlaylist() {
  const div = document.getElementById("playlist-musicas");

  const snap = await get(ref(db, "playlists/" + playlistAtual));

  div.innerHTML = "";

  if (!snap.exists() || !snap.val().musicas) {
    div.innerHTML = "<p>Sem músicas</p>";
    return;
  }

  for (const id in snap.val().musicas) {
    const m = await get(ref(db, "musicas/" + id));
    if (!m.exists()) continue;

    const musica = m.val();

    div.innerHTML += `
      <div class="musica">
        <p>${musica.nome}</p>
        <button onclick="tocar('${musica.audio}','${id}')">▶</button>
        <button onclick="removerDaPlaylist('${id}')">❌</button>
      </div>
    `;
  }
}

window.removerDaPlaylist = function (musicaId) {
  remove(
    ref(db, `playlists/${playlistAtual}/musicas/${musicaId}`)
  ).then(() => {
    carregarMusicasDaPlaylist();
  });
};

window.mostrarSelecaoMusicas = async function () {
  const div = document.getElementById("playlist-musicas");

  const snap = await get(ref(db, "musicas"));

  div.innerHTML = "<h3>Escolha:</h3>";

  snap.forEach((m) => {
    div.innerHTML += `
      <div class="musica">
        <p>${m.val().nome}</p>
        <button onclick="adicionarNaPlaylist('${m.key}')">➕</button>
      </div>
    `;
  });
};

window.adicionarNaPlaylist = function (musicaId) {
  update(
    ref(db, `playlists/${playlistAtual}/musicas`),
    {
      [musicaId]: true
    }
  ).then(() => {
    carregarMusicasDaPlaylist();
  });
};

// ====================== TELAS ======================
window.mostrarTela = function (tela) {
  document.querySelectorAll(".conteudo > div")
    .forEach(div => div.style.display = "none");

  document.getElementById("tela-" + tela).style.display = "block";

  if (tela === "favoritas") carregarFavoritas();
  if (tela === "playlists") carregarPlaylists();
};