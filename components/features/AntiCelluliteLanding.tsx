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
  Volume2,
  VolumeX,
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
    name: "Coffret Complet Appareil Anti-Cellulite Pro™ (9 Niveaux + Chaleur)",
    subtitle:
      "Appareil de massage aspiration & chaleur infrarouge (10 billes magnétiques, batterie 1200 mAh) + Câble USB-C + Manuel officiel",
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
    src: "/images/anti-cellulite/hero-anti-cellulite.jpg",
    alt: "Appareil Anti-Cellulite chauffant à aspiration réglable pour une peau plus lisse",
  },
  {
    src: "/images/anti-cellulite/avant-apres-cellulite.jpg",
    alt: "Raffermit, lisse et améliore visiblement l'aspect peau d'orange",
  },
  {
    src: "/images/anti-cellulite/technologie-aspiration-chaleur.jpg",
    alt: "Technologie 2-en-1 pression négative et chaleur intégrée avec 10 billes magnétiques",
  },
  {
    src: "/images/anti-cellulite/resultats-4-semaines.jpg",
    alt: "Résultats visibles en 4 semaines : 9 niveaux d'intensité et batterie 1200 mAh USB-C",
  },
  {
    src: "/images/anti-cellulite/coffret-complet-anti-cellulite.jpg",
    alt: "Contenu du coffret officiel : appareil anti-cellulite, câble USB-C et manuel",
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
    name: "Nadège A.",
    location: "Cotonou (Fidjrossè)",
    rating: 5,
    date: "Achat vérifié",
    title: "Ma peau est nettement plus lisse sur les cuisses dès la 3e semaine",
    comment:
      "Je l'utilise 10 minutes le soir après la douche avec un peu d'huile de coco pour que ça glisse bien. La chaleur est super agréable et l'aspiration travaille vraiment en profondeur sans faire mal. À 19 900 F, c'est beaucoup moins cher qu'une seule séance en institut à Cotonou !",
    verified: true,
  },
  {
    name: "Mireille K.",
    location: "Abomey-Calavi (Arconville)",
    rating: 5,
    date: "Achat vérifié",
    title: "Parfait pour raffermir le ventre après ma grossesse",
    comment:
      "J'avais peur que l'aspiration fasse mal, mais comme il y a 9 niveaux, j'ai commencé au niveau 2 puis augmenté doucement. On sent immédiatement la circulation s'activer et la peau devient plus ferme au toucher. Livreur très ponctuel, j'ai testé l'appareil avant de payer.",
    verified: true,
  },
  {
    name: "Chantal D.",
    location: "Cotonou (Akpakpa)",
    rating: 5,
    date: "Achat vérifié",
    title: "Sans fil, léger et super relaxant le soir",
    comment:
      "Je m'en sers sur les hanches, les cuisses et même les bras. L'écran numérique est très clair, la batterie tient plusieurs séances et la recharge USB-C est super pratique. Je recommande à 100 %.",
    verified: true,
  },
  {
    name: "Sylvie H.",
    location: "Porto-Novo (Ouando)",
    rating: 5,
    date: "Achat vérifié",
    title: "Très beau coffret et vraie sensation de massage professionnel",
    comment:
      "Colis reçu en 24h à Porto-Novo. Les 10 billes magnétiques associées à la chaleur détendent énormément les jambes lourdes en fin de journée tout en lissant la peau. Excellent rapport qualité-prix.",
    verified: true,
  },
];

const FAQS_DATA = [
  {
    q: "Comment utiliser l'appareil pour obtenir les meilleurs résultats ?",
    a: "Appliquez quelques gouttes d'huile de massage, d'huile de coco ou de lait corporel sur la zone choisie (ventre, cuisses, hanches ou bras) afin que les 10 billes glissent parfaitement. Allumez l'appareil, choisissez votre niveau d'aspiration (de 1 à 9) et la chaleur, puis massez en mouvements circulaires ou de bas en haut pendant 10 à 15 minutes par zone, 3 à 4 fois par semaine.",
  },
  {
    q: "Est-ce que l'aspiration fait mal ou laisse des marques ?",
    a: "Non, tant que vous adaptez l'intensité à votre confort. Grâce aux 9 niveaux réglables, vous pouvez démarrer doucement (niveaux 1 à 3) lors des premières séances. Une légère rougeur passagère est normale : elle montre simplement que la micro-circulation est activée.",
  },
  {
    q: "Sur quelles parties du corps peut-on l'utiliser ?",
    a: "Il est polyvalent et efficace sur le ventre, les cuisses, les fessiers, les hanches (poignées d'amour), les bras et même le haut du dos pour un massage chauffant décontractant.",
  },
  {
    q: "Fonctionne-t-il sans fil ? Quelle est l'autonomie ?",
    a: "Oui, il est 100 % sans fil grâce à sa batterie rechargeable intégrée de 1200 mAh. Il se recharge facilement avec le câble USB Type-C fourni sur n'importe quel chargeur de téléphone ou batterie externe.",
  },
  {
    q: "Comment se passent la livraison et le paiement au Bénin ?",
    a: "La livraison est express (sous 24h à Cotonou, Abomey-Calavi et Porto-Novo). Vous allumez et testez l'aspiration et la chaleur devant le livreur, puis vous réglez les 19 900 FCFA en espèces uniquement si vous êtes satisfaite.",
  },
];

