import { WHATSAPP_NUMBER } from "@/lib/constants";

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto p-10">
      <h1 className="text-5xl font-bold mb-8">
        Contact Us
      </h1>

      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <h2 className="text-2xl font-semibold mb-4">
            Sri Durga Traders
          </h2>

          <p>📍 Fort Rd, opp. Three Temples, Fort Area / Kota, Vizianagaram, Andhra Pradesh 535002</p>

          <p className="mt-4">
            📞 +91 9550511029
          </p>

          <p className="mt-4">
            📧 durganarayanarao123@gmail.com
          </p>
        </div>

        <div>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="
              block
              bg-green-600
              text-white
              text-center
              py-4
              rounded-xl
              mb-4
            "
          >
            Chat on WhatsApp
          </a>

          <a
            href={`tel:+${WHATSAPP_NUMBER}`}
            className="
              block
              bg-orange-600
              text-white
              text-center
              py-4
              rounded-xl
            "
          >
            Call Now
          </a>
        </div>
      </div>
    </div>
  );
}
