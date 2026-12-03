# Tekstherkenning: herkomst van de bestanden

Gebruikt door het tabblad **ZD-code lezen**. Alles wordt vanaf deze map geladen, nooit via een CDN.

| Bestand | Bron | Licentie |
|---|---|---|
| `tesseract.min.js`, `worker.min.js` | npm `tesseract.js` 7.0.0, map `dist/` | Apache-2.0 (`tesseract.js-LICENSE.txt`) |
| `tesseract-core-simd-lstm.js/.wasm` | npm `tesseract.js-core` 7.0.0 | Apache-2.0 (`tesseract.js-core-LICENSE.txt`) |
| `tesseract-core-lstm.js/.wasm` | idem, voor toestellen zonder WebAssembly-SIMD (oudere iPhones) | idem |
| `eng.traineddata.gz` | `tesseract-ocr/tessdata_fast`, `eng.traineddata`, commit 87416418657359cb625c412a48b6e1d6d41c29bd, uitgekleed (zie hieronder) | Apache-2.0 |

De app kiest zelf de kern: met SIMD-ondersteuning `tesseract-core-simd-lstm`, anders `tesseract-core-lstm`. Alleen de LSTM-kernen zijn meegeleverd; de oudere herkenning (legacy) is niet nodig.

## Uitgekleed taalmodel

Het originele `eng.traineddata` (fast) is 4,1 MB, waarvan 3,7 MB woordenlijsten (dawgs). Die zijn niet nodig: we zoeken geen woorden, alleen ZD en cijfers. Bewaard zijn alleen de onderdelen `lstm`, `lstm-unicharset`, `lstm-recoder` en `version` (samen 0,41 MB, gecomprimeerd 0,37 MB).

Opnieuw maken (Python 3):

```python
import struct, gzip
d = open("eng.traineddata", "rb").read()
n = struct.unpack("<i", d[:4])[0]
offs = struct.unpack("<%dq" % n, d[4:4 + 8 * n])
parts = {}
for i, o in enumerate(offs):
    if o < 0: continue
    nxt = min([x for x in offs[i + 1:] if x >= 0] + [len(d)])
    parts[i] = d[o:nxt]
KEEP = [17, 21, 22, 23]          # lstm, lstm-unicharset, lstm-recoder, version
cur, new, body = 4 + 8 * n, [-1] * n, b""
for i in range(n):
    if i in KEEP and i in parts:
        new[i] = cur; body += parts[i]; cur += len(parts[i])
out = struct.pack("<i", n) + struct.pack("<%dq" % n, *new) + body
open("eng.traineddata.gz", "wb").write(gzip.compress(out, 9))
```