export default function AntiCelluliteLanding({ slug = "anti-cellulite" }: { slug?: string }) {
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
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const orderSectionRef = useRef<HTMLDivElement>(null);
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoContainerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadVideo(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggleVideoSound = () => {
    const nextMuted = !isVideoMuted;
    setIsVideoMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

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
        product_title: "Appareil de Massage Anti-Cellulite Pro™ - Aspiration & Chaleur",
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
      });
    }
  }, [customerPhone, customerName, customerPhone2, city, address, selectedBundle, slug]);

  // Pilier 6 : Pixel ViewContent
  useEffect(() => {
    trackViewContent({
      content_name: "Appareil de Massage Anti-Cellulite Pro™",
      content_category: "Beauté & Bien-Être",
      content_ids: [slug, "anti-cellulite-pro"],
      value: selectedBundle.price,
      currency: "XOF",
    });
  }, [selectedBundle, slug]);

  const scrollToOrder = () => {
    recordInteraction();
    trackAddToCart({
      content_name: "Appareil Anti-Cellulite Pro™",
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
        product_title: "Appareil de Massage Anti-Cellulite Pro™ - Aspiration & Chaleur",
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
      setOrderError(err.message || "Une erreur est survenue lors de l'enregistrement de votre commande.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] text-slate-900 font-sans antialiased selection:bg-amber-100 selection:text-amber-950">
      {/* ── 1. BANDEAU TOP BAR CLAIR ÉPURÉ ── */}
      <aside
        aria-label="Annonce livraison"
        className="bg-amber-50/90 border-b border-amber-200/70 py-2 px-3 text-center text-xs font-semibold text-amber-950 flex items-center justify-center gap-2"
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
              ISI<span className="text-amber-700">VENTE</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 border-l border-slate-200 pl-2">
              Soin Minceur & Fermeté
            </span>
          </div>

          <button
            onClick={scrollToOrder}
            className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold rounded-full shadow-sm hover:shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-700 stroke-[1.75]" />
            <span>Technologie 2-en-1 • Aspiration & Chaleur Infrarouge</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Appareil de Massage Anti-Cellulite Pro™
            <span className="block text-amber-700 text-xl sm:text-3xl mt-1">
              Lissez et Raffermissez Votre Peau à Domicile
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Retrouvez une peau visiblement plus lisse et tonique sur le ventre, les cuisses, les
            hanches et les bras en 10 minutes par jour grâce à la pression négative réglable sur{" "}
            <strong>9 niveaux</strong> et sa chaleur douce intégrée.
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
                    ? "border-amber-700 ring-2 ring-amber-700/20"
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
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Paiement Réception</div>
            <div className="text-[10px] text-slate-500">Testez avant de payer</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center">
              <Award className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Garantie & Test</div>
            <div className="text-[10px] text-slate-500">Sans fil • USB-C inclus</div>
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
            productTitle="Appareil de Massage Anti-Cellulite Pro™ - Aspiration & Chaleur"
            productImage="/images/anti-cellulite/hero-anti-cellulite.jpg"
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
            accentColor="#B45309"
            onSubmit={handleOrderSubmit}
            isSubmitting={isSubmitting}
          />
          <div className="mt-3 text-center space-y-1.5">
            <p className="text-[11px] font-medium text-slate-500">
              Vous préférez commander ou poser une question directement ?
            </p>
            <a
              href={`https://wa.me/2290192901817?text=${encodeURIComponent(
                "Bonjour Isivente ! Je souhaite commander l'Appareil Anti-Cellulite Pro (Aspiration + Chaleur, 9 Niveaux) à 19 900 FCFA (paiement à la livraison)."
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
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
              Action Ciblée en Profondeur
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Cet Appareil Transforme Votre Routine Soin
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Conçu pour reproduire le palper-rouler professionnel des instituts directement chez
              vous, en toute autonomie.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  01
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Aspiration à Pression Négative
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Décolle en douceur les tissus cutanés, stimule le drainage et aide à lisser
                progressivement l&apos;aspect peau d&apos;orange sur le ventre, les cuisses et les hanches.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  02
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Chaleur Thérapeutique Intégrée
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Diffuse une chaleur douce et apaisante qui active la micro-circulation sanguine,
                assouplit la peau et rend chaque séance aussi relaxante qu&apos;un soin en spa.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  03
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  9 Niveaux & 10 Billes Magnétiques
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Écran numérique LED pour ajuster précisément la puissance selon la sensibilité de
                chaque zone. Les 10 billes roulent sans pincer la peau.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-xs">
                  04
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  100 % Sans Fil (Batterie 1200 mAh)
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ergonomique, léger et rechargeable en USB Type-C : utilisez-le tranquillement sur
                votre lit ou devant la télé sans aucun câble gênant.
              </p>
            </div>
          </div>
        </section>

        {/* ── 9. DÉMONSTRATION VIDÉO AUTOPLAY (LAZY-MOUNT ULTRA-RAPIDE) ── */}
        <section
          ref={videoContainerRef}
          className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4"
        >
          <div className="text-center space-y-1.5">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
              Démonstration Réelle
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Découvrez l&apos;Appareil en Action
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Aspiration douce, chaleur infrarouge et glisse fluide filmées en conditions réelles.
            </p>
          </div>

          <div className="relative mx-auto max-w-sm aspect-9/16 rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 shadow-md">
            {shouldLoadVideo ? (
              <video
                ref={videoRef}
                src="/videos/anti-cellulite-demo.mp4"
                poster="/images/anti-cellulite/video-poster.jpg"
                autoPlay
                muted={isVideoMuted}
                playsInline
                loop
                controls
                preload="metadata"
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src="/images/anti-cellulite/video-poster.jpg"
                alt="Aperçu vidéo Appareil Anti-Cellulite Pro"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 90vw, 384px"
                className="object-cover"
              />
            )}

            {shouldLoadVideo && (
              <button
                type="button"
                onClick={toggleVideoSound}
                aria-label={isVideoMuted ? "Activer le son" : "Couper le son"}
                className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/85 text-white text-xs font-bold backdrop-blur-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                {isVideoMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-amber-300" />
                    <span>Activer le son</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Son activé</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="text-center">
            <button
              onClick={scrollToOrder}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-700 hover:bg-amber-800 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Commander ({selectedBundle.price.toLocaleString("fr-FR")} FCFA)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* ── 9B. INFOGRAPHIE / GUIDE VISUEL (6 POINTS CLÉS & ZONES) ── */}
        <section className="bg-white rounded-3xl p-3 sm:p-5 border border-slate-200/80 shadow-sm">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
            <Image
              src="/images/anti-cellulite/infographie-zones-fonctionnement.jpg"
              alt="Guide visuel de l'appareil anti-cellulite : 2-en-1, 9 niveaux, zones ventre cuisses hanches bras et contenu du colis"
              fill
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover"
            />
          </div>
        </section>

        {/* ── 10. BÉNÉFICES COMPARATIFS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Choisir l&apos;Appareil Anti-Cellulite Pro™ ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Comparez l&apos;efficacité et le coût face aux crèmes classiques et aux séances en institut.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2 sm:px-4 font-semibold">Critère</th>
                  <th className="py-3 px-2 sm:px-4 font-bold text-amber-800 bg-amber-50/70 rounded-t-xl">
                    Appareil Anti-Cellulite Pro™
                  </th>
                  <th className="py-3 px-2 sm:px-4 font-semibold text-slate-400">
                    Crèmes Classiques
                  </th>
                  <th className="py-3 px-2 sm:px-4 font-semibold text-slate-400">
                    Institut de Beauté
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Coût total</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    19 900 FCFA (une seule fois)
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    15 000 F à racheter chaque mois
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    25 000 à 40 000 F par séance
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Action réelle</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    Aspiration + Chaleur en profondeur
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Reste uniquement en surface
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Efficace mais très coûteux
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Praticité</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    10 min à la maison, sans fil
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Fatigant à masser à la main
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Déplacements & rendez-vous
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Zones ciblées</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-amber-50/40">
                    Ventre, cuisses, hanches, bras
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Effet limité
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Facturé par zone séparée
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 11. BANNIÈRE PROMOTIONNELLE & RAPPEL PRIX ── */}
        <section className="bg-gradient-to-br from-amber-700 to-slate-900 rounded-3xl p-6 sm:p-10 text-white text-center space-y-5 shadow-lg">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-amber-100 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            Offre Spéciale Bien-Être au Bénin
          </span>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Offrez à Votre Peau un Soin d&apos;Institut à Domicile
          </h2>

          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
            Coffret complet avec appareil 9 niveaux, chaleur intégrée, 10 billes magnétiques et
            câble USB-C pour seulement <strong>19 900 FCFA</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <div className="text-2xl sm:text-3xl font-black text-amber-300">
              19 900 FCFA{" "}
              <span className="text-sm font-normal text-white/60 line-through">
                35 000 FCFA
              </span>
            </div>

            <button
              onClick={scrollToOrder}
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-amber-800 hover:bg-amber-50 text-sm font-extrabold rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Commander Maintenant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[11px] text-slate-300 pt-1">
            Paiement en espèces à la livraison • Test de l&apos;appareil devant le livreur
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
              Avis de Nos Clientes au Bénin (4.9 / 5)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Retours authentiques de clientes livrées à Cotonou, Abomey-Calavi et Porto-Novo.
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
              Tout ce que vous devez savoir avant de commander votre appareil Anti-Cellulite Pro™.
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
                        isOpen ? "rotate-180 text-amber-700" : ""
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
        accentColor="#B45309"
        buttonText="Commander"
      />

      {/* ── 16. FILET D'ABANDON WHATSAPP (PILIER 7) ── */}
      <ExitIntentModal slug={slug} />
    </div>
  );
}
