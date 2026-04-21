# Money Management Calculator (Web)

Versi web modern dari template kalkulator money management trading.

Stack:
- React 19
- TypeScript
- Vite
- CSS custom (responsive, animated)

Fitur utama:
- Input modal, buy, stop loss, TP1, TP2, TP3
- Hitung lot ideal untuk risk 2%, 1.5%, 1%
- Hitung dana yang digunakan dan persentase modal
- Hitung reward (%), risk:reward ratio, dan proyeksi P/L
- Tampilan dark trading theme dengan aksen kuning-oranye

## Menjalankan Project

```bash
npm install
npm run dev
```

Buka di browser: http://localhost:5173

## Build dan Lint

```bash
npm run build
npm run lint
```

## Catatan Perhitungan

- Risk per share = buy - stop loss
- Lot ideal dibulatkan ke bawah agar tetap sesuai batas risiko
- Risk : reward minimal yang direkomendasikan adalah 1 : 2
