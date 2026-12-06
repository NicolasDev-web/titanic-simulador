// Percorre cada árvore e faz a média das probabilidades (igual ao predict_proba)
function prever(modelo, valores) {
  let soma = 0;
  for (const a of modelo.arvores) {
    let no = 0;
    while (a.e[no] !== -1) {
      no = Math.fround(valores[a.f[no]]) <= a.t[no] ? a.e[no] : a.d[no];
    }
    soma += a.p[no];
  }
  return soma / modelo.arvores.length;
}

function iniciar() {
  const el = (id) => document.getElementById(id);

  if (typeof MODELO === "undefined") {
    el("info").textContent = "modelo.js não encontrado. Rode: .venv/bin/python scripts/gerar_simulador.py";
    el("info").className = "erro";
    return;
  }

  const nomes = {
    classe: "Classe", sexo: "Sexo", idade: "Idade",
    qntd_irmaos: "Irmãos/cônjuge", qtnd_pais: "Pais/filhos", valor_tarifa: "Tarifa",
  };
  const pct = (v) => (v * 100).toFixed(1).replace(".", ",") + "%";

  el("info").textContent = `Random Forest · acurácia na validação: ${pct(MODELO.acuracia)}`;

  MODELO.features
    .map((f, i) => [f, MODELO.importancias[i]])
    .sort((a, b) => b[1] - a[1])
    .forEach(([f, v]) => {
      el("importancias").insertAdjacentHTML("beforeend",
        `<div class="imp"><span>${nomes[f]}</span><div class="barra"><div style="width:${v * 100}%"></div></div><span>${pct(v)}</span></div>`);
    });

  function atualizar() {
    el("v_idade").textContent = el("idade").value;
    if (MODELO.features.some((f) => el(f).value === "")) {
      el("prob").textContent = "–";
      el("veredito").textContent = "Preencha todos os campos.";
      el("barra").style.width = "0";
      el("medidor").style.setProperty("--nivel", "0%");
      delete el("medidor").dataset.p;
      return;
    }
    const p = prever(MODELO, MODELO.features.map((f) => Number(el(f).value)));
    el("prob").textContent = pct(p);
    el("barra").style.width = p * 100 + "%";
    el("medidor").style.setProperty("--nivel", p * 100 + "%");
    el("medidor").dataset.p = p;
    el("veredito").textContent = p > 0.5 ? "🛟 Salvo num bote!" : "🧊 Perdido no Atlântico…";
  }

  // Ao trocar a classe, sugere a tarifa mediana daquela classe
  const sugerirTarifa = () => { el("valor_tarifa").value = MODELO.tarifaMediana[el("classe").value].toFixed(2); };

  el("classe").addEventListener("change", () => { sugerirTarifa(); atualizar(); });
  el("form").addEventListener("input", atualizar);
  el("form").addEventListener("submit", (e) => e.preventDefault());
  sugerirTarifa();
  atualizar();
}

if (typeof document !== "undefined") iniciar();
else module.exports = prever;
