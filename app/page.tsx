"use client";

import { useState } from "react";

const buttons = [
  ["C", "÷", "×", "−"],
  ["7", "8", "9", "+"],
  ["4", "5", "6", "="],
  ["1", "2", "3", "."],
  ["0"],
];

const toOperator = (value: string) => {
  if (value === "÷") return "/";
  if (value === "×") return "*";
  if (value === "−") return "-";
  return value;
};

export default function Home() {
  const [display, setDisplay] = useState("0");

  const append = (value: string) => {
    if (value === "C") {
      setDisplay("0");
      return;
    }

    if (value === "=") {
      calculate();
      return;
    }

    const char = toOperator(value);

    if (display === "0" && char !== ".") {
      if (["+", "-", "*", "/"].includes(char)) {
        setDisplay("0" + char);
      } else {
        setDisplay(char);
      }
      return;
    }

    setDisplay((current) => current + char);
  };

  const calculate = async () => {
    try {
      const expr = display;

      // Tenta extrair duas parcelas e um operador simples: valor1 <op> valor2
      const match = expr.match(/(-?\d+(?:\.\d+)?)([+\-*/])(-?\d+(?:\.\d+)?)/);
      if (match) {
        const valor1 = match[1];
        const operator = match[2];
        const valor2 = match[3];

        const endpointMap: Record<string, string> = {
          "+": "adicao",
          "-": "subtracao",
          "*": "multiplicacao",
          "/": "divisao",
        };

        const endpoint = endpointMap[operator];
        if (endpoint) {
          const res = await fetch(`http://localhost:5000/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ valor1, valor2 }),
          });

          if (!res.ok) throw new Error("API error");

          const data = await res.json();
          const result = (data as any).result ?? (data as any).value ?? data;
          setDisplay(String(result));
          return;
        }
      }

      // Fallback local (quando não houver match de dois operandos simples)
      const safeExpression = expr.replace(/[^0-9.+\-*\/() ]/g, "");
      // eslint-disable-next-line no-new-func
      const result = Function(`return ${safeExpression}`)();
      setDisplay(String(result));
    } catch (err) {
      setDisplay("Erro");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-slate-900/95 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <header className="mb-6 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Calculadora Moderna</p>
          <h1 className="mt-2 text-3xl font-semibold">Faça seus cálculos</h1>
        </header>

        <div className="mb-6 rounded-3xl border border-white/10 bg-slate-800 p-5 text-right text-4xl font-medium text-white shadow-inner shadow-black/20">
          {display}
        </div>

        <div className="grid gap-4">
          {buttons.map((row, rowIndex) => (
            <div key={rowIndex} className={`grid ${row.length === 1 ? "grid-cols-1" : "grid-cols-4"} gap-4`}>
              {row.map((label) => {
                const isOperator = ["÷", "×", "−", "+", "=", "C"].includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => append(label)}
                    className={`min-h-[64px] rounded-3xl text-xl font-semibold transition duration-200 ${
                      label === "C"
                        ? "bg-red-500/90 text-white hover:bg-red-500"
                        : label === "="
                        ? "bg-emerald-500/90 text-slate-950 hover:bg-emerald-500"
                        : isOperator
                        ? "bg-white/10 text-white hover:bg-white/20"
                        : "bg-slate-700/90 text-white hover:bg-slate-600"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
