// Read-only WebMCP tools for the live USB guide, shared by the English and Persian pages.
(() => {
  const STEP_COUNT = 5;
  const TOOL_DESCRIBE = "describe";
  const TOOL_GET_STEP = "get_step";
  const context = document.modelContext;
  if (!context?.registerTool) return;

  const reply = (result) => ({ content: [{ type: "text", text: JSON.stringify(result) }] });
  const clean = (node) => node?.textContent.replace(/\s+/g, " ").trim() ?? "";

  const describe = () => ({
    title: document.title,
    language: document.documentElement.lang,
    sections: [...document.querySelectorAll("section[id]")].map((section) => ({
      id: section.id,
      heading: clean(section.querySelector("h2")),
    })),
  });

  const getStep = ({ number }) => {
    const section = document.querySelector(`#step-${number}`);
    if (!section) return { error: `No step ${number} on this page.` };
    const rest = section.cloneNode(true);
    rest.querySelectorAll("h2, pre").forEach((node) => node.remove());
    return {
      heading: clean(section.querySelector("h2")),
      text: clean(rest),
      commands: [...section.querySelectorAll("pre")].map((pre) => pre.textContent.trim()),
    };
  };

  const register = (name, description, properties, run) =>
    context.registerTool({
      name,
      description,
      inputSchema: { type: "object", properties, required: Object.keys(properties) },
      annotations: { readOnlyHint: true },
      execute: async (input) => reply(run(input)),
    });

  const steps = Array.from({ length: STEP_COUNT }, (_, index) => index + 1);
  register(TOOL_DESCRIBE, "Lists this page's title, language and sections.", {}, describe);
  register(TOOL_GET_STEP, "Returns the heading, text and commands of one guide step.",
    { number: { type: "integer", enum: steps } }, getStep);
})();
