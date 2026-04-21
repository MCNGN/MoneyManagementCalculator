import { useMemo, useState } from "react";
import "./App.css";

type RiskRow = {
  riskPct: number;
  riskAmount: number;
  idealShares: number;
  idealLots: number;
  capitalUsed: number;
  capitalUsedPct: number;
};

const RISK_LEVELS = [2, 1.5, 1];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

const formatNumber = (value: number, fractionDigits = 0) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Number.isFinite(value) ? value : 0);

const parseInputNumber = (rawValue: string) => {
  const numericOnly = rawValue.replace(/[^\d]/g, "");
  return numericOnly ? Number(numericOnly) : 0;
};

const toPercent = (value: number, fractionDigits = 2) =>
  `${formatNumber(value, fractionDigits)}%`;

function App() {
  const [capital, setCapital] = useState(100_000_000);
  const [buyPrice, setBuyPrice] = useState(1000);
  const [stopLoss, setStopLoss] = useState(900);
  const [takeProfits, setTakeProfits] = useState([1200, 1300, 1400]);

  const normalizedTakeProfits = useMemo(
    () => [0, 1, 2].map((index) => takeProfits[index] ?? 0),
    [takeProfits],
  );

  const riskPerShare = buyPrice - stopLoss;
  const riskPctOfEntry = buyPrice > 0 ? (riskPerShare / buyPrice) * 100 : 0;
  const isValidTrade = buyPrice > 0 && stopLoss > 0 && riskPerShare > 0;

  const maxLossPolicyPct = 10;
  const maxLossPolicyAmount = (capital * maxLossPolicyPct) / 100;

  const riskRows = useMemo<RiskRow[]>(() => {
    if (!isValidTrade || capital <= 0) {
      return RISK_LEVELS.map((riskPct) => ({
        riskPct,
        riskAmount: 0,
        idealShares: 0,
        idealLots: 0,
        capitalUsed: 0,
        capitalUsedPct: 0,
      }));
    }

    return RISK_LEVELS.map((riskPct) => {
      const riskAmount = (capital * riskPct) / 100;
      const idealLots = Math.floor(riskAmount / (riskPerShare * 100));
      const idealShares = Math.max(idealLots, 0) * 100;
      const capitalUsed = idealShares * buyPrice;
      const capitalUsedPct = capital > 0 ? (capitalUsed / capital) * 100 : 0;

      return {
        riskPct,
        riskAmount,
        idealShares,
        idealLots,
        capitalUsed,
        capitalUsedPct,
      };
    });
  }, [buyPrice, capital, isValidTrade, riskPerShare]);

  const projectionRows = useMemo(() => {
    return riskRows.map((riskRow) => {
      const stopLossProjection =
        riskRow.idealShares * Math.max(riskPerShare, 0);
      const takeProfitProjection = normalizedTakeProfits.map(
        (tp) => riskRow.idealShares * Math.max(tp - buyPrice, 0),
      );

      return {
        riskPct: riskRow.riskPct,
        stopLossProjection,
        takeProfitProjection,
      };
    });
  }, [buyPrice, normalizedTakeProfits, riskPerShare, riskRows]);

  const rewardData = useMemo(() => {
    return normalizedTakeProfits.map((tp) => {
      const rewardPoint = tp - buyPrice;
      const rewardPct = buyPrice > 0 ? (rewardPoint / buyPrice) * 100 : 0;
      const riskRewardRatio = isValidTrade ? rewardPoint / riskPerShare : 0;

      return {
        tp,
        rewardPoint,
        rewardPct,
        riskRewardRatio,
      };
    });
  }, [buyPrice, isValidTrade, normalizedTakeProfits, riskPerShare]);

  const handleTakeProfitChange = (index: number, value: number) => {
    setTakeProfits((current) => {
      const next = [current[0] ?? 0, current[1] ?? 0, current[2] ?? 0];
      next[index] = value;
      return next;
    });
  };

  return (
    <main className="app-shell">
      <div className="ambient-grid" aria-hidden="true" />
      <div className="ambient-glow" aria-hidden="true" />

      <section className="dashboard">
        <header className="headline reveal">
          <p className="eyebrow">Kelas Trading Si Koko Saham</p>
          <h1>Money Management Calculator</h1>
          <p className="subtitle">
            Isi angka pada input kuning untuk menghitung lot ideal dan proyeksi
            profit.
          </p>
        </header>

        <div className="layout">
          <article className="panel input-panel reveal delay-1">
            <h2>Input Posisi</h2>
            <div className="input-grid">
              <label>
                Modal
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(capital)}
                  onChange={(event) =>
                    setCapital(parseInputNumber(event.target.value))
                  }
                />
              </label>
              <label>
                Buy
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(buyPrice)}
                  onChange={(event) =>
                    setBuyPrice(parseInputNumber(event.target.value))
                  }
                />
              </label>
              <label>
                Stop Loss
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(stopLoss)}
                  onChange={(event) =>
                    setStopLoss(parseInputNumber(event.target.value))
                  }
                />
              </label>
              <label>
                Target Profit 1
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(normalizedTakeProfits[0])}
                  onChange={(event) =>
                    handleTakeProfitChange(
                      0,
                      parseInputNumber(event.target.value),
                    )
                  }
                />
              </label>
              <label>
                Target Profit 2
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(normalizedTakeProfits[1])}
                  onChange={(event) =>
                    handleTakeProfitChange(
                      1,
                      parseInputNumber(event.target.value),
                    )
                  }
                />
              </label>
              <label>
                Target Profit 3
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(normalizedTakeProfits[2])}
                  onChange={(event) =>
                    handleTakeProfitChange(
                      2,
                      parseInputNumber(event.target.value),
                    )
                  }
                />
              </label>
            </div>
            {!isValidTrade && (
              <p className="warn">
                Stop loss harus di bawah harga buy agar perhitungan valid.
              </p>
            )}
          </article>

          <article className="panel risk-principles reveal delay-2">
            <h2>Prinsip Risk Management</h2>
            <ol>
              <li>Selalu gunakan stop loss.</li>
              <li>Say no to average down.</li>
              <li>Risk : reward minimal 1 : 2.</li>
              <li>Maksimal loss 10%.</li>
              <li>Max risk per trade 2%.</li>
              <li>Dana ideal dipakai 25% - 30% modal.</li>
            </ol>
          </article>
        </div>

        <section className="stats reveal delay-3">
          <div className="stat-card red">
            <p>Risk per Share</p>
            <strong>{formatNumber(Math.max(riskPerShare, 0))}</strong>
          </div>
          <div className="stat-card orange">
            <p>Risk %</p>
            <strong>{toPercent(Math.max(riskPctOfEntry, 0))}</strong>
          </div>
          <div className="stat-card neutral">
            <p>Max Loss Policy (10%)</p>
            <strong>{formatCurrency(maxLossPolicyAmount)}</strong>
          </div>
          <div className="stat-card green">
            <p>Best RR</p>
            <strong>
              {`1 : ${formatNumber(
                Math.max(...rewardData.map((item) => item.riskRewardRatio), 0),
                2,
              )}`}
            </strong>
          </div>
        </section>

        <div className="layout bottom-layout reveal delay-4">
          <article className="panel table-panel">
            <h2>Lot Ideal</h2>
            <table>
              <thead>
                <tr>
                  <th>Risk</th>
                  <th>Nilai Risk</th>
                  <th>Lot</th>
                  <th>Saham</th>
                </tr>
              </thead>
              <tbody>
                {riskRows.map((row) => (
                  <tr key={row.riskPct}>
                    <td>{toPercent(row.riskPct, 2)}</td>
                    <td>{formatCurrency(row.riskAmount)}</td>
                    <td>{formatNumber(row.idealLots)}</td>
                    <td>{formatNumber(row.idealShares)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="footnote">
              Pembulatan lot ke bawah untuk jaga batas risiko.
            </p>
          </article>

          <article className="panel table-panel">
            <h2>Reward &amp; Risk : Reward</h2>
            <table>
              <thead>
                <tr>
                  <th>Target</th>
                  <th>Reward (Poin)</th>
                  <th>Reward %</th>
                  <th>Risk : Reward</th>
                </tr>
              </thead>
              <tbody>
                {rewardData.map((item, index) => (
                  <tr key={`tp-${index}`}>
                    <td>{`TP ${index + 1} (${formatNumber(item.tp)})`}</td>
                    <td>{formatNumber(Math.max(item.rewardPoint, 0))}</td>
                    <td>{toPercent(Math.max(item.rewardPct, 0))}</td>
                    <td>{`1 : ${formatNumber(Math.max(item.riskRewardRatio, 0), 2)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="footnote">
              Minimal target disarankan pada rasio 1 : 2.
            </p>
          </article>
        </div>

        <div className="layout bottom-layout reveal delay-5">
          <article className="panel table-panel">
            <h2>Dana Yang Digunakan</h2>
            <table>
              <thead>
                <tr>
                  <th>Risk</th>
                  <th>Dana</th>
                  <th>% Modal</th>
                </tr>
              </thead>
              <tbody>
                {riskRows.map((row) => (
                  <tr key={row.riskPct}>
                    <td>{toPercent(row.riskPct, 2)}</td>
                    <td>{formatCurrency(row.capitalUsed)}</td>
                    <td>{toPercent(row.capitalUsedPct)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="footnote">
              Target aman penggunaan modal: 25% - 30% per posisi.
            </p>
          </article>

          <article className="panel table-panel">
            <h2>Proyeksi P/L</h2>
            <table>
              <thead>
                <tr>
                  <th>Risk</th>
                  <th>Stop Loss</th>
                  <th>TP 1</th>
                  <th>TP 2</th>
                  <th>TP 3</th>
                </tr>
              </thead>
              <tbody>
                {projectionRows.map((row) => (
                  <tr key={row.riskPct}>
                    <td>{toPercent(row.riskPct, 2)}</td>
                    <td>{formatCurrency(row.stopLossProjection)}</td>
                    <td>{formatCurrency(row.takeProfitProjection[0])}</td>
                    <td>{formatCurrency(row.takeProfitProjection[1])}</td>
                    <td>{formatCurrency(row.takeProfitProjection[2])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        </div>
      </section>
    </main>
  );
}

export default App;
