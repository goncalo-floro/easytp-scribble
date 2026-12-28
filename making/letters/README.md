# Treinar o leitor de letras

Só é preciso para o melhorar. Numa pasta à parte: instala com o npm os tipos de letra `@fontsource/...` (manuscritos, todos livres) e as listas de palavras `an-array-of-english-words`, `-portuguese-words`, `-spanish-words`, `-french-words` e `-german-words`, e com o pip `jax`, `optax`, `opencv-python`, `pillow`, `fonttools` e `brotli`.

```bash
python samples.py 99 3000                       # exemplos para medir
for i in 1 2 3 4 5 6; do python samples.py $i 50000; done
python train.py 8000                            # guarda em m.pkl
python ../letters-export.py m.pkl               # passa-o para ui/
```
