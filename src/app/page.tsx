import { Contact, Experience, Hero, HowIWork, Projects, StackAndBeyond } from "@/components/home/sections";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentContent } from "@/i18n";

export default async function Home() {
  const { content, locale } = await getCurrentContent();

  return (
    <>
      <SiteHeader content={content} locale={locale} />
      <main id="conteudo">
        <Hero content={content} />
        <Projects content={content} />
        <HowIWork content={content} />
        <Experience content={content} />
        <StackAndBeyond content={content} />
        <Contact content={content} locale={locale} />
      </main>
      <SiteFooter content={content} />
    </>
  );
}
