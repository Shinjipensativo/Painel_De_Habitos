// array que guarda todos os habitos
var habitos = []

// variavel para saber qual habito vai ser excluido
var idExcluir = null

// dias da semana
var diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"]

// pega a data de hoje no formato YYYY-MM-DD
function pegarHoje() {
  var data = new Date()
  return data.toISOString().split("T")[0]
}

// cria um id unico para cada habito
function criarId() {
  return "h" + Date.now()
}

// salva os habitos no localStorage para nao perder ao recarregar
function salvarHabitos() {
  localStorage.setItem("meus-habitos", JSON.stringify(habitos))
}

// carrega os habitos salvos do localStorage
function carregarHabitos() {
  var salvo = localStorage.getItem("meus-habitos")
  if (salvo != null) {
    habitos = JSON.parse(salvo)
  }
}

// mostra uma mensagem de aviso para o usuario
function mostrarAlerta(mensagem, tipo) {
  var alerta = document.getElementById("alerta")
  alerta.className = "alert alert-" + tipo
  alerta.innerText = mensagem

  // some depois de 3 segundos
  setTimeout(function() {
    alerta.className = "alert d-none"
  }, 3000)
}

// calcula quantos dias seguidos o habito foi feito
function calcularStreak(habito) {
  var streak = 0
  var hoje = new Date()

  for (var i = 0; i < 365; i++) {
    var dia = new Date(hoje)
    dia.setDate(hoje.getDate() - i)
    var chave = dia.toISOString().split("T")[0]

    if (habito.historico[chave] == true) {
      streak = streak + 1
    } else {
      break
    }
  }

  return streak
}

// atualiza a barra de progresso e os badges
function atualizarProgresso() {
  var hoje = pegarHoje()
  var total = habitos.length
  var feitos = 0

  for (var i = 0; i < habitos.length; i++) {
    if (habitos[i].historico[hoje] == true) {
      feitos = feitos + 1
    }
  }

  var porcentagem = 0
  if (total > 0) {
    porcentagem = Math.round((feitos / total) * 100)
  }

  var barra = document.getElementById("barra")
  barra.style.width = porcentagem + "%"
  barra.innerText = porcentagem + "%"

  document.getElementById("badge-ok").innerText = feitos + " feitos"
  document.getElementById("badge-total").innerText = total + " total"
}

// mostra os habitos na lista
function mostrarLista() {
  var lista = document.getElementById("lista-habitos")
  var msgVazio = document.getElementById("msg-vazio")
  var hoje = pegarHoje()

  lista.innerHTML = ""

  if (habitos.length == 0) {
    msgVazio.style.display = "block"
    return
  }

  msgVazio.style.display = "none"

  for (var i = 0; i < habitos.length; i++) {
    var h = habitos[i]
    var foiFeito = h.historico[hoje] == true

    var li = document.createElement("li")
    li.className = "list-group-item item-habito d-flex align-items-center gap-2" + (foiFeito ? " feito" : "")
    li.id = "item-" + h.id

    li.innerHTML =
      "<input type='checkbox' class='form-check-input' id='chk-" + h.id + "' " + (foiFeito ? "checked" : "") + ">" +
      "<label for='chk-" + h.id + "' style='cursor:pointer;flex-grow:1'>" + h.nome + "</label>" +
      "<span class='badge bg-secondary'>" + h.categoria + "</span>"

    // evento de marcar o checkbox
    li.querySelector("input").addEventListener("change", function(e) {
      var idHabito = this.id.replace("chk-", "")
      marcarHabito(idHabito, this.checked)
    })

    lista.appendChild(li)
  }
}

// mostra a tabela de streaks
function mostrarTabela() {
  var tbody = document.getElementById("tabela-body")
  tbody.innerHTML = ""

  if (habitos.length == 0) {
    tbody.innerHTML = "<tr><td colspan='4' class='text-center'>Nenhum habito.</td></tr>"
    return
  }

  for (var i = 0; i < habitos.length; i++) {
    var h = habitos[i]
    var streak = calcularStreak(h)

    var tr = document.createElement("tr")
    tr.innerHTML =
      "<td>" + h.nome + "</td>" +
      "<td>" + h.categoria + "</td>" +
      "<td><span class='badge bg-warning text-dark'>🔥 " + streak + " dias</span></td>" +
      "<td><button class='btn btn-danger btn-sm' onclick=\"abrirModal('" + h.id + "', '" + h.nome + "')\">Remover</button></td>"

    tbody.appendChild(tr)
  }
}

