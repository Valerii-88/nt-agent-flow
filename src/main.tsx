import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  FileText,
  ShieldCheck,
  ListTree,
  X,
  ChevronDown,
  ChevronRight,
  Layers,
  GitFork,
  CheckCircle2,
  PanelBottomClose,
  PanelBottomOpen,
  Info,
} from "lucide-react";
import "@xyflow/react/dist/style.css";
import "@fontsource-variable/manrope/index.css";

import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import { agents, gates } from "./agents";
import { profiles, scenario, snapshot, type State } from "./model";
import { Graph, tint, Bot } from "./Graph";

const scenarios = [scenario(false), scenario(true)];
type InspectorProps = {
  s: State;
  id: string;
  open: (id: string) => void;
  close: () => void;
};
function Inspector({ s, id, open, close }: InspectorProps) {
  const role = Number(id.slice(1)),
    agent = id.startsWith("R") ? agents[role - 1] : undefined;
  const [tab, setTab] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const gate = gates.find((g) => g[0] === id),
    result = s.results.get(id),
    file = s.files.get(id);
  const list = (items: string[]) => (
    <ol>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ol>
  );
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-label={agent?.title ?? id}
    >
      <article>
        <div className="row">
          <small>AGENT FLOW / СИМУЛЯЦИЯ</small>
          <button title="Закрыть" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {agent && (
          <section style={tint(agent.color)}>
            <div className="identity">
              <Bot id={role + 10} />
              <div>
                <b>{id}</b>
                <h2>{agent.title}</h2>
              </div>
            </div>
            <nav>
              {["Обзор", "Skill", "Rules", "Данные"].map((t, i) => (
                <button
                  key={t}
                  className={tab === i ? "sel" : ""}
                  onClick={() => setTab(i)}
                >
                  {t}
                </button>
              ))}
            </nav>
            {tab === 0 && (
              <>
                <p>{agent.goal}</p>
                <h4>Инструменты и ресурсы</h4>
                {agent.tools.join(" · ")}
                <h4>История роли</h4>
                {s.history
                  .filter((e) => e.r === role)
                  .map((e) => (
                    <p key={e.time}>
                      <code>{e.time}</code>　{e.title}
                    </p>
                  ))}
                {!s.history.some((e) => e.r === role) && "Действий пока нет"}
              </>
            )}
            {tab === 1 && (
              <>
                <h4>Инструкция роли</h4>
                <code>{agent.skill}</code>
                {list(agent.steps)}
                <h4>Самопроверка</h4>
                {list(agent.checks)}
              </>
            )}
            {tab === 2 && (
              <>
                <h4>Правила и ограничения</h4>
                {list(agent.rules)}
                <p>
                  Общее правило для всех ролей — передавать только необходимые
                  данные без секретов.
                </p>
              </>
            )}
            {tab === 3 && (
              <>
                <h4>Ожидаемые входные данные</h4>
                {agent.inputs.map((x) => (
                  <p key={x}>
                    <code>{x}</code>
                  </p>
                ))}
                <h4>Результаты к этому шагу</h4>
                {Array.from(s.files)
                  .filter(([, f]) => f.owner === role)
                  .map(([name]) => (
                    <button
                      className="entry"
                      key={name}
                      onClick={() => open(name)}
                    >
                      {name}
                      <ChevronRight size={16} />
                    </button>
                  ))}
                {!Array.from(s.files.values()).some((f) => f.owner === role) &&
                  "Файлов пока нет"}
              </>
            )}
          </section>
        )}
        {gate && (
          <>
            <h2>
              {id} · {gate[1]}
            </h2>
            <p>
              Проверяет R1 ·{" "}
              {result?.fail
                ? "Возврат исполнителю"
                : result
                  ? "Пройдено"
                  : "Ожидание"}
            </p>
            {list(gate.slice(2))}
            {s.history
              .filter((e) => e.gate === id)
              .map((e) => (
                <p key={e.time} className={e.fail ? "error" : "success"}>
                  {e.time} · {e.detail}
                </p>
              ))}
          </>
        )}
        {file && (
          <>
            <h2>{id}</h2>
            <p>Владелец · R{file.owner}</p>
            <pre>
              {typeof file.body === "string"
                ? file.body
                : JSON.stringify(file.body, null, 2)}
            </pre>
          </>
        )}
        {id === "user" && (
          <>
            <h2>Пользователь</h2>
            {s.history
              .filter((e) => e.user)
              .map((e) => (
                <p key={e.time}>
                  {e.time} · {e.detail}
                </p>
              ))}
          </>
        )}
        {id === "help" && (
          <>
            <h2>Как смотреть демо</h2>
            <p>
              Симуляция показывает пять ролей одной агентной сессии. Все
              показатели синтетические, инструкции адаптированы. Внешние системы
              не вызываются.
            </p>
            {list([
              "Выберите полный цикл или возврат на G3 и запустите демо.",
              "Нажмите на роль для просмотра Skill и Rules. Открытие карточки ставит демо на паузу.",
              "Выберите проверку под ролью, чтобы узнать критерии R1.",
              "Перетащите ползунок для перемотки. Вкладки под ним показывают данные на этом шаге.",
            ])}
          </>
        )}
        {id === "summary" && (
          <>
            <h2>Конвейер завершён</h2>
            <p className="success">
              5 проверок пройдено · {s.files.size} файлов
            </p>
            {profiles.map((p) => (
              <p key={p.profile}>
                {p.profile} · {p.tps} из {p.target} зап/с · p95 {p.p95_ms} мс
              </p>
            ))}
            <p>
              P1 достиг 99% цели, P2 — 100%. Длительная стабильность не
              проверена.
            </p>
            <button
              className="primary"
              onClick={() => open("05_final_report.json")}
            >
              Открыть отчёт
            </button>
          </>
        )}
      </article>
    </dialog>
  );
}
function App() {
  const [mode, setMode] = useState(0),
    [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1),
    [tab, setTab] = useState(0),
    [collapsed, collapse] = useState(false),
    [panel, setPanel] = useState<string[]>([]);
  const events = scenarios[mode],
    s = snapshot(events, index),
    { current: e, done } = s;
  function seek(i: number) {
    setIndex(i);
    setPlaying(false);
  }
  function open(id: string) {
    setPlaying(false);
    setPanel((p) => [...p, id]);
  }
  function toggle() {
    if (done) setIndex(0);
    setPlaying(!playing);
  }
  useEffect(() => {
    if (!playing) return;
    if (done) {
      open("summary");
      return;
    }
    const timer = setTimeout(() => setIndex(index + 1), 4800 / speed);
    return () => clearTimeout(timer);
  }, [playing, index, speed, done]);
  const Action = playing ? Pause : done ? RotateCcw : Play;
  return (
    <main>
      <header>
        <div className="brand">
          <Layers size={30} />
          Agent Flow
        </div>
        <div className="subtitle">Нагрузочное тестирование</div>
        <div className="spacer" />
        <button
          className="about"
          onClick={() => open("help")}
          title="Как смотреть демо"
        >
          <Info size={17} />
          Симуляция
        </button>
        <label className="select">
          <GitFork size={16} />
          <select
            aria-label="Сценарий"
            value={mode}
            onChange={(ev) => {
              setMode(+ev.target.value);
              seek(0);
              setTab(0);
            }}
          >
            <option value={0}>Полный цикл НТ</option>
            <option value={1}>Ошибка G3</option>
          </select>
          <ChevronDown size={15} />
        </label>
        <button className="primary" onClick={toggle}>
          <Action size={16} fill={done ? "none" : "currentColor"} />
          {playing
            ? "Пауза"
            : done
              ? "Повторить"
              : index
                ? "Продолжить"
                : "Запустить демо"}
        </button>
      </header>
      <Graph s={s} open={open} />
      <div className="mobile">
        {agents.map((a, i) => (
          <button
            key={i}
            style={tint(a.color)}
            onClick={() => open("R" + (i + 1))}
          >
            <Bot id={i + 21} />R{i + 1} · {a.title}
            {e.r === i + 1 ? " ●" : ""}
          </button>
        ))}
      </div>
      <footer>
        <div className="player">
          <button title="Сначала" onClick={() => seek(0)}>
            <RotateCcw size={17} />
          </button>
          <button
            title="Предыдущий шаг"
            disabled={!index}
            onClick={() => seek(index - 1)}
          >
            <SkipBack size={16} fill="currentColor" />
          </button>
          <button
            className="play"
            title={playing ? "Пауза" : "Воспроизвести"}
            onClick={toggle}
          >
            <Action size={17} fill={done ? "none" : "currentColor"} />
          </button>
          <button
            title="Следующий шаг"
            disabled={done}
            onClick={() => seek(index + 1)}
          >
            <SkipForward size={16} fill="currentColor" />
          </button>
          <button
            className="speed"
            title="Скорость воспроизведения"
            onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 5 : 1)}
          >
            {speed}×
          </button>
          <code>{e.time}</code>
          <input
            aria-label="Этап"
            type="range"
            min="0"
            max={events.length - 1}
            value={index}
            onChange={(ev) => seek(+ev.target.value)}
            style={{
              background:
                "linear-gradient(to right,#64e5c4 " +
                (100 * index) / (events.length - 1) +
                "%,#384051 0)",
            }}
          />
          <code>14:10</code>
          <span>
            Шаг <b>{index + 1}</b> / {events.length}
          </span>
        </div>
        <nav>
          {["Журнал событий", "Артефакты", "Проверки"].map((name, i) => {
            const Icon = [ListTree, FileText, ShieldCheck][i];
            return (
              <button
                key={name}
                className={tab === i ? "sel" : ""}
                onClick={() => {
                  setTab(i);
                  collapse(false);
                }}
              >
                <Icon size={16} />
                {name}
                <code>
                  {
                    [
                      index + 1,
                      s.files.size,
                      [...s.results.values()].filter((r) => !r.fail).length +
                        "/5",
                    ][i]
                  }
                </code>
              </button>
            );
          })}
          <div className="spacer" />
          {done && <button onClick={() => open("summary")}>Итоги</button>}
          <button
            title={collapsed ? "Развернуть" : "Свернуть"}
            onClick={() => collapse(!collapsed)}
          >
            {collapsed ? (
              <PanelBottomOpen size={16} />
            ) : (
              <PanelBottomClose size={16} />
            )}
          </button>
        </nav>
        {!collapsed && (
          <div className="log" key={tab + ":" + index}>
            {tab === 0 &&
              s.history
                .slice()
                .reverse()
                .map((h) => (
                  <button
                    key={h.time}
                    className={"entry " + (h.fail ? "error" : "")}
                    onClick={() =>
                      open(h.user ? "user" : (h.gate ?? "R" + h.r))
                    }
                  >
                    <code>{h.time}</code>
                    <b style={tint(h.user ? "#aab9d1" : agents[h.r - 1].color)}>
                      {h.user ? "Запрос" : "R" + h.r}
                    </b>
                    <strong>{h.title}</strong>
                    <span>{h.detail}</span>
                    <ChevronRight size={15} />
                  </button>
                ))}
            {tab === 1 &&
              (!s.files.size ? (
                <p>После подготовки контракта здесь появится 00_task.md</p>
              ) : (
                Array.from(s.files)
                  .reverse()
                  .map(([name, f]) => (
                    <button
                      className="entry"
                      key={name}
                      onClick={() => open(name)}
                    >
                      <FileText size={16} />
                      {name}
                      <b style={tint(agents[f.owner - 1].color)}>R{f.owner}</b>
                    </button>
                  ))
              ))}
            {tab === 2 &&
              gates.map(([id, name]) => (
                <button key={id} className="entry" onClick={() => open(id)}>
                  <CheckCircle2 size={16} />
                  {id} · {name}
                  <span>
                    {s.results.get(id)?.fail
                      ? "Ошибка"
                      : s.results.has(id)
                        ? "Пройдено"
                        : "Ожидание"}
                  </span>
                </button>
              ))}
          </div>
        )}
      </footer>
      {panel.length > 0 && (
        <Inspector
          s={s}
          key={panel.length}
          id={panel.at(-1)!}
          open={open}
          close={() => setPanel((p) => p.slice(0, -1))}
        />
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
