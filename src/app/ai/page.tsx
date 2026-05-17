import PageHeader from "@/components/PageHeader";
import AIChat from "./AIChat";

export default function AIPage() {
  return (
    <>
      <PageHeader
        title="AI Köməkçi"
        subtitle="Yuxu, qidalanma, kitab və aktivlik məlumatın əsasında məsləhət ver"
      />
      <AIChat />
    </>
  );
}
