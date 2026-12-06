"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ShieldCheck,
  Truck,
  Star,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Award,
  MessageCircle,
} from "lucide-react";
import { saveNewOrder } from "@/lib/ordersStorage";
import { usePagePresence } from "@/hooks/usePagePresence";
import { markLeadConverted, saveOrUpdateLead } from "@/lib/leadsStorage";
import { useUTM } from "@/lib/utm";
import { detectBeninCity } from "@/lib/cityUtils";
import UmeiStyleOrderSection, { BundleOption } from "@/components/features/UmeiStyleOrderSection";
import StickyMobileCtaBar from "@/components/features/StickyMobileCtaBar";
import ExitIntentModal from "@/components/features/ExitIntentModal";
import { trackViewContent, trackAddToCart, trackInitiateCheckout } from "@/lib/metaPixel";

const BUNDLES: BundleOption[] = [
  {
    id: "solo",
    name: "Coffret Complet Batterie Externe Magnétique 3-en-1 15W™",
    subtitle:
      "Batterie magnétique ultra-fine 117 g (1,4 cm) avec écran digital LED + câble de charge intégré + charge sans fil 15W (Téléphone, Montre, Écouteurs)",
    price: 19900,
    originalPrice: 35000,
    savings: 15100,
    quantity: 1,
    popular: true,
  },
];

// Règle stricte des 5 images ordonnées narrativement dans le carrousel Hero
const CAROUSEL_IMAGES = [
  {
    src: "/images/powerbank-magsafe/hero-powerbank-magsafe.jpg",
    alt: "Ne tombez plus jamais en panne à 5 % dehors grâce à la batterie externe magnétique rapide",
  },
  {
    src: "/images/powerbank-magsafe/batterie-3en1-sans-fil.jpg",
    alt: "Batterie externe 3-en-1 sans fil compatible téléphone, montre et écouteurs, certifiée 3C avion",
  },
  {
    src: "/images/powerbank-magsafe/chargeur-magnetique-15w.jpg",
    alt: "Chargeur sans fil magnétique 15W ultra-fin et puissant avec câble intégré",
  },
  {
    src: "/images/powerbank-magsafe/recharge-3-appareils.jpg",
    alt: "Rechargez jusqu'à 3 appareils en même temps : smartphone, montre connectée et écouteurs",
  },
  {
    src: "/images/powerbank-magsafe/ultra-fin-117g.jpg",
    alt: "Design ultra-fin de 1,4 cm d'épaisseur et poids plume de 117 g facile à transporter",
  },
];

interface CustomerReview {
  name: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    name: "Romaric K.",
    location: "Cotonou (Haie Vive)",
    rating: 5,
    date: "Achat vérifié",
    title: "Elle tient littéralement dans la poche, finies les grosses briques lourdes",
    comment:
      "J'en avais marre des powerbanks qui pèsent comme une pierre dans la poche. Celle-ci fait 117 g et se colle directement au dos de mon iPhone sans fil. L'écran LED affiche le pourcentage exact et ça charge super vite en 3.0A.",
    verified: true,
  },
  {
    name: "Carine D.",
    location: "Abomey-Calavi (Godomey)",
    rating: 5,
    date: "Achat vérifié",
    title: "Sauvée pendant les coupures de courant et mes déplacements",
    comment:
      "Je recharge mon téléphone sans fil, mes écouteurs et la montre de mon mari sans trimbaler 3 câbles différents. Le livreur m'a laissé tester l'aimant et l'écran digital devant lui avant de payer les 19 900 F.",
    verified: true,
  },
  {
    name: "Rodrigue S.",
    location: "Cotonou (Akpakpa)",
    rating: 5,
    date: "Achat vérifié",
    title: "Aimant puissant et câble intégré super pratique pour Android aussi",
    comment:
      "Même quand mon collègue n'a pas de charge sans fil sur son Android, le câble intégré recharge son téléphone en 2 minutes. Finition très propre, rien à voir avec les batteries de bord de route.",
    verified: true,
  },
  {
    name: "Mireille A.",
    location: "Porto-Novo (Ouando)",
    rating: 5,
    date: "Achat vérifié",
    title: "Autorisée en avion et ultra discrète dans mon sac à main",
    comment:
      "Livrée en 24h à Porto-Novo. Très fine (1,4 cm), elle passe inaperçue dans un petit sac et me dépanne toute la journée au bureau.",
    verified: true,
  },
];

