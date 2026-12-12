import { LangRedirect } from "../components/lang-redirect";
import { Meta } from "../components/meta";

export default async function RootPage() {
  return (
    <>
      <Meta lang="en" />
      <LangRedirect />
      <p className="empty">
        <a href="/en">English</a> · <a href="/vi">Tiếng Việt</a>
      </p>
    </>
  );
}

export const getConfig = async () => ({ render: "static" }) as const;
