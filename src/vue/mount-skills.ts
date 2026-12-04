import { createApp, defineComponent, h, ref, type VNode } from "vue";
import { apiUrl } from "@/lib/guild/http";
import type { Skill } from "@/lib/guild/types";

function tierClass(tier: string): string {
  if (tier === "Lendário") return "text-gold";
  if (tier === "Épico") return "text-primary";
  if (tier === "Raro") return "text-ether";
  return "text-muted";
}

export function mountSkills(el: HTMLElement, initial: Skill[]) {
  const App = defineComponent({
    name: "SkillTree",
    setup() {
      const skills = ref<Skill[]>(initial);
      const selectedId = ref<number | null>(initial[0]?.id ?? null);
      const busy = ref(false);
      const error = ref("");

      async function endorse(id: number) {
        busy.value = true;
        error.value = "";
        try {
          const res = await fetch(apiUrl(`/api/skills/${id}/endorse`), { method: "POST" });
          const data = (await res.json()) as { skill?: Skill; error?: string };
          if (!res.ok || !data.skill) {
            error.value = data.error || "O endosso não foi registrado.";
            return;
          }
          const next = data.skill;
          skills.value = skills.value.map((skill) => (skill.id === next.id ? next : skill));
        } catch {
          error.value = "O endosso não foi registrado.";
        } finally {
          busy.value = false;
        }
      }

      function renderNode(skill: Skill, depth: number): VNode {
        const kids = skills.value.filter((item) => item.parentId === skill.id);
        const selected = selectedId.value === skill.id;
        return h("div", { key: skill.id, class: depth > 0 ? "ml-3 border-l border-border pl-3" : "" }, [
          h(
            "button",
            {
              type: "button",
              class: `mt-2 flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left ${
                selected ? "border-primary bg-primary/10" : "border-border bg-bg"
              }`,
              onClick: () => {
                selectedId.value = skill.id;
              },
            },
            [
              h("span", { class: "min-w-0" }, [
                h("span", { class: "block truncate font-semibold" }, skill.name),
                h("span", { class: "block text-xs text-muted" }, skill.branch),
              ]),
              h("span", { class: `shrink-0 text-xs font-semibold ${tierClass(skill.tier)}` }, [
                skill.tier,
                h("span", { class: "ml-2 tabular-nums text-ether" }, String(skill.endorsements)),
              ]),
            ],
          ),
          selected
            ? h("div", { class: "mt-2 rounded-lg border border-border bg-bg p-3" }, [
                h("p", { class: "text-sm text-muted" }, `${skill.branch} · ${skill.tier}`),
                h("p", { class: "mt-1 text-sm" }, [
                  "Endossos ",
                  h("span", { class: "tabular-nums text-ether" }, String(skill.endorsements)),
                ]),
                h(
                  "button",
                  {
                    type: "button",
                    class:
                      "mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-gold px-3 text-sm font-semibold text-bg disabled:opacity-50",
                    disabled: skill.endorsed || busy.value,
                    onClick: () => void endorse(skill.id),
                  },
                  skill.endorsed ? "Endossado" : "Endossar +1",
                ),
              ])
            : null,
          error.value && selected ? h("p", { class: "mt-2 text-sm text-gold" }, error.value) : null,
          ...kids.map((child) => renderNode(child, depth + 1)),
        ]);
      }

      return () => {
        const roots = skills.value.filter((skill) => skill.parentId == null);
        return h("div", { class: "min-w-0" }, roots.map((skill) => renderNode(skill, 0)));
      };
    },
  });

  const app = createApp(App);
  app.mount(el);
  return app;
}
