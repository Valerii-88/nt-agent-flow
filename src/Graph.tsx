import {
  ReactFlow,
  Background,
  useReactFlow,
  ReactFlowProvider,
  useViewport,
} from "@xyflow/react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  UserRound,
  Plus,
  Minus,
  Scan,
  ChevronRight,
  ShieldCheck,
  Check,
  X,
  FileText,
  GitBranch,
  Activity,
  Boxes,
  BookOpen,
  ClipboardList,
  Hammer,
} from "lucide-react";
import { agents } from "./agents";
import type { State } from "./model";
export const tint = (color: string) => ({ "--c": color }) as CSSProperties;
export function Bot({ id }: { id: number }) {
  const key = "g" + id;
  return (
    <svg width="66" height="66" viewBox="0 0 80 80" aria-hidden="true">
      <defs>
        <linearGradient id={key} x2=".28" y2="1">
          <stop stopColor="white" />
          <stop offset=".46" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".4" />
        </linearGradient>
      </defs>
      <g fill={"url(#" + key + ")"} stroke="currentColor" strokeWidth="1.6">
        <path d="M22 72q0-20 18-20t18 20q-18 7-36 0Z" />
        <path d="M40 20V9" strokeWidth="3" />
        <circle cx="40" cy="8" r="4" />
        <rect x="5" y="32" width="70" height="17" rx="6" />
        <rect x="10" y="17" width="60" height="44" rx="18" />
        <rect x="15" y="26" width="50" height="29" rx="13" fill="#080f21" />
      </g>
      <g
        fill="currentColor"
        style={{ filter: "drop-shadow(0 0 4px currentColor)" }}
      >
        {[29, 51].map((x) => (
          <rect key={x} x={x - 3} y="34" width="6" height="12" rx="3" />
        ))}
        <path
          d="M36 46q4 4 8 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M34 67h12"
        stroke="#101627"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
const nodeTypes = {
  scene: ({ data }: { data: { view: ReactNode } }) => <>{data.view}</>,
};
type Props = { s: State; open: (id: string) => void };
const toolIcons: Record<string, typeof FileText> = {
  "SWTR TMS": ClipboardList,
  Wiki: BookOpen,
  SYTE: Activity,
  Kubernetes: Boxes,
  Jenkins: Hammer,
  Git: GitBranch,
  "SWTR Wiki": BookOpen,
};
const xs = [128, 424, 720, 1016];
function Scene({ s, open }: Props) {
  const { current: e, history, results, done } = s;
  const active = e.gate
    ? ({ G1: 2, "G1+": 2, G2: 3, G3: 4, G4: 5 } as Record<string, number>)[
        e.gate
      ]
    : e.r;
  const lineColor = e.fail ? "#ff737f" : agents[active - 1].color;
  return (
    <div className="scene">
      <svg width="1144" height="430" className="wires">
        <path d="M330 58H425" className={e.user ? "live" : ""} />
        {xs.map((x, i) => {
          const dir = x < 572 ? -1 : 1;
          return (
            <g key={x} style={tint(lineColor)}>
              <path
                d={
                  "M572 116V151Q572 167 " +
                  (572 + dir * 16) +
                  " 167H" +
                  (x - dir * 16) +
                  "Q" +
                  x +
                  " 167 " +
                  x +
                  " 183V221"
                }
                className={
                  active === i + 2 && !done
                    ? "live " + (e.gate && !e.fail ? "back" : "")
                    : ""
                }
              />
              <path
                d={
                  i === 0
                    ? "M128 355v18H81v21M128 373H175v21"
                    : "M" + x + " 355v39"
                }
                className={e.gate && active === i + 2 ? "live" : ""}
              />
            </g>
          );
        })}
      </svg>
      <button className="human" onClick={() => open("user")}>
        <UserRound size={18} />
        Пользователь
      </button>
      {agents.map(({ color, title, tools }, i) => {
        const ready = history.some((h) => h.r === i + 1);
        const status = done
          ? "Завершено"
          : e.fail && i === 3
            ? "Возврат"
            : e.r === i + 1
              ? e.user && i === 0
                ? "Задание"
                : e.gate
                  ? "Проверка"
                  : "В работе"
              : ready
                ? "Готово"
                : "Ожидание";
        return (
          <button
            key={title}
            className={
              "agent " +
              (!i ? "main " : "") +
              (!done && (e.r === i + 1 || (e.fail && i === 3)) ? "active" : "")
            }
            style={{
              ...tint(e.fail && i === 3 ? lineColor : color),
              left: i ? xs[i - 1] - 128 : 425,
              top: i ? 221 : 0,
            }}
            onClick={() => open("R" + (i + 1))}
          >
            <div className="top">
              <Bot id={i + 1} />
              <div>
                <div className="meta">
                  <b>R{i + 1}</b>
                  <span className={ready ? "on" : ""}>{status}</span>
                </div>
                <strong>{title}</strong>
              </div>
              <ChevronRight size={17} />
            </div>
            {!!i && (
              <div className="tools">
                {tools.map((t) => {
                  const Icon = toolIcons[t];
                  return (
                    <span key={t}>
                      <Icon size={14} />
                      {t}
                    </span>
                  );
                })}
              </div>
            )}
          </button>
        );
      })}
      {["G1", "G1+", "G2", "G3", "G4"].map((g, i) => {
        const result = results.get(g),
          Icon = result?.fail ? X : result ? Check : ShieldCheck;
        return (
          <button
            key={g}
            className="gate"
            style={{
              left: [81, 175, 424, 720, 1016][i],
              ...tint(
                result?.fail ? "#ff737f" : result ? "#57e0bd" : "#a7b3c9",
              ),
            }}
            onClick={() => open(g)}
          >
            <Icon size={16} />
            {g}
          </button>
        );
      })}
    </div>
  );
}
function Board(props: Props) {
  const flow = useReactFlow(),
    ref = useRef<HTMLDivElement>(null);
  const { zoom } = useViewport();
  function fit() {
    const box = ref.current!;
    if (!box.clientHeight) return;
    const scale = Math.min(
      1.25,
      (box.clientWidth - 64) / 1144,
      (box.clientHeight - 55) / 430,
    );
    flow.setViewport({
      x: (box.clientWidth - 1144 * scale) / 2,
      y: (box.clientHeight - 430 * scale) / 2,
      zoom: scale,
    });
  }
  useEffect(() => {
    const observer = new ResizeObserver(fit);
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const controls = [
    ["Увеличить", Plus, () => flow.zoomIn()],
    ["Уменьшить", Minus, () => flow.zoomOut()],
    ["Вписать схему", Scan, fit],
  ] as const;
  return (
    <div className="board" ref={ref}>
      <ReactFlow
        nodes={[
          {
            id: "scene",
            position: { x: 0, y: 0 },
            type: "scene",
            data: { view: <Scene {...props} /> },
          },
        ]}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        elementsSelectable={false}
        nodesFocusable={false}
        minZoom={0.15}
        maxZoom={2}
        zoomOnDoubleClick={false}
      >
        <Background gap={22} size={1.05} color="#303747" />
      </ReactFlow>
      <div className="zoom">
        {controls.map(([label, Icon, fn], i) => (
          <span key={label}>
            {i === 1 && <code>{Math.round(zoom * 100)}%</code>}
            <button title={label} onClick={fn}>
              <Icon size={16} />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
export function Graph(props: Props) {
  return (
    <ReactFlowProvider>
      <Board {...props} />
    </ReactFlowProvider>
  );
}
