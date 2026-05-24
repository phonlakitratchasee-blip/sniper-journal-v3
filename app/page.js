'use client';

import { useEffect, useMemo, useState } from 'react';

export default function TradingJournalApp() {
  const [trades, setTrades] = useState([]);

  const [form, setForm] = useState({
    pair: '',
    bias: 'Bullish',
    setup: 'FVG',
    entry: '',
    sl: '',
    tp: '',
    rr: '',
    session: 'London',
    result: 'Win',
    grade: 'A',
    notes: '',
    screenshot: '',
    checklist: {
      htf: false,
      liquidity: false,
      mss: false,
      displacement: false,
      fvg: false,
      session: false,
    },
  });

  useEffect(() => {
    const savedTrades = localStorage.getItem('sniper-journal-trades');

    if (savedTrades) {
      setTrades(JSON.parse(savedTrades));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sniper-journal-trades', JSON.stringify(trades));
  }, [trades]);

  const stats = useMemo(() => {
    const totalTrades = trades.length;

    const wins = trades.filter((t) => t.result === 'Win').length;

    const winRate =
      totalTrades > 0
        ? `${Math.round((wins / totalTrades) * 100)}%`
        : '0%';

    const rrValues = trades
      .map((t) => Number(t.rr))
      .filter((v) => !isNaN(v));

    const avgRR =
      rrValues.length > 0
        ? (
            rrValues.reduce((a, b) => a + b, 0) / rrValues.length
          ).toFixed(2)
        : '0';

    const sessions = {};

    trades.forEach((trade) => {
      if (trade.result === 'Win') {
        sessions[trade.session] =
          (sessions[trade.session] || 0) + 1;
      }
    });

    const bestSession =
      Object.keys(sessions).length > 0
        ? Object.keys(sessions).reduce((a, b) =>
            sessions[a] > sessions[b] ? a : b
          )
        : '-';

    return {
      totalTrades,
      winRate,
      avgRR,
      bestSession,
    };
  }, [trades]);

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleChecklist = (field) => {
    setForm((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [field]: !prev.checklist[field],
      },
    }));
  };

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        screenshot: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  };

  const saveTrade = () => {
    if (!form.pair || !form.entry || !form.sl || !form.tp) {
      alert('Please fill Pair / Entry / SL / TP');
      return;
    }

    const newTrade = {
      ...form,
      id: Date.now(),
    };

    setTrades((prev) => [newTrade, ...prev]);

    setForm({
      pair: '',
      bias: 'Bullish',
      setup: 'FVG',
      entry: '',
      sl: '',
      tp: '',
      rr: '',
      session: 'London',
      result: 'Win',
      grade: 'A',
      notes: '',
      screenshot: '',
      checklist: {
        htf: false,
        liquidity: false,
        mss: false,
        displacement: false,
        fvg: false,
        session: false,
      },
    });
  };

  const deleteTrade = (id) => {
    setTrades((prev) => prev.filter((trade) => trade.id !== id));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold">
            Sniper Trading Journal
          </h1>

          <p className="text-zinc-400 mt-2">
            MTF • Market Structure • Liquidity • FVG • IFVG • MSS
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Trades" value={stats.totalTrades} />
          <StatCard title="Winrate" value={stats.winRate} />
          <StatCard title="Average RR" value={stats.avgRR} />
          <StatCard title="Best Session" value={stats.bestSession} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-semibold">
                Sniper Checklist
              </h2>

              <span className="text-sm text-zinc-400">
                Before Entry
              </span>
            </div>

            <div className="space-y-3">
              <ChecklistItem
                checked={form.checklist.htf}
                onClick={() => handleChecklist('htf')}
                label="HTF Bias Confirmed"
              />

              <ChecklistItem
                checked={form.checklist.liquidity}
                onClick={() => handleChecklist('liquidity')}
                label="Liquidity Sweep"
              />

              <ChecklistItem
                checked={form.checklist.mss}
                onClick={() => handleChecklist('mss')}
                label="MSS Confirmed"
              />

              <ChecklistItem
                checked={form.checklist.displacement}
                onClick={() => handleChecklist('displacement')}
                label="Strong Displacement"
              />

              <ChecklistItem
                checked={form.checklist.fvg}
                onClick={() => handleChecklist('fvg')}
                label="FVG / IFVG Respect"
              />

              <ChecklistItem
                checked={form.checklist.session}
                onClick={() => handleChecklist('session')}
                label="Killzone Session"
              />
            </div>
          </div>

          <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-2xl font-semibold mb-5">
              Trade Execution
            </h2>

            <div className="space-y-4">
              <input
                value={form.pair}
                onChange={(e) =>
                  handleChange('pair', e.target.value)
                }
                placeholder="Pair (XAUUSD/BTCUSD)"
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <select
                value={form.bias}
                onChange={(e) =>
                  handleChange('bias', e.target.value)
                }
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              >
                <option>Bullish</option>
                <option>Bearish</option>
              </select>

              <select
                value={form.setup}
                onChange={(e) =>
                  handleChange('setup', e.target.value)
                }
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              >
                <option>FVG</option>
                <option>IFVG</option>
                <option>OB Reject</option>
                <option>MSS Confirm</option>
                <option>Breaker Block</option>
              </select>

              <input
                value={form.entry}
                onChange={(e) =>
                  handleChange('entry', e.target.value)
                }
                placeholder="Entry Price"
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <input
                value={form.sl}
                onChange={(e) =>
                  handleChange('sl', e.target.value)
                }
                placeholder="Stop Loss"
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <input
                value={form.tp}
                onChange={(e) =>
                  handleChange('tp', e.target.value)
                }
                placeholder="Take Profit"
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <input
                value={form.rr}
                onChange={(e) =>
                  handleChange('rr', e.target.value)
                }
                placeholder="RR (Example 3.5)"
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <select
                value={form.session}
                onChange={(e) =>
                  handleChange('session', e.target.value)
                }
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              >
                <option>London</option>
                <option>New York</option>
                <option>Asia</option>
              </select>

              <select
                value={form.result}
                onChange={(e) =>
                  handleChange('result', e.target.value)
                }
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              >
                <option>Win</option>
                <option>Loss</option>
                <option>BE</option>
              </select>

              <select
                value={form.grade}
                onChange={(e) =>
                  handleChange('grade', e.target.value)
                }
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              >
                <option>A+</option>
                <option>A</option>
                <option>B</option>
                <option>C</option>
                <option>FOMO</option>
              </select>

              <textarea
                value={form.notes}
                onChange={(e) =>
                  handleChange('notes', e.target.value)
                }
                placeholder="Trade Notes / Psychology"
                rows={5}
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="w-full bg-zinc-800 rounded-xl p-3 outline-none"
              />

              <button
                onClick={saveTrade}
                className="w-full bg-white text-black rounded-xl p-3 font-semibold hover:opacity-90 transition"
              >
                Save Trade
              </button>
            </div>
          </div>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 overflow-auto">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-semibold">
              Backtest Journal
            </h2>

            <span className="text-sm text-zinc-400">
              Execution Data
            </span>
          </div>

          {trades.length === 0 ? (
            <div className="text-center py-10 text-zinc-500">
              No trades yet
            </div>
          ) : (
            <div className="space-y-4">
              {trades.map((trade) => (
                <div
                  key={trade.id}
                  className="bg-zinc-800 rounded-2xl p-5"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                      <div className="flex gap-2 flex-wrap mb-2">
                        <span className="bg-zinc-700 px-3 py-1 rounded-lg text-sm">
                          {trade.pair}
                        </span>

                        <span className="bg-zinc-700 px-3 py-1 rounded-lg text-sm">
                          {trade.setup}
                        </span>

                        <span className="bg-zinc-700 px-3 py-1 rounded-lg text-sm">
                          RR {trade.rr}
                        </span>

                        <span
                          className={`px-3 py-1 rounded-lg text-sm ${
                            trade.result === 'Win'
                              ? 'bg-green-500/20 text-green-400'
                              : trade.result === 'Loss'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {trade.result}
                        </span>
                      </div>

                      <p className="text-zinc-300 text-sm">
                        {trade.bias} • {trade.session} • Grade {trade.grade}
                      </p>

                      <p className="text-zinc-400 mt-3 text-sm">
                        {trade.notes}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteTrade(trade.id)}
                      className="bg-red-500/20 text-red-400 px-4 py-2 rounded-xl"
                    >
                      Delete
                    </button>
                  </div>

                  {trade.screenshot && (
                    <img
                      src={trade.screenshot}
                      alt="trade"
                      className="mt-4 rounded-2xl border border-zinc-700"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
          <h2 className="text-2xl font-semibold mb-4">
            Sniper Model Rules
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-zinc-300">
            <div className="bg-zinc-800 rounded-xl p-4">
              <h3 className="font-semibold text-lg mb-2">
                Buy Model
              </h3>

              <ul className="space-y-2 text-sm">
                <li>• D1 / H4 Bullish Bias</li>
                <li>• Sweep Sell-Side Liquidity</li>
                <li>• Bullish MSS</li>
                <li>• Strong Displacement</li>
                <li>• FVG / IFVG Hold</li>
                <li>• Enter at Discount Zone</li>
              </ul>
            </div>

            <div className="bg-zinc-800 rounded-xl p-4">
              <h3 className="font-semibold text-lg mb-2">
                Sell Model
              </h3>

              <ul className="space-y-2 text-sm">
                <li>• D1 / H4 Bearish Bias</li>
                <li>• Sweep Buy-Side Liquidity</li>
                <li>• Bearish MSS</li>
                <li>• Strong Displacement</li>
                <li>• FVG / IFVG Hold</li>
                <li>• Enter at Premium Zone</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800">
      <p className="text-zinc-400 text-sm">{title}</p>

      <h2 className="text-3xl font-bold mt-2">{value}</h2>
    </div>
  );
}

function ChecklistItem({ checked, onClick, label }) {
  return (
    <label className="flex items-center gap-3 bg-zinc-800 rounded-xl p-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={onClick}
        className="w-5 h-5"
      />

      <span>{label}</span>
    </label>
  );
}