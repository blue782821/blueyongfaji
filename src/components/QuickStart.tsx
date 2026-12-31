import { PromptCopy } from "./PromptCopy";
import type { UseCase } from "@/lib/content";

type Quick = NonNullable<UseCase["quickStart"]>;

// 文章最上面的快速版：跟下面整篇的做法分開，提示詞有自己的複製鈕
export function QuickStart({ quick }: { quick: Quick }) {
  return (
    <section className="quick-start" id="quick" aria-labelledby="quick-title">
      <p className="quick-tag">先看這段</p>
      <h2 id="quick-title">{quick.title}</h2>
      <p className="quick-intro">{quick.intro}</p>
      <PromptCopy
        text={quick.prompt}
        id="quick-prompt"
        heading="提示詞"
        buttonLabel="複製這段提示詞"
        className="quick-prompt"
      />
      {quick.reminders.length > 0 ? (
        <div className="quick-reminders">
          <h3>兩個提醒</h3>
          <ul>
            {quick.reminders.map((reminder) => (
              <li key={reminder}>{reminder}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
