import { WHATSAPP_NUMBER } from "@/lib/constants";

export default function WhatsappButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      className="
        fixed
        bottom-6
        right-6
        bg-green-500
        text-white
        w-16
        h-16
        rounded-full
        shadow-xl
        flex
        items-center
        justify-center
        text-3xl
        hover:scale-110
        transition-all
      "
    >
      💬
    </a>
  );
}
