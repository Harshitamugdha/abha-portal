import { LanguageProvider } from "@/i18n/language-provider";
import { getLanguage } from "@/server/language";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const language = await getLanguage();

  return <LanguageProvider language={language}>{children}</LanguageProvider>;
}
