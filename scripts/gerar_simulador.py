"""Treina o mesmo modelo do notebooks/etl_titanic.ipynb e exporta para o simulador HTML."""
import json
from pathlib import Path

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split

RAIZ = Path(__file__).resolve().parent.parent
FEATURES = ["classe", "sexo", "idade", "qntd_irmaos", "qtnd_pais", "valor_tarifa"]

# Mesmo tratamento do notebook
df = pd.read_csv(RAIZ / "dados" / "train.csv").rename(columns={
    "Survived": "sobreviventes", "Pclass": "classe", "Sex": "sexo", "Age": "idade",
    "SibSp": "qntd_irmaos", "Parch": "qtnd_pais", "Fare": "valor_tarifa",
})
df["idade"] = df["idade"].fillna(df["idade"].mean()).astype(int)
df["sexo"] = df["sexo"].map({"male": 0, "female": 1})

X, y = df[FEATURES], df["sobreviventes"]
X_treino, X_validacao, y_treino, y_validacao = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
modelo = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
modelo.fit(X_treino, y_treino)
acuracia = accuracy_score(y_validacao, modelo.predict(X_validacao))

arvores = []
for estimador in modelo.estimators_:
    t = estimador.tree_
    valores = t.value[:, 0, :]
    arvores.append({
        "f": t.feature.tolist(),
        "t": t.threshold.tolist(),
        "e": t.children_left.tolist(),
        "d": t.children_right.tolist(),
        "p": (valores[:, 1] / valores.sum(axis=1)).tolist(),
    })

dados = {
    "features": FEATURES,
    "acuracia": float(acuracia),
    "importancias": modelo.feature_importances_.tolist(),
    "tarifaMediana": {int(k): float(v) for k, v in df.groupby("classe")["valor_tarifa"].median().items()},
    "arvores": arvores,
}

saida = RAIZ / "app" / "js"
saida.mkdir(parents=True, exist_ok=True)
(saida / "modelo.js").write_text("const MODELO = " + json.dumps(dados) + ";\n", encoding="utf-8")
print(f"Acurácia: {acuracia:.2%}")
print(f"Modelo exportado para {saida / 'modelo.js'}")
