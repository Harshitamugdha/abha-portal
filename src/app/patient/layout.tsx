import { LanguageProvider } from "@/i18n/language-provider";
import { getLanguage } from "@/server/language";

export default async function PatientLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const language = await getLanguage();

  return (
    <LanguageProvider language={language}>
      {children}
      {modal}
    </LanguageProvider>
  );
}
