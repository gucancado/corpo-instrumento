# Corpo-Instrumento

Instrumento musical generativo controlado pelo movimento do corpo, via webcam.
Arquivo único client-side: captura de pose (MediaPipe Tasks Vision) + síntese
de música eletrônica em tempo real (Tone.js). Dance e o gesto vira melodia,
harmonia e batida.

**Ao vivo:** https://gucancado.github.io/corpo-instrumento/

## Como usar

Abra o link acima **no Safari do iPhone** (ou em Chrome/desktop), toque em
"Ativar câmera e som", permita o acesso à câmera e comece a se mover. É preciso
HTTPS: `getUserMedia` (câmera) só funciona em contexto seguro — por isso o
GitHub Pages (HTTPS) e não `file://`.

## Mapeamento gesto → som

| Movimento | Som |
|---|---|
| Posição horizontal do tronco | troca o acorde (Am → F → C → G) |
| Mão direita — altura | nota da melodia (pentatônica de Lá menor, com glide) |
| Mão direita — velocidade | presença/volume da melodia |
| Energia geral do corpo | densidade da batida + brilho do filtro |
| Mão esquerda — altura | eco / delay feedback |
| Distância entre as mãos | tamanho do espaço (reverb) |

## Stack

- Captura: webcam via `getUserMedia`.
- Pose: MediaPipe Tasks Vision (`PoseLandmarker`, modelo `pose_landmarker_lite`).
- Síntese: Tone.js 14.8.49.
- Motor de ritmo (densidade contínua) em `rhythm.mjs`, testado com `node --test`
  (`rhythm.test.mjs`).

100% client-side, sem backend. `serve.mjs` é só para desenvolvimento local
(`http://localhost:8000`).
