import { createApp, defineComponent, h, ref, watch } from "vue";
import { apiUrl } from "@/lib/guild/http";
import { AREAS, MODALITIES, type Quest } from "@/lib/guild/types";

const LEVELS = [
  { id: "", label: "Todos os níveis" },
  { id: "1-20", label: "Nv 1–20" },
  { id: "21-30", label: "Nv 21–30" },
  { id: "31+", label: "Nv 31+" },
];

function chipClass(active: boolean): string {
  return active
    ? "min-h-11 rounded-lg border border-primary bg-primary px-3 text-sm font-semibold text-bg"
    : "min-h-11 rounded-lg border border-border bg-bg px-3 text-sm font-semibold text-fg";
}

export function mountQuests(el: HTMLElement, initial: Quest[]) {
  const App = defineComponent({
    name: "QuestsBoard",
    setup() {
      const quests = ref<Quest[]>(initial);
      const area = ref("");
      const modality = ref("");
      const level = ref("");
      const loading = ref(false);
      const error = ref("");
      const openId = ref<number | null>(null);
      const note = ref("");
      const pendingId = ref<number | null>(null);
      let ticket = 0;

      async function load() {
        const mine = ++ticket;
        loading.value = true;
        error.value = "";
        const params = new URLSearchParams();
        if (area.value) params.set("area", area.value);
        if (modality.value) params.set("modality", modality.value);
        if (level.value) params.set("level", level.value);
        try {
          const res = await fetch(apiUrl(`/api/quests?${params.toString()}`));
          const data = (await res.json()) as { quests?: Quest[]; error?: string };
          if (mine !== ticket) return;
          if (!res.ok || !data.quests) {
            error.value = data.error || "Não consegui consultar os contratos.";
            return;
          }
          quests.value = data.quests;
        } catch {
          if (mine === ticket) error.value = "A guilda não respondeu.";
        } finally {
          if (mine === ticket) loading.value = false;
        }
      }

      watch([area, modality, level], () => {
        void load();
      });

      async function apply(id: number) {
        pendingId.value = id;
        error.value = "";
        try {
          const res = await fetch(apiUrl(`/api/quests/${id}/apply`), {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ note: note.value }),
          });
          const data = (await res.json()) as { error?: string };
          if (!res.ok) {
            error.value = data.error || "A candidatura não foi selada.";
            return;
          }
          openId.value = null;
          note.value = "";
          await load();
        } catch {
          error.value = "A candidatura não foi selada.";
        } finally {
          pendingId.value = null;
        }
      }

      function chips(title: string, options: Array<{ id: string; label: string }>, current: typeof area) {
        return h("fieldset", { class: "min-w-0 border-0 p-0" }, [
          h("legend", { class: "mb-2 text-xs font-semibold uppercase tracking-widest text-muted" }, title),
          h(
            "div",
            { class: "flex flex-wrap gap-2" },
            options.map((option) =>
              h(
                "button",
                {
                  type: "button",
                  class: chipClass(current.value === option.id),
                  onClick: () => {
                    current.value = option.id;
                  },
                },
                option.label,
              ),
            ),
          ),
        ]);
      }

      return () =>
        h("div", { class: "grid min-w-0 gap-3" }, [
          h("div", { class: "w-full min-w-0 border-y border-border bg-surface px-3 py-3 lg:rounded-lg lg:border" }, [
            chips("Área", [{ id: "", label: "Todas" }, ...AREAS.map((item) => ({ id: item, label: item }))], area),
            h("div", { class: "mt-3" }, [
              chips(
                "Modalidade",
                [{ id: "", label: "Todas" }, ...MODALITIES.map((item) => ({ id: item, label: item }))],
                modality,
              ),
            ]),
            h("div", { class: "mt-3" }, [chips("Nível", LEVELS, level)]),
          ]),
          h("p", { class: "px-3 text-sm text-muted lg:px-0" }, [
            loading.value ? "Consultando a guilda… " : "",
            `${quests.value.length} contratos`,
          ]),
          error.value ? h("p", { class: "px-3 text-sm text-gold lg:px-0" }, error.value) : null,
          quests.value.length === 0
            ? h(
                "p",
                { class: "border-y border-border bg-surface px-3 py-6 text-sm text-muted lg:rounded-lg lg:border" },
                "Nenhum contrato com esses filtros. Afrouxe a busca.",
              )
            : h(
                "div",
                { class: quests.value.length ? "grid lg:gap-3" : "" },
                quests.value.map((quest) =>
                  h(
                    "article",
                    {
                      key: quest.id,
                      class: "w-full min-w-0 border-b border-border bg-surface px-3 py-3 lg:rounded-lg lg:border",
                    },
                    [
                      h("div", { class: "flex min-w-0 items-start justify-between gap-2" }, [
                        h("p", { class: "min-w-0 text-sm text-ether" }, quest.guild),
                        h("p", { class: "shrink-0 text-sm tabular-nums text-gold" }, `Nv ${quest.levelMin}+`),
                      ]),
                      h("h3", { class: "mt-1 break-words font-display text-lg" }, quest.title),
                      h("p", { class: "mt-2 break-words text-sm text-muted" }, quest.summary),
                      h("p", { class: "mt-2 text-xs text-muted" }, `${quest.modality} · ${quest.location}`),
                      h("p", { class: "mt-1 text-sm text-gold" }, quest.reward),
                      h(
                        "ul",
                        { class: "mt-2 flex flex-wrap gap-1.5" },
                        quest.tags.map((tag) =>
                          h(
                            "li",
                            { key: tag, class: "rounded-lg border border-border px-2 py-1 text-xs text-muted" },
                            tag,
                          ),
                        ),
                      ),
                      quest.applied
                        ? h("p", { class: "mt-3 text-sm font-semibold text-gold" }, "Candidatura selada")
                        : h("div", { class: "mt-3 grid gap-2" }, [
                            openId.value === quest.id
                              ? h("label", { class: "grid gap-2 text-sm" }, [
                                  h("span", { class: "text-muted" }, "Nota para a guilda"),
                                  h("textarea", {
                                    value: note.value,
                                    maxlength: 500,
                                    rows: 3,
                                    class:
                                      "w-full min-h-24 min-w-0 rounded-lg border border-border bg-bg px-3 py-2 text-base text-fg outline-none",
                                    onInput: (event: Event) => {
                                      note.value = (event.target as HTMLTextAreaElement).value;
                                    },
                                  }),
                                ])
                              : null,
                            h(
                              "button",
                              {
                                type: "button",
                                class:
                                  "inline-flex min-h-11 items-center justify-center rounded-lg bg-gold px-3 text-sm font-semibold text-bg disabled:opacity-50",
                                disabled: pendingId.value === quest.id,
                                onClick: () => {
                                  if (openId.value === quest.id) void apply(quest.id);
                                  else {
                                    openId.value = quest.id;
                                    note.value = "";
                                  }
                                },
                              },
                              openId.value === quest.id
                                ? pendingId.value === quest.id
                                  ? "Selando"
                                  : "Confirmar candidatura"
                                : "Candidatar-se",
                            ),
                            openId.value === quest.id
                              ? h(
                                  "button",
                                  {
                                    type: "button",
                                    class:
                                      "inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-3 text-sm font-semibold",
                                    onClick: () => {
                                      openId.value = null;
                                    },
                                  },
                                  "Cancelar",
                                )
                              : null,
                          ]),
                    ],
                  ),
                ),
              ),
        ]);
    },
  });

  const app = createApp(App);
  app.mount(el);
  return app;
}
