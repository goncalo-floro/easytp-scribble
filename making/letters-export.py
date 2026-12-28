"""Passa o que a rede aprendeu para ui/weights.js, em números de 8 bits. Uso: python making/letters-export.py m.pkl"""
import base64, json, os, pickle, sys
import numpy as np
P, S = pickle.load(open(sys.argv[1], "rb")); data, scales, bias = b"", [], []
def put(w, b):
    global data
    s = np.maximum(np.abs(w).reshape(-1, w.shape[-1]).max(0), 1e-8) / 127; data += np.clip(np.round(w / s), -127, 127).astype("i1").tobytes()
    scales.append([float(f"{v:.4g}") for v in s]); bias.append([float(f"{v:.4g}") for v in b])
for i in range(8):
    k = P[f"g{i}"] / np.sqrt(S[f"v{i}"] + 1e-5); put(P[f"w{i}"] * k, P[f"b{i}"] - S[f"m{i}"] * k)
put(P["o"], P["ob"])
ui = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ui")
text, note = base64.b64encode(data).decode(), "// O que o leitor de letras aprendeu. Feito por making/letters-export.py: não se muda à mão.\n"
half = len(text) // 2  # em dois ficheiros: o diretório de plugins do Claude só aceita até 256 KB em cada um
open(os.path.join(ui, "weights-1.js"), "w").write(note + "globalThis.LETTER_WEIGHTS = " + json.dumps({"scales": scales, "bias": bias, "data": text[:half]}, separators=(",", ":")) + ";\n")
open(os.path.join(ui, "weights-2.js"), "w").write(note + "globalThis.LETTER_WEIGHTS.data += " + json.dumps(text[half:]) + ";\n")
print(len(text))
