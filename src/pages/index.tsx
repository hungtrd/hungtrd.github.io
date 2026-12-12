import { LangRedirect } from "../components/lang-redirect";

export default async function RootPage() {
  return (
    <>
      <title>Hung Tran</title>
      <LangRedirect />
      <p className="empty">
        <a href="/en">English</a> · <a href="/vi">Tiếng Việt</a>
      </p>
    </>
  );
}

export const getConfig = async () => ({ render: "static" }) as const;
