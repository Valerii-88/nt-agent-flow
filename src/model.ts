export type EventItem = {
  time: string;
  r: number;
  title: string;
  detail: string;
  files?: Record<string, unknown>;
  gate?: string;
  fail?: boolean;
  user?: boolean;
};
export const profiles = [
  { profile: "Debug", target: 20, tps: 20, duration: 120, p95_ms: 71 },
  { profile: "P1", target: 200, tps: 198, duration: 600, p95_ms: 142 },
  { profile: "P2", target: 5, tps: 5, duration: 420, p95_ms: 88 },
];
function test(i: number, time: string): EventItem {
  const p = profiles[i];
  return {
    time,
    r: 3,
    title: "Прогон " + p.profile,
    detail:
      "SYTE · " +
      p.tps +
      " зап/с из " +
      p.target +
      " целевых. Ошибок нет. Состояние pods стабильно.",
    files: {
      ["03_plan_" + p.profile.toLowerCase() + ".json"]: {
        ...p,
        status: "stopped",
        requests: p.duration * p.tps,
        errors: 0,
        window_seconds: [0, p.duration],
      },
      ...(i === 2
        ? {
            "03_monitor.md":
              "Debug, P1, P2 · До и после каждого прогона доступны 3 из 3 pods. Перезапусков нет.",
          }
        : {}),
    },
  };
}
function build(i: number, time: string, wrong = false): EventItem {
  const p = profiles[i],
    tps = wrong ? p.target : p.tps;
  return {
    time,
    r: 4,
    title: "Автоотчёт " + p.profile,
    detail: "Jenkins · SUCCESS. В сборку передано " + tps + " TPS.",
    files: {
      ["04_jenkins_" + p.profile.toLowerCase() + ".json"]: {
        status: "SUCCESS",
        params: { tps },
        artifacts: { wiki: "Demo / " + p.profile },
      },
    },
  };
}
export function scenario(error: boolean): EventItem[] {
  return [
    {
      time: "08:10",
      r: 1,
      user: true,
      title: "Задание пользователя",
      detail:
        "Провести регрессионное НТ компонента A по профилям P1 и P2. Подготовить протокол и итоговый отчёт.",
    },
    {
      time: "08:15",
      r: 1,
      title: "Подготовка контракта",
      detail: "R1 согласовал профили, изучил шаблоны и распределил задачи.",
      files: {
        "00_task.md":
          "Компонент A · Тестовый стенд 01. Debug → P1 (200 зап/с) → P2 (5 зап/с). Сохранить настройки планов. Подготовить протокол и отчёт.",
      },
    },
    {
      time: "08:50",
      r: 2,
      title: "Создание тест-кейса",
      detail: "Созданы тест-кейс из семи шагов, связанный цикл и прогон.",
      files: {
        "02_units.json": {
          tc: "DEMO-101",
          cycle: "DEMO-102",
          run: "DEMO-103",
          steps: 7,
          status: "pending",
        },
      },
    },
    {
      time: "09:20",
      r: 1,
      title: "G1 · Тестовый контур готов",
      gate: "G1",
      detail: "R1 проверил шаги, тип тестирования и связи в TMS.",
    },
    {
      time: "09:30",
      r: 2,
      title: "Подготовка протокола",
      detail: "Создана страница Wiki для результатов трёх профилей.",
      files: { "02_protocol.json": { protocol: "DEMO-104", status: "draft" } },
    },
    test(0, "10:10"),
    build(0, "10:20"),
    {
      time: "11:05",
      r: 3,
      user: true,
      title: "Остановка первого P1",
      detail:
        "Пользователь остановил длинный прогон. Новое условие — пять минут удержания после выхода на цель. R1 передал решение R3.",
      files: {
        "00_task.md":
          "Компонент A · P1 (200 зап/с), P2 (5 зап/с). Решение пользователя — остановить первый P1 и удерживать нагрузку пять минут в новых прогонах.",
      },
    },
    test(1, "12:10"),
    test(2, "12:35"),
    {
      time: "12:50",
      r: 1,
      title: "G2 · Метрики подтверждены",
      gate: "G2",
      detail:
        "P1 · 118 800 запросов за 600 с = 198 TPS. P2 · 2 100 за 420 с = 5 TPS.",
    },
    build(1, "13:00", error),
    build(2, "13:15"),
    ...(error
      ? [
          {
            time: "13:21",
            r: 1,
            gate: "G3",
            fail: true,
            title: "G3 · Расхождение TPS",
            detail:
              "Jenkins получил цель 200 вместо факта 198. R1 возвращает задачу R4 и разрешает пересборку.",
          },
          build(1, "13:25"),
        ]
      : []),
    {
      time: "13:30",
      r: 1,
      title: "G3 · Сборки проверены",
      gate: "G3",
      detail:
        "Параметры P1 и P2 совпадают с данными SYTE. Получены ссылки на отчёты.",
    },
    {
      time: "13:40",
      r: 2,
      title: "Заполнение протокола",
      detail:
        "Завершены семь шагов, прогон и цикл. Автоотчёты привязаны к протоколу.",
      files: {
        "02_protocol.json": {
          protocol: "DEMO-104",
          children: ["Debug", "P1", "P2"],
          placeholders: 0,
        },
        "02_units.json": {
          tc: "DEMO-101",
          cycle: "DEMO-102",
          run: "DEMO-103",
          steps_done: 7,
          status: "done",
        },
      },
    },
    {
      time: "13:45",
      r: 1,
      title: "G1+ · Протокол проверен",
      gate: "G1+",
      detail: "Повторное чтение подтвердило семь шагов и заполнение протокола.",
    },
    {
      time: "14:00",
      r: 5,
      title: "Публикация отчёта",
      detail:
        "Сводная страница добавлена в Wiki. R5 повторно проверил значения.",
      files: {
        "05_final_report.json": {
          report: "DEMO-105",
          parent: "DEMO-104",
          verified: true,
          profiles,
          conclusion:
            "P1 достиг 99% цели, P2 — 100%. Длительная стабильность не проверена.",
        },
      },
    },
    {
      time: "14:10",
      r: 1,
      title: "G4 · Конвейер завершён",
      gate: "G4",
      detail: "R1 сверил метрики и структуру Wiki. Отчёт и протокол готовы.",
    },
  ];
}
export function snapshot(events: EventItem[], index: number) {
  const history = events.slice(0, index + 1);
  const files = new Map<string, { owner: number; body: unknown }>();
  const results = new Map<string, EventItem>();
  history.forEach((e) => {
    if (e.gate) results.set(e.gate, e);
    Object.entries(e.files ?? {}).forEach(([name, body]) =>
      files.set(name, { owner: e.r, body }),
    );
  });
  return {
    files,
    results,
    history,
    current: events[index],
    done: index === events.length - 1,
  };
}
export type State = ReturnType<typeof snapshot>;
