import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import "./services.css";

const TITLE = "小店短影音到店拍攝";
const DESCRIPTION = "轉播攝影師 Blue 到你的店裡拍 2 小時，交給你 3 支 30 秒直式短影音，含字幕和配樂。一次 NT$9,000。";
const EMAIL = "hello@blueyongfaji.com";
const CONTACT_URL = `mailto:${EMAIL}?subject=${encodeURIComponent("想詢問小店短影音拍攝")}`;

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/services" });

const CLIPS = [
  { tone: "make", title: "招牌怎麼做", body: "從備料拍到上桌，讓人看到你平常花的功夫。" },
  { tone: "order", title: "第一次來該點什麼", body: "老闆親自推薦，幫還沒來過的客人先做好決定。" },
  { tone: "story", title: "為什麼開這家店", body: "你說故事，我負責把畫面和聲音收好。" },
];

const STEPS = [
  { title: "來信介紹你的店", body: "店在哪裡、賣什麼、最想讓客人知道哪件事。我會在 2 個工作天內回信。" },
  { title: "一起決定拍哪 3 支", body: "我先擬好題目和拍攝清單，你同意後才約時間。" },
  { title: "到店拍 2 小時", body: "挑你比較不忙的時段，不需要另外準備器材。" },
  { title: "看初稿，每支可以改 1 次", body: "字幕、順序、配樂想調整，一次告訴我。" },
  { title: "收到 3 支影片檔", body: "拍攝後 10 天內交件，可以直接發到你的社群。" },
];

const INCLUDED = ["到店拍攝 1 次，2 小時", "3 支 30 秒直式影片", "繁體中文字幕和配樂", "題目和拍攝清單", "每支修改 1 次"];
const EXCLUDED = ["幫你發文或回覆留言", "廣告投放", "演員或模特兒", "較遠地點的交通費，會先報給你"];

const QUESTIONS = [
  { q: "會用到 AI 嗎？", a: "會。題目、字幕和剪輯會用 AI 幫忙。畫面是我到現場拍的，交件前每一支我都會看過。" },
  { q: "可以先看作品嗎？", a: "這是新開的服務，還沒有小店的作品可以放。我的本業是轉播攝影師，熟悉現場拍攝。" },
  { q: "拍了生意會變好嗎？", a: "我不能保證觀看數或來客數。我能保證的是上面列出的內容會照約定交給你。" },
  { q: "不敢上鏡頭怎麼辦？", a: "可以只拍手、食物和店裡的畫面，用字幕說明。" },
];

export default function ServicesPage() {
  return (
    <div className="sv">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "首頁", path: "/" },
          { name: TITLE, path: "/services" },
        ])}
      />

      <section className="sv-hero">
        <div className="wrap sv-hero-grid">
          <div>
            <h1>
              我到你的店，
              <br />
              拍好 <span className="sv-focus">3 支短影音</span>
            </h1>
            <p className="sv-lede">我是 Blue，轉播攝影師。你照常開店，我帶攝影機過去拍 2 小時，再把剪好、上好字幕的影片交給你。</p>
            <p className="sv-cta">
              <a className="btn" href={CONTACT_URL}>
                寫信問檔期
              </a>
              <span>
                一次 <b>NT$9,000</b>，不用綁約
              </span>
            </p>
          </div>
          <img src="/home/camera-tripod.svg" alt="架在腳架上的藍色攝影機插圖" width={484} height={416} />
        </div>
      </section>

      <section className="wrap sv-section">
        <h2>3 支可以這樣拍</h2>
        <p className="sv-sub">這是題目示意，不是已完成的作品。實際內容會照你的店決定。</p>
        <ul className="sv-clips">
          {CLIPS.map((clip) => (
            <li className={`sv-clip ${clip.tone}`} key={clip.title}>
              <span className="sv-time">00:30</span>
              <h3>{clip.title}</h3>
              <p>{clip.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap sv-section">
        <h2>從來信到收到影片</h2>
        <ol className="sv-steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap sv-section">
        <div className="sv-price">
          <div className="sv-price-main">
            <h2>一次 NT$9,000</h2>
            <p>一間店、一次拍攝、3 支影片。</p>
          </div>
          <div>
            <h3>包含</h3>
            <ul>
              {INCLUDED.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>不包含</h3>
            <ul>
              {EXCLUDED.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap sv-section">
        <h2>先說清楚</h2>
        <dl className="sv-qa">
          {QUESTIONS.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="sv-end">
        <div className="wrap">
          <div>
            <h2>告訴我你的店在哪裡、賣什麼</h2>
            <p>寄到 {EMAIL}，我會在 2 個工作天內回信。</p>
          </div>
          <a className="btn" href={CONTACT_URL}>
            寫信問檔期
          </a>
        </div>
      </section>
    </div>
  );
}