// mostra o progresso semanal em accordion
function mostrarSemanal() {
  var accordion = document.getElementById("accordion-semanal")
  accordion.innerHTML = ""

  if (habitos.length == 0) {
    accordion.innerHTML = "<p class='text-muted'>Nenhum habito cadastrado.</p>"
    return
  }

  var hoje = new Date()

  for (var i = 0; i < habitos.length; i++) {
    var h = habitos[i]

    var caixas = ""
    for (var d = 6; d >= 0; d--) {
      var dia = new Date(hoje)
      dia.setDate(hoje.getDate() - d)
      var chave = dia.toISOString().split("T")[0]
      var nomeDia = diasSemana[dia.getDay()]
      var feito = h.historico[chave] == true
      var eHoje = d == 0

      var classe = "caixa-dia"
      if (feito) classe = classe + " concluido"
      else if (eHoje) classe = classe + " hoje"

      caixas +=
        "<div style='display:inline-block;text-align:center;margin:2px'>" +
          "<div class='" + classe + "'>" + (feito ? "✔" : "") + "</div>" +
          "<div style='font-size:10px'>" + nomeDia + "</div>" +
        "</div>"
    }

    var item = document.createElement("div")
    item.className = "accordion-item"
    item.innerHTML =
      "<h2 class='accordion-header'>" +
        "<button class='accordion-button " + (i != 0 ? "collapsed" : "") + "' type='button' " +
          "data-bs-toggle='collapse' data-bs-target='#col-" + h.id + "'>" +
          h.nome +
        "</button>" +
      "</h2>" +
      "<div id='col-" + h.id + "' class='accordion-collapse collapse " + (i == 0 ? "show" : "") + "' data-bs-parent='#accordion-semanal'>" +
        "<div class='accordion-body'>Ultimos 7 dias:<br><br>" + caixas + "</div>" +
      "</div>"

    accordion.appendChild(item)
  }
}

// chama todas as funcoes de mostrar de uma vez
function atualizarTela() {
  mostrarLista()
  mostrarTabela()
  mostrarSemanal()
  atualizarProgresso()
}

// adiciona um novo habito
function adicionarHabito(nome, categoria) {
  var novoHabito = {
    id: criarId(),
    nome: nome,
    categoria: categoria,
    historico: {}
  }

  habitos.push(novoHabito)
  salvarHabitos()
  atualizarTela()
  mostrarAlerta("Habito adicionado com sucesso!", "success")
}

// marca ou desmarca o habito no dia de hoje
function marcarHabito(id, feito) {
  for (var i = 0; i < habitos.length; i++) {
    if (habitos[i].id == id) {
      habitos[i].historico[pegarHoje()] = feito
      break
    }
  }

  salvarHabitos()
  atualizarTela()
}

// remove o habito do array
function removerHabito(id) {
  var novosHabitos = []

  for (var i = 0; i < habitos.length; i++) {
    if (habitos[i].id != id) {
      novosHabitos.push(habitos[i])
    }
  }

  habitos = novosHabitos
  salvarHabitos()
  atualizarTela()
  mostrarAlerta("Habito removido.", "danger")
}

// abre o modal perguntando se quer remover
function abrirModal(id, nome) {
  idExcluir = id
  document.getElementById("nome-excluir").innerText = nome
  var modal = new bootstrap.Modal(document.getElementById("modal-excluir"))
  modal.show()
}

// quando a pagina carrega
window.onload = function() {

  carregarHabitos()

  // mostra a data de hoje na navbar
  var hoje = new Date()
  document.getElementById("data-hoje").innerText = hoje.toLocaleDateString("pt-BR")

  atualizarTela()

  // evento do formulario
  document.getElementById("form-habito").addEventListener("submit", function(e) {
    e.preventDefault()

    var nome = document.getElementById("nome-habito").value
    var categoria = document.getElementById("categoria").value

    if (nome == "") {
      mostrarAlerta("Escreva o nome do habito!", "warning")
      return
    }
    if (categoria == "") {
      mostrarAlerta("Selecione uma categoria!", "warning")
      return
    }

    adicionarHabito(nome, categoria)

    // limpa o formulario
    document.getElementById("nome-habito").value = ""
    document.getElementById("categoria").value = ""
  })

  // evento do botao de confirmar remocao
  document.getElementById("btn-excluir").addEventListener("click", function() {
    removerHabito(idExcluir)
    bootstrap.Modal.getInstance(document.getElementById("modal-excluir")).hide()
  })

}
