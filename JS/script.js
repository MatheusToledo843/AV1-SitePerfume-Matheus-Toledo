const perfumes = [
  { id: 1, nome: "Rayhaan Obsidian", categoria: "Amadeirado", preco: 280, ml: "100ml", notas: "Cedro escuro, cardamomo e couro suave", imagem: "IMG/obsidian.png" },
  { id: 2, nome: "Versace Pour Homme", categoria: "Cítrico", preco: 500, ml: "100ml", notas: "Limão siciliano, bergamota e almíscar", imagem: "IMG/versace.png" },
  { id: 3, nome: "Muharib", categoria: "Oriental", preco: 350, ml: "100ml", notas: "Âmbar, especiarias e baunilha", imagem: "IMG/muharib.png" },
  { id: 4, nome: "Homem Cor.Agio Natura", categoria: "Amadeirado", preco: 230, ml: "100ml", notas: "Madeiras nobres, pimenta rosa e cumaru", imagem: "IMG/coragio.png" },
  { id: 5, nome: "Lattafa Breeze", categoria: "Cítrico", preco: 250, ml: "100ml", notas: "Mandarina, chá verde e sândalo", imagem: "IMG/breeze.png" },
  { id: 6, nome: "Asad Elixir", categoria: "Oriental", preco: 225, ml: "100ml", notas: "Pimenta preta, tabaco doce e baunilha", imagem: "IMG/asad.png" }
];


let carrinho = carregarCarrinho();
let nomeCliente = localStorage.getItem("leParfumCliente") || "";


function carregarCarrinho() {
  try {
    const dados = JSON.parse(localStorage.getItem("leParfumCarrinho")) || [];
    if (!Array.isArray(dados)) return [];

    return dados.reduce((itensValidos, item) => {
      const perfume = perfumes.find(p => p.id === item.id);
      const quantidade = Number(item.quantidade);

      if (perfume && Number.isInteger(quantidade) && quantidade >= 1 && quantidade <= 10) {
        itensValidos.push({
          id: perfume.id,
          nome: perfume.nome,
          preco: perfume.preco,
          quantidade
        });
      }

      return itensValidos;
    }, []);
  } catch (erro) {
    return [];
  }
}


function salvarDados() {
  localStorage.setItem("leParfumCarrinho", JSON.stringify(carrinho));
  localStorage.setItem("leParfumCliente", nomeCliente);
  atualizarContador();
}


function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}


function atualizarContador() {
  const contador = document.getElementById("contador-topo");
  if (contador) {
    contador.textContent = carrinho.reduce((total, item) => total + item.quantidade, 0);
  }
}


function mostrarAviso(id, mensagem, tipo = "success") {
  const area = document.getElementById(id);
  if (!area) return;

  area.replaceChildren();
  const aviso = document.createElement("div");
  aviso.className = `alert alert-${tipo}`;
  aviso.textContent = mensagem;
  area.appendChild(aviso);
}


function mostrarPerfumes(categoria = "Todos") {
  const lista = document.getElementById("lista-perfumes");
  if (!lista) return;


  const filtrados = categoria === "Todos"
    ? perfumes
    : perfumes.filter(p => p.categoria === categoria);


  lista.innerHTML = filtrados.map(p => `
    <div class="col-sm-6 col-lg-4">
      <div class="card-perfume card h-100 shadow-sm rounded-4">
        <div class="vitrine-imagem">
          <img src="${p.imagem}" class="img-perfume" alt="${p.nome}" onerror="this.style.display='none'; this.parentElement.classList.add('sem-imagem'); this.parentElement.textContent='Imagem indisponível';">
        </div>
        <div class="card-body">
          <span class="badge text-bg-light border">${p.categoria} - ${p.ml}</span>
          <h3 class="mt-3">${p.nome}</h3>
          <p class="notas-texto">${p.notas}</p>
          <strong class="preco-destaque d-inline-block mt-3">${formatarPreco(p.preco)}</strong>
          <button type="button" class="btn btn-dark btn-sm float-end mt-3" onclick="adicionarRapido(${p.id})">
            Adicionar
          </button>
        </div>
      </div>
    </div>
  `).join("");
}


function configurarFiltros() {
  document.querySelectorAll(".filtro-btn").forEach(botao => {
    botao.addEventListener("click", () => {
      document.querySelectorAll(".filtro-btn").forEach(b => {
        b.classList.remove("btn-dark", "active");
        b.classList.add("btn-outline-dark");
      });


      botao.classList.add("btn-dark", "active");
      botao.classList.remove("btn-outline-dark");


      mostrarPerfumes(botao.dataset.categoria);
    });
  });
}


