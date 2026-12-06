# 🚢 Titanic: simulador de sobrevivência

Você sobreviveria ao Titanic? Este projeto vai do **ETL dos dados** até uma **aplicação interativa no navegador**: preencha seu bilhete de embarque, veja a chance de sobrevivência calculada por um modelo de Machine Learning e zarpe rumo ao iceberg.

Projeto desenvolvido nos estudos do curso na **Digital College**.

![Animação: o navio bate no iceberg, parte ao meio e afunda](docs/imagens/demo.gif)

## ✨ O que tem aqui

- **Notebook de ETL e modelagem**, comentado passo a passo.
- **Random Forest** (100 árvores, profundidade 5) com **78,21% de acurácia** na validação.
- **Simulador web** com tema de 1912, que roda direto no navegador, sem servidor e sem internet.
- **Animação da colisão**: alerta, impacto, navio partindo ao meio, botes salva-vidas, sinalizadores e o destino do seu passageiro.

![Tela do simulador com o bilhete de embarque e a probabilidade](docs/imagens/simulador.png)

## ▶️ Como usar o simulador

```bash
git clone https://github.com/NicolasDev-web/titanic-simulador.git
cd titanic-simulador
```

Abra o arquivo `app/index.html` no navegador. É só isso.

1. Escolha classe, passageiro, idade, familiares a bordo e tarifa.
2. Veja a probabilidade de sobrevivência mudar na hora.
3. Clique em **⚓ Zarpar rumo ao iceberg**.

## 🧪 Como rodar o notebook

Precisa de Python 3. Baixe os dados conforme [dados/README.md](dados/README.md) e depois:

```bash
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Abra `notebooks/etl_titanic.ipynb` no VS Code ou Jupyter e selecione o kernel do `.venv`.

Para treinar de novo e atualizar o modelo usado pelo simulador:

```bash
python scripts/gerar_simulador.py
```

## 🔄 Como funciona

```
dados/train.csv ──► ETL (pandas) ──► Random Forest (scikit-learn)
                                              │
                                  scripts/gerar_simulador.py
                                              ▼
                       app/js/modelo.js ──► app/index.html (navegador)
```

| Etapa | O que acontece |
|---|---|
| **Extract** | Leitura do CSV do Kaggle |
| **Transform** | Colunas em português, idades ausentes preenchidas com a média, indicador de cabine, faixa etária, sexo convertido em número |
| **Modelo** | Divisão 80/20 estratificada e treino do Random Forest |
| **Exportação** | As árvores treinadas viram um arquivo JavaScript |
| **Aplicação** | O JavaScript percorre as árvores e calcula a mesma probabilidade do scikit-learn |

## 📊 O que pesa na decisão do modelo

| Variável | Importância |
|---|---|
| Sexo | 43,7% |
| Tarifa | 21,5% |
| Classe | 13,1% |
| Idade | 12,5% |
| Irmãos / cônjuge | 5,6% |
| Pais / filhos | 3,6% |

## 📁 Estrutura

```
├── app/                  # simulador web
│   ├── index.html
│   ├── css/estilo.css
│   └── js/               # modelo.js (gerado), simulador.js, colisao.js
├── dados/                # coloque aqui os CSVs do Kaggle
├── docs/imagens/         # imagens deste README
├── notebooks/            # ETL e treinamento
├── scripts/              # exportação do modelo para a aplicação
└── requirements.txt
```

## 🧭 Próximos passos

- Validação cruzada, para uma medida de desempenho mais confiável que uma única divisão.
- Calcular a média de idade só com os dados de treino, evitando vazamento para a validação.
- Testar outros modelos e novas variáveis, como o ponto de embarque.

## 📌 Créditos

Dados: [Titanic - Machine Learning from Disaster](https://www.kaggle.com/competitions/titanic) (Kaggle).
Projeto educacional, sem vínculo com a White Star Line.
