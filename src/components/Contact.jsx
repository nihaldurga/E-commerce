import { WHATSAPP_NUMBER } from "@/lib/constants";

export default function Contact() {
  return (
    <section
      id="contact"
      className="bg-black text-white py-24 border-t border-zinc-800"
    >
      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-5xl font-bold mb-12">
          Contact
        </h2>

        <div className="space-y-6 text-zinc-300 text-lg">

          <p>
            Opp. Three Temples Fort Road,
            Vizianagaram - 2, AP, India
          </p>

          <p>
            +91 8922233286
          </p>

          <p>
            +{WHATSAPP_NUMBER}
          </p>

        </div>

      </div>
    </section>
  );
}