function adicionarRapido(id) {
  const perfume = perfumes.find(p => p.id === id);
  if (!perfume) return;

  const item = carrinho.find(p => p.id === id);

  if (item) {
    if (item.quantidade >= 10) {
      mostrarAviso("feedback-catalogo", `O limite de ${perfume.nome} é 10 unidades.`, "warning");
      return;
    }
    item.quantidade++;
  } else {
    carrinho.push({
      id: perfume.id,
      nome: perfume.nome,
      preco: perfume.preco,
      quantidade: 1
    });
  }

  salvarDados();
  mostrarAviso("feedback-catalogo", perfume.nome + " adicionado ao carrinho!");
}


function preencherSelect() {
  const select = document.getElementById("select-perfume");
  if (!select) return;

  select.innerHTML = `<option value="">Selecione um perfume...</option>` + perfumes.map(p => `
    <option value="${p.id}">
      ${p.nome} - ${formatarPreco(p.preco)}
    </option>
  `).join("");
}


function mostrarCarrinho() {
  const lista = document.getElementById("lista-itens-carrinho");
  const totalEl = document.getElementById("valor-total");
  if (!lista || !totalEl) return;


  if (carrinho.length === 0) {
    lista.innerHTML = "<p>Seu carrinho está vazio.</p>";
    totalEl.textContent = formatarPreco(0);
    return;
  }


  lista.innerHTML = carrinho.map(item => `
    <div class="border-bottom py-3 d-flex justify-content-between">
      <div>
        <strong>${item.nome}</strong>
        <p>${item.quantidade}x - ${formatarPreco(item.preco)}</p>
      </div>
      <div>
        <strong>${formatarPreco(item.preco * item.quantidade)}</strong>
        <button class="btn btn-sm btn-outline-danger" onclick="removerItem(${item.id})">
          Remover
        </button>
      </div>
    </div>
  `).join("");


  const total = carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  totalEl.textContent = formatarPreco(total);
}


function removerItem(id) {
  carrinho = carrinho.filter(item => item.id !== id);
  salvarDados();
  mostrarCarrinho();
}


function configurarCarrinho() {
  const form = document.getElementById("form-item-pedido");
  const cliente = document.getElementById("input-cliente");
  const limpar = document.getElementById("btn-limpar-carrinho");
  const finalizar = document.getElementById("btn-finalizar-pedido");


  if (cliente) cliente.value = nomeCliente;


  if (form) {
    form.addEventListener("submit", event => {
      event.preventDefault();


      const id = Number(document.getElementById("select-perfume").value);
      const quantidade = Number(document.getElementById("input-quantidade").value);
      const nome = cliente.value.trim();
      const perfume = perfumes.find(p => p.id === id);


      if (!perfume || quantidade < 1 || quantidade > 10 || !Number.isInteger(quantidade) || nome.length < 2) {
        mostrarAviso("feedback-carrinho", "Confira o perfume, a quantidade e o nome.", "danger");
        return;
      }


      nomeCliente = nome;


      const item = carrinho.find(p => p.id === id);


      if (item) {
        if (item.quantidade + quantidade > 10) {
          mostrarAviso("feedback-carrinho", "O limite para este perfume é 10 unidades.", "warning");
          return;
        }
        item.quantidade += quantidade;
      } else {
        carrinho.push({
          id: perfume.id,
          nome: perfume.nome,
          preco: perfume.preco,
          quantidade: quantidade
        });
      }


      salvarDados();
      mostrarCarrinho();
      form.reset();
      cliente.value = nomeCliente;


      mostrarAviso("feedback-carrinho", "Produto adicionado com sucesso!");
    });
  }


  if (limpar) {
    limpar.addEventListener("click", () => {
      carrinho = [];
      salvarDados();
      mostrarCarrinho();
      mostrarAviso("feedback-carrinho", "Carrinho limpo.", "info");
    });
  }


  if (finalizar) {
    finalizar.addEventListener("click", () => {
      const nome = cliente.value.trim();


      if (carrinho.length === 0 || nome.length < 2) {
        mostrarAviso("feedback-carrinho", "Adicione produtos e informe o nome do cliente.", "danger");
        return;
      }


      nomeCliente = nome;
      salvarDados();


      const total = carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);


      mostrarAviso("feedback-carrinho",
        `Pedido confirmado para ${nomeCliente}! Total: ${formatarPreco(total)}`
      );
    });
  }
}


document.addEventListener("DOMContentLoaded", () => {
  atualizarContador();


  const pagina = document.body.dataset.pagina;


  if (pagina === "catalogo") {
    mostrarPerfumes();
    configurarFiltros();
  }


  if (pagina === "carrinho") {
    preencherSelect();
    mostrarCarrinho();
    configurarCarrinho();
  }
});