const FAQS_DATA = [
  {
    q: "Est-ce compatible avec mon téléphone (iPhone et Android) ?",
    a: "Oui ! La charge sans fil magnétique 15W fonctionne avec tous les iPhone compatibles MagSafe (iPhone 12 à 16) et tous les smartphones Android compatibles charge sans fil Qi. Et grâce au câble intégré et au port de sortie, vous pouvez aussi charger n'importe quel téléphone Android ou iPhone même sans charge sans fil.",
  },
  {
    q: "Peut-elle vraiment charger 3 appareils en même temps ?",
    a: "Oui, vous pouvez recharger simultanément votre smartphone, votre montre connectée et vos écouteurs sans fil en combinant la zone magnétique sans fil et les sorties filaires 5V 3.0A.",
  },
  {
    q: "Est-ce que l'aimant tient bien sans glisser ?",
    a: "Oui, elle intègre une fixation magnétique puissante conçue pour rester fermement collée au dos de votre téléphone même lorsque vous l'utilisez en marchant ou en appel.",
  },
  {
    q: "Comment se passent la livraison et le paiement au Bénin ?",
    a: "La livraison est express (sous 24h à Cotonou, Abomey-Calavi et Porto-Novo). Vous allumez l'écran digital et testez la charge sur votre propre téléphone devant le livreur, puis vous payez les 19 900 FCFA en espèces uniquement si vous êtes satisfait.",
  },
];

