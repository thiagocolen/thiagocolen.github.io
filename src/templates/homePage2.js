import React, { useState } from "react";
import Poster from "../components/poster";
import ZenMessage from "../components/zenMessage";
import ArticleList from "../components/articleList";
import Container from "../components/container";
import Footer from "../components/footer";
import LoadingScreen from "../components/loadingScreen";
import Seo from "../components/seo";

// The home page is both a personal identity page and the blog's front door,
// so it declares both entities. sameAs is what lets a search engine connect
// this site to the GitHub/LinkedIn/dev.to profiles as one person.
const HOME_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Thiago Colen",
    url: "https://thiagocolen.github.io/",
    jobTitle: "AI Engineer",
    description:
      "AI Engineer building production agentic systems (LangGraph, Retrieval-Augmented Generation, Anthropic Claude), with a background in front-end development and web architecture.",
    knowsAbout: [
      "Agentic Systems",
      "LangGraph",
      "Retrieval-Augmented Generation",
      "Anthropic Claude",
      "TypeScript",
      "AWS",
      "Terraform",
      "Front-End Architecture",
    ],
    sameAs: [
      "https://github.com/thiagocolen",
      "https://www.linkedin.com/in/thiagocolen/",
      "https://dev.to/thiagocolen",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Thiago Colen",
    url: "https://thiagocolen.github.io/",
  },
];

const useSafeLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const INTRO_STORAGE_KEY = "homeIntroLastSeenDay";
let lastSeenDay;

const HomePage2 = ({ pageContext: { articlesList } }) => {
  const [introState, setIntroState] = useState("ready");

  useSafeLayoutEffect(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

    if (lastSeenDay === today) return;

    try {
      if (window.localStorage.getItem(INTRO_STORAGE_KEY) === today) return;
      window.localStorage.setItem(INTRO_STORAGE_KEY, today);
    } catch {
      // Keep navigation working when browser storage is unavailable.
    }

    lastSeenDay = today;
    setIntroState("showing");
  }, []);

  const showReveal = introState === "dismissed";
  const contentClass = showReveal ? "animate-grid-fade-in" : introState === "showing" ? "opacity-0" : "";
  const heroClass = showReveal ? "animate-brutalist-pop-slow" : introState === "showing" ? "opacity-0" : "";

  return (
    <>
      <Seo path="/" schema={HOME_SCHEMA} />

      {introState === "showing" && (
        <LoadingScreen onDismiss={() => setIntroState("dismissed")} />
      )}

      {/* Fullscreen Video Background */}
      <Poster />

      <Container className="bg-transparent">
        {/* Spacer of browser height to see the face in the background poster video */}
        <div className="w-full pointer-events-none h-40vh sm:h-60vh" />

        {/* Typographic Hero Section holding only the Zen Message card */}
        <section className="flex flex-col items-center justify-center pb-12 text-center select-none max-w-3xl mx-auto w-full">
          <div className={`w-full ${heroClass}`}>
            <div className={introState !== "showing" ? "animate-brutalist-float" : ""}>
              <ZenMessage animationClass="" />
            </div>
          </div>
        </section>

        {/* Article Grid Section */}
        <div className={contentClass}>
          <ArticleList articles={articlesList} />
        </div>
      </Container>
      
      {/* Footer is part of the final details of the intro */}
      <div className={contentClass}>
        <Footer />
      </div>
    </>
  );
};

export default HomePage2;
