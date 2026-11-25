"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "@/components/k-image";
import { useLang } from "@/components/lang-provider";
import { SlotPhoto } from "@/components/photo";
import { PHOTOS } from "@/lib/photos";
import { ABOUT_POINTS, CONCEPT, HISTORY } from "@/lib/studio";

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-12% 0px" },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
};

export default function Home() {
  const { t, pick } = useLang();
  const maker = CONCEPT[0];
  const philosophy = CONCEPT[1] ?? CONCEPT[0];
  // a brief history: four moments from /history
  const history = ["室町時代", "1887年（明治20年）", "1991年", "現在"].map((era) => HISTORY.find((h) => h.era?.ja === era)).filter((h): h is (typeof HISTORY)[number] => Boolean(h));
  const points = ["原料", "芯", "油煙・スス"].map((title) => ABOUT_POINTS.find((p) => p.title.ja === title)).filter((p): p is (typeof ABOUT_POINTS)[number] => Boolean(p));

  return (
    <main className="home">
      {/* 1. hero */}
      <section className="landing-hero home-hero">
        <Image alt={t("和ろうそくの灯り", "A lit Japanese candle")} className="landing-hero-image" fill priority sizes="100vw" src={PHOTOS.homeHero} style={{ objectPosition: "72% 50%" }} />
        <div className="landing-hero-content">
          <motion.div animate={{ opacity: 1, y: 0 }} className="landing-hero-copy" initial={{ opacity: 0, y: 14 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <p className="eyebrow">{t("京都・伏見 · 和蝋燭", "Fushimi, Kyoto · Japanese candles")}</p>
            <h1 className="hero-name">
              <span lang="ja">京蝋燭なかむら</span>
              <span className="hero-name-en">Kyo-rousoku Nakamura</span>
            </h1>
            <div className="button-row">
              <Link className="button" href="/shop">{t("ろうそくを見る", "Shop our candles")}</Link>
              <Link className="button secondary" href="/design">{t("自分だけのろうそくをつくる", "Design your own")}</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. the maker */}
      {maker ? (
        <section className="story-screen" id="story">
          <motion.div {...reveal} className="story-photo">
            <SlotPhoto position="center 40%" ratio="4 / 5" sizes="(max-width: 900px) 100vw, 50vw" slot="homeMaker" />
          </motion.div>
          <motion.div {...reveal} className="story-text">
            <p className="eyebrow">{t("つくり手", "The maker")}</p>
            <h2>{pick(maker.title)}</h2>
            {maker.body.slice(0, 2).map((p, i) => <p key={i}>{pick(p)}</p>)}
          </motion.div>
        </section>
      ) : null}

      {/* 3. philosophy */}
      {philosophy && philosophy !== maker ? (
        <section className="story-screen reverse">
          <motion.div {...reveal} className="story-photo">
            <SlotPhoto ratio="4 / 3" sizes="(max-width: 900px) 100vw, 55vw" slot="homeConcept" />
          </motion.div>
          <motion.div {...reveal} className="story-text">
            <p className="eyebrow">{t("想い", "Philosophy")}</p>
            <h2>{pick(philosophy.title)}</h2>
            {philosophy.body.slice(0, 2).map((p, i) => <p key={i}>{pick(p)}</p>)}
          </motion.div>
        </section>
      ) : null}

      {/* 4. history */}
      {history.length ? (
        <section className="story-band stone">
          <div className="story-band-inner">
            <motion.div {...reveal} className="story-band-head">
              <p className="eyebrow">{t("歴史", "History")}</p>
              <h2>{t("ろうそくの歩み", "A short history")}</h2>
              <SlotPhoto className="history-photo" ratio="3 / 2" sizes="(max-width: 900px) 100vw, 30vw" slot="homeHistory" />
            </motion.div>
            <ol className="history-list">
              {history.map((h, i) => (
                <motion.li key={i} {...reveal}>
                  {h.era ? <span className="history-era">{pick(h.era)}</span> : null}
                  <div>
                    {h.title ? <h3>{pick(h.title)}</h3> : null}
                    <p>{pick(h.body)}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* 5. what makes 和蝋燭 different */}
      <section className="story-screen">
        <motion.div {...reveal} className="story-photo">
          <SlotPhoto position="center 30%" ratio="4 / 5" sizes="(max-width: 900px) 100vw, 45vw" slot="homeAbout" />
        </motion.div>
        <motion.div {...reveal} className="story-text">
          <p className="eyebrow">{t("和蝋燭とは", "What makes 和蝋燭 different")}</p>
          <h2>{t("植物の蝋と、空洞の芯。", "Plant wax and a hollow wick.")}</h2>
          <ul className="point-list">
            {points.map((p, i) => (
              <li key={i}>
                <h3>{pick(p.title)}</h3>
                <p>{pick(p.body)}</p>
              </li>
            ))}
          </ul>
        </motion.div>
      </section>

      {/* 6. two choices */}
      <section className="home-choices">
        <Link className="home-choice" href="/shop">
          <SlotPhoto ratio="4 / 3" sizes="(max-width: 900px) 100vw, 50vw" slot="homeShop" />
          <span className="home-choice-label">
            <span className="eyebrow">{t("ショップ", "Shop")}</span>
            <strong>{t("ろうそくを見る", "Shop our candles")} →</strong>
          </span>
        </Link>
        <Link className="home-choice" href="/design">
          <SlotPhoto ratio="4 / 3" sizes="(max-width: 900px) 100vw, 50vw" slot="homeDesign" />
          <span className="home-choice-label">
            <span className="eyebrow">{t("特注", "Made to order")}</span>
            <strong>{t("自分だけのろうそくをつくる", "Design your own candle")} →</strong>
          </span>
        </Link>
      </section>
    </main>
  );
}