export default function PowerbankMagsafeLanding({
  slug = "powerbank-magsafe",
}: {
  slug?: string;
}) {
  const router = useRouter();
  const { recordInteraction } = usePagePresence(slug);
  const utm = useUTM();

  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<BundleOption>(BUNDLES[0]);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerPhone2, setCustomerPhone2] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const orderSectionRef = useRef<HTMLDivElement>(null);

  // Pilier 3 : Défilement automatique du carrousel avec pause au survol
  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setActiveImgIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isHeroHovered]);

  // Pilier 9 : Capture silencieuse du prospect dès 8 chiffres
  useEffect(() => {
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length >= 8) {
      const cityDetect = detectBeninCity(city, address, customerName);
      saveOrUpdateLead({
        customer_name: customerName,
        customer_phone: cleanPhone,
        customer_phone2: customerPhone2,
        city: cityDetect.detectedCity,
        address: address,
        product_slug: slug,
        product_title: "Batterie Externe Magnétique 3-en-1 Sans Fil 15W™",
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
      });
    }
  }, [customerPhone, customerName, customerPhone2, city, address, selectedBundle, slug]);

  // Pilier 6 : Pixel ViewContent
  useEffect(() => {
    trackViewContent({
      content_name: "Batterie Externe Magnétique 3-en-1 Sans Fil 15W™",
      content_category: "High-Tech & Mobile",
      content_ids: [slug, "powerbank-magsafe-15w"],
      value: selectedBundle.price,
      currency: "XOF",
    });
  }, [selectedBundle, slug]);

  const scrollToOrder = () => {
    recordInteraction();
    trackAddToCart({
      content_name: "Batterie Externe Magnétique 3-en-1 15W™",
      content_ids: [slug],
      value: selectedBundle.price,
      currency: "XOF",
    });
    if (orderSectionRef.current) {
      orderSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) {
      setOrderError("Veuillez renseigner votre nom, votre numéro et votre quartier.");
      return;
    }

    setIsSubmitting(true);
    setOrderError("");
    recordInteraction();

    const cityDetect = detectBeninCity(city, address, customerName);

    trackInitiateCheckout({
      content_name: selectedBundle.name,
      content_ids: [slug, selectedBundle.id || "solo"],
      value: selectedBundle.price,
      currency: "XOF",
      num_items: selectedBundle.quantity || 1,
    });

    try {
      const order = await saveNewOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_phone2: customerPhone2.trim() || undefined,
        city: cityDetect.detectedCity,
        address: address.trim(),
        product_title: "Batterie Externe Magnétique 3-en-1 Sans Fil 15W™",
        product_slug: slug,
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
        quantity: selectedBundle.quantity || 1,
        utm_source: utm?.utm_source || undefined,
        utm_medium: utm?.utm_medium || undefined,
        utm_campaign: utm?.utm_campaign || undefined,
      });

      markLeadConverted(customerPhone.trim(), slug);

      const successUrl = `/p/${slug}/success?order=${encodeURIComponent(
        order.order_number || ""
      )}&name=${encodeURIComponent(customerName.trim())}&phone=${encodeURIComponent(
        customerPhone.trim()
      )}&total=${selectedBundle.price}`;
      router.push(successUrl);
    } catch (err: any) {
      console.error("Erreur commande :", err);
      setOrderError(
        err.message || "Une erreur est survenue lors de l'enregistrement de votre commande."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-slate-900 font-sans antialiased selection:bg-orange-100 selection:text-orange-950">
      {/* ── 1. BANDEAU TOP BAR CLAIR ÉPURÉ ── */}
      <aside
        aria-label="Annonce livraison"
        className="bg-orange-50/90 border-b border-orange-200/70 py-2 px-3 text-center text-xs font-semibold text-orange-950 flex items-center justify-center gap-2"
      >
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>
          Livraison Express 24h à Cotonou, Calavi & Porto-Novo •{" "}
          <strong>Paiement en espèces après test</strong>
        </span>
      </aside>

      {/* ── 2. HEADER NAVIGATION FOND CLAIR ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-tight text-slate-950 uppercase">
              ISI<span className="text-orange-600">VENTE</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 border-l border-slate-200 pl-2">
              Énergie & Mobilité
            </span>
          </div>

          <button
            onClick={scrollToOrder}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-full shadow-sm hover:shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Commander</span>
            <span className="opacity-90 font-normal">
              ({selectedBundle.price.toLocaleString("fr-FR")} F)
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ── 3. CONTENEUR PRINCIPAL ── */}
      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 sm:space-y-12">
        {/* ── 4. EN-TÊTE TITRE & ACCROCHE ── */}
        <section className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-orange-800 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-orange-600 stroke-[1.75]" />
            <span>Ultra-Fine 1,4 cm • 117 g • Charge Sans Fil 15W + Câble Intégré</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Batterie Externe Magnétique 3-en-1 Sans Fil™
            <span className="block text-orange-600 text-xl sm:text-3xl mt-1">
              Ne Tombez Plus Jamais à 5 % Dehors
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Collez-la d&apos;un geste à votre téléphone et rechargez{" "}
            <strong>jusqu&apos;à 3 appareils en même temps</strong> (téléphone, montre et écouteurs)
            avec suivi précis sur son écran digital intelligent.
          </p>
        </section>

        {/* ── 5. CARROUSEL D'IMAGES AUTO-DÉFILANT (5 IMAGES MAX, PILIER 3 & 8) ── */}
        <section
          className="relative bg-white rounded-3xl p-2 sm:p-3 border border-slate-200/80 shadow-sm overflow-hidden"
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
        >
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50">
            <Image
              src={CAROUSEL_IMAGES[activeImgIndex].src}
              alt={CAROUSEL_IMAGES[activeImgIndex].alt}
              fill
              priority={activeImgIndex === 0}
              fetchPriority={activeImgIndex === 0 ? "high" : "auto"}
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover transition-opacity duration-500"
            />

            <button
              onClick={() =>
                setActiveImgIndex((prev) => (prev === 0 ? CAROUSEL_IMAGES.length - 1 : prev - 1))
              }
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveImgIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length)}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-xs">
              {CAROUSEL_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImgIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === activeImgIndex ? "w-5 bg-white" : "w-1.5 bg-white/50"
                  }`}
                  aria-label={`Aller à la vue ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mt-2 pt-2 border-t border-slate-100">
            {CAROUSEL_IMAGES.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImgIndex(i)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  i === activeImgIndex
                    ? "border-orange-600 ring-2 ring-orange-600/20"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <Image src={img.src} alt="" fill loading="lazy" sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </section>

        {/* ── 6. TROIS BADGES DE RÉASSURANCE (PILIER 2) ── */}
        <section className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Truck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Livraison Express</div>
            <div className="text-[10px] text-slate-500">Sous 24h à Cotonou/Calavi</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Paiement Réception</div>
            <div className="text-[10px] text-slate-500">Testez sur votre téléphone</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
              <Award className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Certifiée 3C Avion</div>
            <div className="text-[10px] text-slate-500">117 g • Écran LED 5V 3.0A</div>
          </div>
        </section>

        {/* ── 7. FORMULAIRE DE COMMANDE (COD) - IMMÉDIATEMENT APRÈS (PILIER 2) ── */}
        <div ref={orderSectionRef} id="commander" className="scroll-mt-20">
          {orderError && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium text-center">
              {orderError}
            </div>
          )}
          <UmeiStyleOrderSection
            productSlug={slug}
            productTitle="Batterie Externe Magnétique 3-en-1 Sans Fil 15W™"
            productImage="/images/powerbank-magsafe/hero-powerbank-magsafe.jpg"
            bundles={BUNDLES}
            selectedBundle={selectedBundle}
            onSelectBundle={(b) => setSelectedBundle(b)}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerPhone2={customerPhone2}
            setCustomerPhone2={setCustomerPhone2}
            city={city}
            setCity={setCity}
            address={address}
            setAddress={setAddress}
            accentColor="#EA580C"
            onSubmit={handleOrderSubmit}
            isSubmitting={isSubmitting}
          />
          <div className="mt-3 text-center space-y-1.5">
            <p className="text-[11px] font-medium text-slate-500">
              Vous préférez commander ou poser une question directement ?
            </p>
            <a
              href={`https://wa.me/2290192901817?text=${encodeURIComponent(
                "Bonjour Isivente ! Je souhaite commander la Batterie Externe Magnétique 3-en-1 Sans Fil 15W à 19 900 FCFA (paiement à la livraison)."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                recordInteraction();
                trackAddToCart({
                  content_name: selectedBundle.name,
                  content_ids: [slug],
                  value: selectedBundle.price,
                  currency: "XOF",
                });
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803d] text-white font-semibold text-sm shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4 stroke-[2]" />
              <span>Commander par WhatsApp (1 clic)</span>
            </a>
          </div>
        </div>

        {/* ── 8. GRILLE DES 4 BÉNÉFICES MAJEURS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-800 bg-orange-50 px-3 py-1 rounded-full border border-orange-200/60">
              Puissance & Format Poche
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Tout le Monde L&apos;adopte au Quotidien
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Plus besoin d&apos;emporter des chargeurs encombrants ni de chercher une prise quand
              le courant coupe ou que vous êtes en déplacement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-orange-50/40 border border-orange-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-800 font-bold flex items-center justify-center text-xs">
                  01
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Charge Sans Fil Magnétique 15W
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fixation magnétique puissante qui s&apos;aligne instantanément au dos de votre
                smartphone pour une charge rapide 15W sans aucun câble gênant.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/40 border border-orange-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-800 font-bold flex items-center justify-center text-xs">
                  02
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  3 Appareils En Même Temps
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Chargez simultanément votre téléphone, votre montre connectée et vos écouteurs grâce
                au sans fil + câble intégré + sortie haute vitesse 5V 3.0A.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/40 border border-orange-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-800 font-bold flex items-center justify-center text-xs">
                  03
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Ultra-Fine 1,4 cm & Poids Plume (117 g)
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Aussi fine qu&apos;un smartphone, elle se glisse dans n&apos;importe quelle poche ou
                petit sac à main sans jamais alourdir vos déplacements.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/40 border border-orange-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-800 font-bold flex items-center justify-center text-xs">
                  04
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Écran Digital Intelligent & Certifiée 3C
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Affiche en temps réel le pourcentage exact restant, l&apos;état IN/OUT et la
                puissance de sortie. Certifiée 3C pour voyager en avion en toute sérénité.
              </p>
            </div>
          </div>
        </section>

        {/* ── 9. ZOOM ÉCRAN DIGITAL INTELLIGENT ── */}
        <section className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="relative aspect-square w-full max-w-xl mx-auto rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
            <Image
              src="/images/powerbank-magsafe/ecran-intelligent-led.jpg"
              alt="Écran intelligent LED affichant le niveau précis 100%, IN recharge batterie et OUT charge appareils 5V 3.0A"
              fill
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
            />
          </div>

          <div className="text-center">
            <button
              onClick={scrollToOrder}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Commander ({selectedBundle.price.toLocaleString("fr-FR")} FCFA)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* ── 10. BÉNÉFICES COMPARATIFS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Choisir Notre Batterie Magnétique 3-en-1 ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Comparez la praticité et la polyvalence face aux powerbanks classiques encombrants.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2 sm:px-4 font-semibold">Critère</th>
                  <th className="py-3 px-2 sm:px-4 font-bold text-orange-800 bg-orange-50/70 rounded-t-xl">
                    Batterie 3-en-1 15W™
                  </th>
                  <th className="py-3 px-2 sm:px-4 font-semibold text-slate-400">
                    Powerbank Classique
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Épaisseur & poids</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-orange-50/40">
                    1,4 cm • 117 g (ultra-fin)
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Lourd et épais dans la poche
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Charge sans fil</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-orange-50/40">
                    Magnétique rapide 15W + câble intégré
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Câble obligatoire à transporter
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Appareils supportés</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-orange-50/40">
                    Téléphone + Montre + Écouteurs (3 en 1)
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Téléphone uniquement
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Affichage niveau</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-orange-50/40">
                    Écran digital précis % + IN/OUT
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    4 petits points imprécis
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 11. BANNIÈRE PROMOTIONNELLE & RAPPEL PRIX ── */}
        <section className="bg-gradient-to-br from-orange-600 to-slate-900 rounded-3xl p-6 sm:p-10 text-white text-center space-y-5 shadow-lg">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-orange-100 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            Offre Spéciale Énergie & Mobilité au Bénin
          </span>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Gardez Toujours 100 % de Batterie Partout Où Vous Allez
          </h2>

          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
            Batterie externe magnétique 3-en-1 sans fil 15W avec écran intelligent et câble intégré
            pour seulement <strong>19 900 FCFA</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <div className="text-2xl sm:text-3xl font-black text-orange-300">
              19 900 FCFA{" "}
              <span className="text-sm font-normal text-white/60 line-through">
                35 000 FCFA
              </span>
            </div>

            <button
              onClick={scrollToOrder}
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-orange-700 hover:bg-orange-50 text-sm font-extrabold rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Commander Maintenant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[11px] text-slate-300 pt-1">
            Paiement en espèces à la livraison • Test de charge sur votre téléphone devant le livreur
          </div>
        </section>

        {/* ── 12. AVIS CLIENTS VÉRIFIÉS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Avis de Nos Clients au Bénin (4.9 / 5)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Retours authentiques de clients livrés à Cotonou, Abomey-Calavi et Porto-Novo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CUSTOMER_REVIEWS.map((rev, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{rev.name}</div>
                    <div className="text-[11px] text-slate-500">{rev.location}</div>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {rev.date}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, j) => (
                    <Star key={j} className="w-3 h-3 fill-amber-400" />
                  ))}
                </div>
                <div className="text-xs font-bold text-slate-900">{rev.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 13. FAQ INTERACTIVE ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">Questions Fréquentes</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Tout ce que vous devez savoir avant de commander votre Batterie Magnétique 3-en-1™.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS_DATA.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/70 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : i)}
                    className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-3 bg-white hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-orange-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-4 pt-0 text-xs sm:text-sm text-slate-600 bg-white leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ── 14. FOOTER OFFICIEL ── */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 space-y-2">
        <div className="font-bold text-slate-900 uppercase tracking-wider">
          ISIVENTE BÉNIN • SERVICE CLIENT OFFICIEL
        </div>
        <p>© {new Date().getFullYear()} Isivente. Tous droits réservés.</p>
        <p className="text-[11px] text-slate-400">
          Livraison rapide & sécurisée à Cotonou, Abomey-Calavi, Porto-Novo et partout au Bénin.
        </p>
      </footer>

      {/* ── 15. BARRE MOBILE STICKY CTA ── */}
      <StickyMobileCtaBar
        price={selectedBundle.price}
        targetSectionId="commander"
        accentColor="#EA580C"
        buttonText="Commander"
      />

      {/* ── 16. FILET D'ABANDON WHATSAPP (PILIER 7) ── */}
      <ExitIntentModal slug={slug} />
    </div>
  );
}
